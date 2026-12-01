import { By } from '@angular/platform-browser';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { of } from 'rxjs';
import { CatalogPageComponent } from './catalog-page.component';
import { CatalogFilterStore } from './catalog-filter.store';
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { CatalogRangeComponent } from './catalog-range.component';
import { CatalogFacetComponent } from './catalog-facet.component';
import { CatalogCardComponent } from './catalog-card.component';
import { CatalogTreeComponent } from './catalog-tree.component';
import { defaultCatalogState } from './catalog-query';
import { examplePage, exampleTree } from './catalog-test-fixtures';
describe('Controles dinâmicos do catálogo', () => {
    it('aplica intervalo só após confirmação e conserva centavos', () => {
        const fixture = TestBed.createComponent(CatalogRangeComponent), c = fixture.componentInstance;
        c.scale = 2;
        c.nonnegative = true;
        fixture.detectChanges();
        const emit = spyOn(c.applied, 'emit');
        c.form.setValue({ min: '134,96', max: '200,00' });
        expect(emit).not.toHaveBeenCalled();
        c.submit();
        expect(emit).toHaveBeenCalledOnceWith({ min: '134.96', max: '200' });
    });
    it('impede intervalo invertido ou precisão inválida', () => {
        const c = TestBed.createComponent(CatalogRangeComponent).componentInstance;
        const emit = spyOn(c.applied, 'emit');
        c.scale = 2;
        c.form.setValue({ min: '200', max: '100' });
        c.submit();
        expect(emit).not.toHaveBeenCalled();
        expect(c.error).toBeTruthy();
        c.form.setValue({ min: '1.001', max: '' });
        c.submit();
        expect(emit).not.toHaveBeenCalled();
    });
    it('limpa os dois campos com emissão única', () => {
        const c = TestBed.createComponent(CatalogRangeComponent).componentInstance;
        const emit = spyOn(c.applied, 'emit');
        c.form.setValue({ min: '1', max: '2' });
        c.clear();
        expect(c.form.getRawValue()).toEqual({ min: '', max: '' });
        expect(emit).toHaveBeenCalledOnceWith(undefined);
    });
    it('mantém opção selecionada com contagem zero', () => {
        const fixture = TestBed.createComponent(CatalogFacetComponent), c = fixture.componentInstance;
        c.state = defaultCatalogState();
        c.facet = {
            source: 'attribute', attributeId: 20, code: 'socket', name: 'Socket', type: 'enum', options: [{
                    id: 201, label: 'AM5', count: 0, selected: true
                }]
        };
        fixture.detectChanges();
        const box: HTMLInputElement = fixture.nativeElement.querySelector('input');
        expect(box.checked).toBeTrue();
        expect(box.disabled).toBeFalse();
        const emit = spyOn(c.toggled, 'emit');
        box.click();
        expect(emit).toHaveBeenCalledOnceWith({
            source: 'attribute', attributeId: 20, id: 201
        });
    });
    it('usa ID e parâmetros da URL nos cards sem evento de visita', () => {
        TestBed.configureTestingModule({ imports: [RouterTestingModule] });
        const fixture = TestBed.createComponent(CatalogCardComponent), c = fixture.componentInstance;
        c.product = structuredClone(examplePage.content[0]);
        c.product.name = 'CPU % / 東京 😀';
        c.query = { categoryId: '110', facets: '{"20":[201]}' };
        fixture.detectChanges();
        const link: HTMLAnchorElement = fixture.nativeElement.querySelector('a');
        expect(link.getAttribute('href')).toContain('/catalog/products/1');
        expect(link.getAttribute('href')).not.toContain('%2520');
        expect(link.textContent).toContain('CPU % / 東京 😀');
    });
    it('mostra preço nulo como indisponível', () => {
        TestBed.configureTestingModule({ imports: [RouterTestingModule] });
        const fixture = TestBed.createComponent(CatalogCardComponent), c = fixture.componentInstance;
        c.product = structuredClone(examplePage.content[0]);
        c.product.advertisedPrice.amount = null;
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Preço indisponível');
        expect(fixture.nativeElement.textContent).not.toContain('R$ 0,00');
    });
    it('navega por árvore com profundidade variável', () => {
        TestBed.configureTestingModule({ imports: [RouterTestingModule] });
        const fixture = TestBed.createComponent(CatalogTreeComponent), c = fixture.componentInstance;
        c.nodes = structuredClone(exampleTree);
        let node = c.nodes[0];
        for (let i = 0; i < 8; i++) {
            const child = {
                id: 10000 + i, name: 'Nível ' + i, slug: 'level-' + i, parentId: node.id, displayOrder: 0, children: []
            };
            node.children.push(child);
            node = child;
        }
        c.selected = node.id;
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Nível 7');
        expect(fixture.nativeElement.querySelector('a[aria-current="page"]').getAttribute('href')).toContain('categoryId=10007');
    });
});
describe('Geometria do painel do catálogo', () => {
    for (const width of [375, 768])
        it('mantém rolagem interna na viewport de ' + width + 'px', async () => {
            TestBed.configureTestingModule({ imports: [CatalogPageComponent, RouterTestingModule] });
            TestBed.overrideComponent(CatalogPageComponent, { set: { providers: [{ provide: CatalogFilterStore, useValue: { view$: of({
                                    categories: {
                                        status: 'ready', nodes: exampleTree, error: ''
                                    }, search: {
                                        status: 'loading', state: defaultCatalogState(), page: null, notice: '', error: ''
                                    }, breadcrumbs: []
                                }) } }] } });
            const fixture = TestBed.createComponent(CatalogPageComponent);
            fixture.componentInstance.isMobile = false;
            fixture.detectChanges();
            const frame = document.createElement('iframe');
            frame.style.cssText = 'position:fixed;left:0;top:0;width:' + width + 'px;height:900px;border:0;z-index:99999';
            document.body.appendChild(frame);
            try {
                const doc = frame.contentDocument!;
                doc.open();
                doc.write('<!doctype html><html><head>' + Array.from(document.querySelectorAll('style')).map(e => e.outerHTML).join('') + '</head><body>' + fixture.nativeElement.outerHTML + '</body></html>');
                doc.close();
                const panel = doc.querySelector('aside')!;
                panel.classList.add('mobile-open');
                const content = doc.createElement('div');
                content.style.height = '4000px';
                panel.appendChild(content);
                await new Promise(resolve => setTimeout(resolve, 0));
                expect(panel.getBoundingClientRect().height).toBeLessThanOrEqual(900);
                expect(panel.scrollHeight).toBeGreaterThan(4000);
                panel.scrollTop = 2000;
                expect(panel.scrollTop).toBeGreaterThan(0);
                expect(frame.contentWindow!.getComputedStyle(panel).overflowY).toBe('auto');
            }
            finally {
                frame.remove();
                fixture.destroy();
            }
        });
});
describe('Ciclo de foco do painel mobile', () => {
    function create() {
        TestBed.configureTestingModule({ imports: [CatalogPageComponent, RouterTestingModule] });
        TestBed.overrideComponent(CatalogPageComponent, { set: { providers: [{ provide: CatalogFilterStore, useValue: { view$: of({
                                categories: {
                                    status: 'ready', nodes: exampleTree, error: ''
                                }, search: {
                                    status: 'loading', state: defaultCatalogState(), page: null, notice: '', error: ''
                                }, breadcrumbs: []
                            }) } }] } });
        return TestBed.createComponent(CatalogPageComponent);
    }
    it('libera o focus trap ao fechar o painel', () => {
        const fixture = create();
        fixture.componentInstance.isMobile = true;
        fixture.componentInstance.filtersOpen = true;
        fixture.detectChanges();
        const trap = fixture.debugElement.query(By.directive(CdkTrapFocus)).injector.get(CdkTrapFocus);
        const destroy = spyOn(trap.focusTrap, 'destroy').and.callThrough();
        fixture.componentInstance.filtersOpen = false;
        fixture.detectChanges();
        expect(destroy).toHaveBeenCalledTimes(1);
        expect(fixture.debugElement.query(By.directive(CdkTrapFocus))).toBeNull();
    });
    it('remove o trap mobile ao mudar para desktop', () => {
        const fixture = create();
        fixture.componentInstance.isMobile = true;
        fixture.componentInstance.filtersOpen = true;
        fixture.detectChanges();
        const trap = fixture.debugElement.query(By.directive(CdkTrapFocus)).injector.get(CdkTrapFocus);
        const destroy = spyOn(trap.focusTrap, 'destroy').and.callThrough();
        fixture.componentInstance.isMobile = false;
        fixture.componentInstance.filtersOpen = false;
        fixture.detectChanges();
        expect(destroy).toHaveBeenCalledTimes(1);
        expect(fixture.debugElement.query(By.directive(CdkTrapFocus))).toBeNull();
        expect(fixture.nativeElement.querySelector('aside')).toBeTruthy();
    });
});
describe('Seletores sincronizados com o estado da URL', () => {
    for (const size of [24, 2])
        it('apresenta tamanho ' + size + ' mesmo com opções geradas dinamicamente', async () => {
            TestBed.configureTestingModule({ imports: [CatalogPageComponent, RouterTestingModule] });
            TestBed.overrideComponent(CatalogPageComponent, { set: { providers: [{ provide: CatalogFilterStore, useValue: { view$: of({
                                    categories: {
                                        status: 'ready', nodes: exampleTree, error: ''
                                    }, search: {
                                        status: 'ready', state: { ...defaultCatalogState(), size }, page: { ...examplePage, size }, notice: '', error: ''
                                    }, breadcrumbs: []
                                }) } }] } });
            const fixture = TestBed.createComponent(CatalogPageComponent);
            fixture.componentInstance.isMobile = false;
            fixture.detectChanges();
            await fixture.whenStable();
            fixture.detectChanges();
            const select: HTMLSelectElement = fixture.nativeElement.querySelector('select[aria-label="Produtos por página"]');
            expect(select.value).toBe(String(size));
            expect(select.selectedOptions[0].textContent?.trim()).toBe(String(size));
        });
});
