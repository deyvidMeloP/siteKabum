import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { CatalogHeroComponent } from './catalog-hero.component';
import { CatalogCampaignClockComponent } from './catalog-campaign-clock.component';
import { CatalogCardComponent } from '../catalog-card.component';
import { CatalogFooterComponent } from './catalog-footer.component';
import { CatalogApiService } from '../catalog-api.service';
import { examplePage, exampleTree } from '../catalog-test-fixtures';
import { KabumServiceService } from '../../services/kabum-service.service';

describe('Banner declarativo da Home', () => {
    let fixture: ComponentFixture<CatalogHeroComponent>;
    afterEach(() => fixture?.destroy());
    it('preserva os onze arquivos e cores sem serviço de visibilidade', () => {
        fixture = TestBed.createComponent(CatalogHeroComponent);
        fixture.detectChanges();
        const images: HTMLImageElement[] = Array.from(fixture.nativeElement.querySelectorAll('img'));
        expect(images.length).toBe(11);
        expect(images[0].getAttribute('src')).toBe('assets/Images_Banner/banner_img.webp');
        expect(images[10].getAttribute('src')).toBe('assets/Images_Banner/banner_img 11.webp');
        expect(fixture.componentInstance.colors[0]).toBe('#870700');
    });
    it('seleciona todos os banners por botões nativos', () => {
        fixture = TestBed.createComponent(CatalogHeroComponent);
        fixture.detectChanges();
        const buttons: HTMLButtonElement[] = Array.from(fixture.nativeElement.querySelectorAll('.indicators button'));
        buttons.forEach((button, index) => {
            button.click(); fixture.detectChanges();
            expect(fixture.componentInstance.index).toBe(index);
            expect(button.getAttribute('aria-pressed')).toBe('true');
        });
    });
    it('avança em sete segundos e pausa sem criar relógios por card', fakeAsync(() => {
        fixture = TestBed.createComponent(CatalogHeroComponent);
        fixture.detectChanges();
        tick(7000); expect(fixture.componentInstance.index).toBe(1);
        fixture.componentInstance.toggle();
        tick(21000); expect(fixture.componentInstance.index).toBe(1);
        fixture.componentInstance.toggle();
        tick(7000); expect(fixture.componentInstance.index).toBe(2);
        fixture.destroy();
    }));
    it('reinicia o progresso ao selecionar manualmente e encerra na destruição', fakeAsync(() => {
        fixture = TestBed.createComponent(CatalogHeroComponent);
        fixture.detectChanges();
        tick(6000); fixture.componentInstance.select(8); tick(1000);
        expect(fixture.componentInstance.index).toBe(8);
        fixture.destroy(); tick(21000);
        expect(fixture.componentInstance.index).toBe(8);
    }));
    it('permite teclado e ignora índice fora do catálogo de banners', () => {
        fixture = TestBed.createComponent(CatalogHeroComponent);
        fixture.detectChanges();
        fixture.componentInstance.keydown(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
        expect(fixture.componentInstance.index).toBe(10);
        fixture.componentInstance.select(99);
        expect(fixture.componentInstance.index).toBe(10);
    });
    it('distingue deslize horizontal de rolagem vertical e cancelamento', () => {
        fixture = TestBed.createComponent(CatalogHeroComponent);
        const component = fixture.componentInstance;
        component.startSwipe(new PointerEvent('pointerdown', { pointerId: 1, clientX: 200, clientY: 20 }));
        component.finishSwipe(new PointerEvent('pointerup', { pointerId: 1, clientX: 100, clientY: 25 }));
        expect(component.index).toBe(1);
        component.startSwipe(new PointerEvent('pointerdown', { pointerId: 2, clientX: 200, clientY: 20 }));
        component.finishSwipe(new PointerEvent('pointerup', { pointerId: 2, clientX: 190, clientY: 120 }));
        expect(component.index).toBe(1);
        component.startSwipe(new PointerEvent('pointerdown', { pointerId: 3, clientX: 200 }));
        component.cancelSwipe(); component.finishSwipe(new PointerEvent('pointerup', { pointerId: 3, clientX: 100 }));
        expect(component.index).toBe(1);
    });
});

describe('Cards e prazos da Home', () => {
    beforeEach(() => TestBed.configureTestingModule({ imports: [HttpClientTestingModule, RouterTestingModule] }));
    it('mostra estado expirado sem renovar a oferta', () => {
        TestBed.overrideProvider(KabumServiceService, { useValue: { accountant_Time1: jasmine.createSpy(), offerTime1$: of('00D 00 : 00 : 00') } });
        const fixture = TestBed.createComponent(CatalogCampaignClockComponent);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Campanha encerrada');
        expect(fixture.nativeElement.textContent).not.toContain('TERMINA EM');
        fixture.destroy();
    });
    it('preserva valor ativo fornecido pelo mecanismo compartilhado', () => {
        TestBed.overrideProvider(KabumServiceService, { useValue: { accountant_Time1: jasmine.createSpy(), offerTime1$: of('30D 01 : 02 : 03') } });
        const fixture = TestBed.createComponent(CatalogCampaignClockComponent);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('30D 01 : 02 : 03');
        fixture.destroy();
    });
    it('compartilha consumidores e libera o último sem alterar datas', fakeAsync(() => {
        const service = TestBed.inject(KabumServiceService);
        const state = service as unknown as { offerTimers: { consumers: number; interval: ReturnType<typeof setInterval> | undefined }[] };
        const first = TestBed.createComponent(CatalogCampaignClockComponent), second = TestBed.createComponent(CatalogCampaignClockComponent);
        first.detectChanges(); second.detectChanges();
        expect(state.offerTimers[0].consumers).toBe(2);
        const interval = state.offerTimers[0].interval;
        first.destroy();
        expect(state.offerTimers[0].consumers).toBe(1);
        expect(state.offerTimers[0].interval).toBe(interval);
        second.destroy();
        expect(state.offerTimers[0].consumers).toBe(0);
        expect(state.offerTimers[0].interval).toBeUndefined();
        tick(2000);
    }));
    for (const availability of ['in-stock', 'out-of-stock', 'unknown'] as const) {
        it('apresenta disponibilidade explícita: ' + availability, () => {
            const fixture = TestBed.createComponent(CatalogCardComponent);
            fixture.componentRef.setInput('product', { ...examplePage.content[0], availability });
            fixture.componentRef.setInput('variant', 'home');
            fixture.detectChanges();
            const expected = { 'in-stock': 'Em estoque', 'out-of-stock': 'Indisponível', unknown: 'Estoque não informado' };
            expect(fixture.nativeElement.textContent).toContain(expected[availability]);
            expect(fixture.nativeElement.querySelector('a').getAttribute('href')).toContain('/catalog/products/' + examplePage.content[0].id);
            fixture.destroy();
        });
    }
    it('usa exatamente o preço decimal da API e trata nulo', () => {
        const fixture = TestBed.createComponent(CatalogCardComponent);
        fixture.componentRef.setInput('product', { ...examplePage.content[0], advertisedPrice: { ...examplePage.content[0].advertisedPrice, amount: '134.96' } });
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('134,96');
        fixture.componentRef.setInput('product', { ...examplePage.content[0], advertisedPrice: { ...examplePage.content[0].advertisedPrice, amount: null } });
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Preço indisponível');
        fixture.destroy();
    });
    it('recupera imagem quebrada e reseta o fallback ao trocar o produto', () => {
        const fixture = TestBed.createComponent(CatalogCardComponent);
        fixture.componentRef.setInput('product', { ...examplePage.content[0], imageUrl: '/imagem-local.png' });
        fixture.detectChanges();
        fixture.nativeElement.querySelector('img').dispatchEvent(new Event('error'));
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Imagem indisponível');
        fixture.componentRef.setInput('product', { ...examplePage.content[0], id: 888, imageUrl: '/outra.png' });
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('img')).toBeTruthy();
        fixture.destroy();
    });
});

describe('Rodapé experimental', () => {
    beforeEach(() => TestBed.configureTestingModule({ imports: [RouterTestingModule], providers: [{ provide: CatalogApiService, useValue: { categories: () => of(exampleTree) } }] }));
    it('renderiza pais e folhas por IDs da árvore real', () => {
        const fixture = TestBed.createComponent(CatalogFooterComponent);
        fixture.detectChanges();
        const links: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('[data-footer-category-id]'));
        expect(links.length).toBeGreaterThan(exampleTree.length);
        links.forEach(link => expect(link.getAttribute('href')).toContain('categoryId=' + link.dataset['footerCategoryId']));
        fixture.destroy();
    });
    it('preserva conteúdo institucional e seis links sociais reais', () => {
        const fixture = TestBed.createComponent(CatalogFooterComponent);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Código de Defesa do Consumidor');
        expect(fixture.nativeElement.textContent).toContain('(19) 2114-4444');
        expect(fixture.nativeElement.querySelectorAll('a[target="_blank"]').length).toBe(6);
        expect(fixture.nativeElement.querySelector('.newsletter button').disabled).toBeTrue();
        fixture.destroy();
    });
});
