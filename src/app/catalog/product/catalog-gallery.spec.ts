import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CatalogGalleryComponent } from './catalog-gallery.component';
import { ProductImage } from '../catalog-contracts';
describe('Galeria unificada e ampliação do produto', () => {
    let fixture: ComponentFixture<CatalogGalleryComponent>;
    const images: ProductImage[] = [{ id: 1, url: '/one.png', order: 0, source: 'COLLECTION' }, { id: 2, url: '/two.png', order: 1, source: 'COLLECTION' }, { id: 3, url: '/three.png', order: 2, source: 'COLLECTION' }];
    const element = <T extends Element>(selector: string) => fixture.nativeElement.querySelector(selector) as T;
    const click = (selector: string) => { element<HTMLButtonElement>(selector).click(); fixture.detectChanges(); };
    function set(values: readonly ProductImage[], id = 1) {
        fixture.componentRef.setInput('productId', id);
        fixture.componentRef.setInput('name', 'Produto ' + id);
        fixture.componentRef.setInput('images', values);
        fixture.detectChanges();
    }
    beforeEach(() => {
        TestBed.configureTestingModule({ imports: [CatalogGalleryComponent] });
        fixture = TestBed.createComponent(CatalogGalleryComponent);
        document.body.appendChild(fixture.nativeElement);
        set(images);
    });
    afterEach(() => { fixture.destroy(); fixture.nativeElement.remove(); });
    it('contém a altura intrínseca de imagem retrato sem cobrir controles', async () => {
        set([{ id: 9, url: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="1600"></svg>'), order: 0, source: 'COLLECTION' }]);
        const image = element<HTMLImageElement>('.main-image');
        if (!image.complete)
            await new Promise<void>(resolve => image.addEventListener('load', () => resolve(), { once: true }));
        fixture.detectChanges();
        const stage = element<HTMLElement>('.stage').getBoundingClientRect(), expand = element<HTMLElement>('.expand').getBoundingClientRect();
        expect(expand.height).toBeLessThanOrEqual(stage.height);
        expect(image.getBoundingClientRect().height).toBeLessThanOrEqual(stage.height);
    });
    it('conserva a ordem da API e seleciona a primeira imagem', () => { expect(fixture.componentInstance.frames.map(f => f.image.id)).toEqual([1, 2, 3]); expect(element<HTMLImageElement>('.main-image').getAttribute('src')).toBe('/one.png'); });
    it('remove somente URLs repetidas e vazias', () => { set([images[1], images[0], { ...images[2], url: images[1].url }, { ...images[2], url: ' ' }]); expect(fixture.componentInstance.frames.map(f => f.image.url)).toEqual(['/two.png', '/one.png']); });
    it('representa nenhuma imagem sem criar img ou ampliação', () => { set([]); expect(element('.no-image')).toBeTruthy(); expect(element('.main-image')).toBeNull(); expect(element('.expand')).toBeNull(); });
    it('desabilita ambas as setas com uma imagem', () => { set([images[0]]); expect(element<HTMLButtonElement>('[aria-label="Imagem anterior"]').disabled).toBeTrue(); expect(element<HTMLButtonElement>('[aria-label="Próxima imagem"]').disabled).toBeTrue(); });
    it('seleciona miniatura e atualiza indicador', () => { click('.thumbnails button:nth-child(2)'); expect(fixture.componentInstance.selected).toBe(1); expect(element<HTMLButtonElement>('.thumbnails button:nth-child(2)').getAttribute('aria-pressed')).toBe('true'); expect(element('.gallery-controls span').textContent).toContain('2 de 3'); });
    it('setas permanecem dentro dos limites', () => { click('[aria-label="Próxima imagem"]'); click('[aria-label="Próxima imagem"]'); expect(fixture.componentInstance.selected).toBe(2); expect(element<HTMLButtonElement>('[aria-label="Próxima imagem"]').disabled).toBeTrue(); click('[aria-label="Imagem anterior"]'); expect(fixture.componentInstance.selected).toBe(1); });
    for (const [key, index] of [['End', 2], ['ArrowRight', 1], ['Home', 0]] as const)
        it('teclado ' + key + ' seleciona a imagem correta', () => { element('.gallery').dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })); fixture.detectChanges(); expect(fixture.componentInstance.selected).toBe(index); });
    it('não intercepta atalhos modificados', () => { const e = new KeyboardEvent('keydown', { key: 'End', ctrlKey: true, cancelable: true }); fixture.componentInstance.keydown(e); expect(e.defaultPrevented).toBeFalse(); expect(fixture.componentInstance.selected).toBe(0); });
    it('mostra loading até o load da imagem atual', () => { expect(element('.image-loading')).toBeTruthy(); element('.main-image').dispatchEvent(new Event('load')); fixture.detectChanges(); expect(element('.image-loading')).toBeNull(); });
    it('imagem quebrada usa fallback sem tentar outra URL em loop', () => { element('.main-image').dispatchEvent(new Event('error')); fixture.detectChanges(); expect(element('.main-image')).toBeNull(); expect(element('.no-image')).toBeTruthy(); expect(fixture.componentInstance.current?.failed).toBeTrue(); });
    it('erro de miniatura não contamina as demais imagens', () => { element('.thumbnails img').dispatchEvent(new Event('error')); click('.thumbnails button:nth-child(2)'); expect(element<HTMLImageElement>('.main-image').getAttribute('src')).toBe('/two.png'); });
    it('produto novo limpa falha, seleção e zoom', () => { fixture.componentInstance.imageState(fixture.componentInstance.frames[0], false); fixture.componentInstance.select(2); fixture.componentInstance.zoomed = true; set([images[0]], 21); expect(fixture.componentInstance.selected).toBe(0); expect(fixture.componentInstance.current?.failed).toBeFalse(); expect(fixture.componentInstance.zoomed).toBeFalse(); });
    it('ignora eventos atrasados da imagem de outro produto', () => { const old = fixture.componentInstance.frames[0]; set([images[0]], 21); fixture.componentInstance.imageState(old, false); expect(fixture.componentInstance.current?.failed).toBeFalse(); });
    it('abre diálogo modal com imagem e fundo bloqueado', () => { click('.expand'); expect(element<HTMLDialogElement>('dialog').open).toBeTrue(); expect(document.documentElement.classList.contains('cdk-global-scrollblock')).toBeTrue(); expect(element('.viewer-image img')).toBeTruthy(); });
    it('fecha e restaura foco no acionador', () => { const trigger = element<HTMLButtonElement>('.expand'); trigger.focus(); click('.expand'); click('[aria-label="Fechar visualização ampliada"]'); expect(element<HTMLDialogElement>('dialog').open).toBeFalse(); expect(document.activeElement).toBe(trigger); expect(document.documentElement.classList.contains('cdk-global-scrollblock')).toBeFalse(); });
    it('restaura o acionador lógico após trocar imagem no diálogo', () => { click('.expand'); click('[aria-label="Próxima imagem ampliada"]'); click('[aria-label="Fechar visualização ampliada"]'); expect(document.activeElement).toBe(element('.expand')); });
    it('Escape fecha a ampliação', () => { click('.expand'); element('dialog').dispatchEvent(new Event('cancel', { cancelable: true })); fixture.detectChanges(); expect(element<HTMLDialogElement>('dialog').open).toBeFalse(); });
    it('zoom e navegação ficam dentro do diálogo', () => { click('.expand'); click('.zoom-toggle'); expect(element('.viewer-image').classList.contains('zoomed')).toBeTrue(); click('[aria-label="Próxima imagem ampliada"]'); expect(fixture.componentInstance.selected).toBe(1); expect(fixture.componentInstance.zoomed).toBeFalse(); });
    it('trocar produto fecha diálogo e libera scroll', () => { click('.expand'); set(images, 21); expect(element<HTMLDialogElement>('dialog').open).toBeFalse(); expect(document.documentElement.classList.contains('cdk-global-scrollblock')).toBeFalse(); });
    it('close atrasado não fecha uma nova abertura', () => { click('.expand'); click('[aria-label="Fechar visualização ampliada"]'); click('.expand'); element('dialog').dispatchEvent(new Event('close')); expect(element<HTMLDialogElement>('dialog').open).toBeTrue(); expect(document.documentElement.classList.contains('cdk-global-scrollblock')).toBeTrue(); });
    it('destruição fecha o diálogo e libera recursos', () => { click('.expand'); const dialog = element<HTMLDialogElement>('dialog'); fixture.destroy(); expect(dialog.open).toBeFalse(); expect(document.documentElement.classList.contains('cdk-global-scrollblock')).toBeFalse(); });
});
