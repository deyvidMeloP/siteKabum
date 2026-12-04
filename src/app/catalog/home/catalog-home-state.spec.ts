import { NgFor, NgTemplateOutlet } from '@angular/common';
import { Component, Input, TemplateRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { CatalogApiService } from '../catalog-api.service';
import { API_ORIGIN } from '../../services/api-configuration';
import { EXPERIMENTAL_CATALOG } from '../catalog-access';
import { ProductCard, Showcase } from '../catalog-contracts';
import { examplePage, exampleTree } from '../catalog-test-fixtures';
import { CatalogHomeComponent } from './catalog-home.component';
import { CatalogNavbarComponent } from '../catalog-navbar.component';
import { CatalogFooterComponent } from './catalog-footer.component';
import { CatalogShowcaseComponent } from './catalog-showcase.component';
import { CatalogCategoriesComponent } from './catalog-categories.component';
import { CatalogManufacturersComponent } from './catalog-manufacturers.component';
import { CatalogCarouselComponent } from './catalog-carousel.component';
import { KabumServiceService } from '../../services/kabum-service.service';

@Component({ selector: 'app-catalog-carousel', standalone: true, imports: [NgFor, NgTemplateOutlet], template: '<ng-container *ngFor="let item of items" [ngTemplateOutlet]="itemTemplate" [ngTemplateOutletContext]="{$implicit:item}"></ng-container>' })
class CarouselContentFixture {
    @Input() items: readonly unknown[] = [];
    @Input() itemTemplate!: TemplateRef<{ $implicit: unknown }>;
    @Input() label = '';
    @Input() variant = '';
}

@Component({ standalone: true, imports: [CatalogHomeComponent, CatalogNavbarComponent, CatalogFooterComponent], template: '<app-catalog-navbar></app-catalog-navbar><app-catalog-home></app-catalog-home><app-catalog-footer></app-catalog-footer>' })
class HomeShellFixture {}

const base = 'http://kabum.test.invalid/api/catalog';
const products = (count: number): ProductCard[] => Array.from({ length: count }, (_, index) => ({ ...examplePage.content[0], id: index + 1, name: 'Produto ' + (index + 1) }));
const response = (key: string, items = products(4), categoryId: number | null = null): Showcase => ({ key, title: key, selection: key === 'most-visited' ? 'visits_desc' : 'editorial', categoryId, limit: 12, products: items });

describe('Home com consultas independentes', () => {
    let http: HttpTestingController;
    let fixture: ComponentFixture<HomeShellFixture> | ComponentFixture<CatalogShowcaseComponent>;
    beforeEach(() => {
        TestBed.configureTestingModule({ imports: [HttpClientTestingModule, RouterTestingModule], providers: [
            { provide: API_ORIGIN, useValue: 'http://kabum.test.invalid' }, { provide: EXPERIMENTAL_CATALOG, useValue: true },
            { provide: KabumServiceService, useValue: { accountant_Time1: () => '', offerTime1$: of('00D 00 : 00 : 00') } }
        ] });
        for (const component of [CatalogShowcaseComponent, CatalogCategoriesComponent, CatalogManufacturersComponent])
            TestBed.overrideComponent(component, { remove: { imports: [CatalogCarouselComponent] }, add: { imports: [CarouselContentFixture] } });
        http = TestBed.inject(HttpTestingController);
    });
    afterEach(() => { fixture?.destroy(); http.verify(); });

    function createShowcase(): CatalogShowcaseComponent {
        const created = TestBed.createComponent(CatalogShowcaseComponent);
        fixture = created;
        created.componentRef.setInput('collection', 'destaque-ninja');
        created.componentRef.setInput('title', 'Destaque');
        created.componentRef.setInput('categories', exampleTree);
        created.detectChanges();
        return created.componentInstance;
    }
    function loadShell(): void {
        fixture = TestBed.createComponent(HomeShellFixture);
        fixture.detectChanges();
        http.expectOne(base + '/categories').flush(exampleTree);
        http.expectOne(base + '/manufacturers?limit=12').flush([]);
        for (const key of ['segue-a-call', 'destaque-ninja', 'most-visited'])
            http.expectOne(base + '/showcases/' + key + '?limit=12').flush(response(key));
        fixture.detectChanges();
    }

    it('compartilha uma árvore entre Navbar, Home e Footer e faz cinco GETs limitados', () => {
        fixture = TestBed.createComponent(HomeShellFixture);
        fixture.detectChanges();
        const all = http.match(() => true);
        expect(all.length).toBe(5);
        expect(all.filter(request => request.request.url === base + '/categories').length).toBe(1);
        expect(all.every(request => request.request.url.startsWith(base))).toBeTrue();
        for (const request of all) {
            const key = request.request.url.split('/').pop()!;
            request.flush(key === 'categories' ? exampleTree : key === 'manufacturers' ? [] : response(key));
        }
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelectorAll('app-catalog-navbar').length).toBe(1);
        expect(fixture.nativeElement.querySelectorAll('app-catalog-footer').length).toBe(1);
    });
    it('não faz POST em cards, vitrines, banners ou categorias', () => {
        loadShell();
        const cards: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('[data-product-id]'));
        expect(cards.length).toBe(12);
        cards.forEach(card => expect(card.getAttribute('href')).toContain('/catalog/products/'));
        http.expectNone(request => request.method !== 'GET');
    });
    it('mantém imagens promocionais e as três responsabilidades de vitrine', () => {
        loadShell();
        expect(fixture.nativeElement.querySelectorAll('app-catalog-hero img').length).toBe(11);
        expect(fixture.nativeElement.querySelectorAll('.promotions img').length).toBe(9);
        const sections: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('[data-collection]'));
        expect(sections.map(section => section.dataset['collection'])).toEqual(['segue-a-call', 'destaque-ninja', 'most-visited']);
    });
    it('falha de uma coleção não apaga os outros produtos nem o cabeçalho', () => {
        fixture = TestBed.createComponent(HomeShellFixture);
        fixture.detectChanges();
        http.expectOne(base + '/categories').flush(exampleTree);
        http.expectOne(base + '/manufacturers?limit=12').flush([]);
        http.expectOne(base + '/showcases/segue-a-call?limit=12').flush({}, { status: 503, statusText: 'Unavailable' });
        for (const key of ['destaque-ninja', 'most-visited']) http.expectOne(base + '/showcases/' + key + '?limit=12').flush(response(key));
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelectorAll('[data-product-id]').length).toBe(8);
        expect(fixture.nativeElement.querySelector('app-catalog-navbar')).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Tentar novamente em #SEGUE A CALL');
    });
    for (const count of [0, 1, 4, 12]) {
        it('representa quantidade variável sem placeholders de produto: ' + count, () => {
            createShowcase();
            expect(fixture.nativeElement.textContent).toContain('Carregando produtos');
            http.expectOne(base + '/showcases/destaque-ninja?limit=12').flush(response('destaque-ninja', products(count)));
            fixture.detectChanges();
            expect(fixture.nativeElement.querySelectorAll('[data-product-id]').length).toBe(count);
            expect(fixture.nativeElement.textContent.includes('Nenhum produto disponível')).toBe(count === 0);
        });
    }
    it('consulta ID dinâmico e cancela categorias anteriores imediatamente', () => {
        const component = createShowcase();
        const initial = http.expectOne(base + '/showcases/destaque-ninja?limit=12');
        component.select(100);
        const first = http.expectOne(base + '/showcases/destaque-ninja?limit=12&categoryId=100');
        expect(initial.cancelled).toBeTrue();
        component.select(200);
        expect(first.cancelled).toBeTrue();
        http.expectOne(base + '/showcases/destaque-ninja?limit=12&categoryId=200').flush(response('destaque-ninja', [{ ...products(1)[0], id: 35 }], 200));
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('[data-product-id]').dataset.productId).toBe('35');
        expect(component.selectedCategory).toBe(200);
    });
    it('não repete seleção atual e recupera somente a vitrine em erro', () => {
        const component = createShowcase();
        http.expectOne(base + '/showcases/destaque-ninja?limit=12').flush({}, { status: 500, statusText: 'Error' });
        component.select(null);
        http.expectNone(() => true);
        component.retry();
        http.expectOne(base + '/showcases/destaque-ninja?limit=12').flush(response('destaque-ninja'));
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelectorAll('[data-product-id]').length).toBe(4);
    });
    it('destruir a Home cancela as cinco consultas pendentes', () => {
        fixture = TestBed.createComponent(HomeShellFixture);
        fixture.detectChanges();
        const pending = http.match(() => true);
        expect(pending.length).toBe(5);
        fixture.destroy();
        expect(pending.every(request => request.cancelled)).toBeTrue();
    });
    it('preserva IDs de categorias mesmo quando os nomes coincidem', () => {
        createShowcase();
        const c = fixture.componentInstance as CatalogShowcaseComponent;
        c.categories = [{ ...exampleTree[0], id: 8800001, name: 'Comum' }, { ...exampleTree[0], id: 8800002, name: 'Comum' }];
        c.ngOnChanges();
        http.expectOne(base + '/showcases/destaque-ninja?limit=12').flush(response('destaque-ninja'));
        expect(c.options.map(item => item.id)).toEqual([null, 8800001, 8800002]);
    });
});
