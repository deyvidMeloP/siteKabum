import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NavigationStart, Router } from '@angular/router';
import { CatalogNavbarComponent } from './catalog-navbar.component';
import { CatalogApiService } from './catalog-api.service';
import { CATALOG_ENABLED } from './catalog-access';
import { API_ORIGIN } from '../services/api-configuration';
import { Subject } from 'rxjs';
import { exampleTree } from './catalog-test-fixtures';

describe('Navbar do catálogo experimental', () => {
    let fixture: ComponentFixture<CatalogNavbarComponent>;
    let http: HttpTestingController;
    let events: Subject<NavigationStart>;
    const endpoint = 'http://kabum.test.invalid/api/catalog/categories';
    beforeEach(() => {
        TestBed.configureTestingModule({ imports: [CatalogNavbarComponent, HttpClientTestingModule, RouterTestingModule], providers: [
            { provide: API_ORIGIN, useValue: 'http://kabum.test.invalid' },
            { provide: CATALOG_ENABLED, useValue: true }
        ] });
        events = new Subject<NavigationStart>();
        Object.defineProperty(TestBed.inject(Router), 'events', { get: () => events });
        fixture = TestBed.createComponent(CatalogNavbarComponent);
        document.body.appendChild(fixture.nativeElement);
        http = TestBed.inject(HttpTestingController);
        fixture.detectChanges();
    });
    afterEach(() => { fixture.destroy(); http.verify(); });
    function load(): void { http.expectOne(endpoint).flush(exampleTree); fixture.detectChanges(); }
    function trigger(): HTMLButtonElement { return fixture.nativeElement.querySelector('.departments-toggle'); }

    it('consulta somente a árvore nova sem coleções legadas', () => {
        load();
        http.expectNone(request => !request.url.includes('/api/catalog/categories'));
        expect(fixture.nativeElement.querySelector('app-catalog-category-menu')).toBeTruthy();
    });
    it('compartilha o GET pendente entre consumidores', () => {
        TestBed.inject(CatalogApiService).categories().subscribe();
        load();
        http.expectNone(endpoint);
    });
    it('não consulta a árvore a cada abertura ou seleção de nível', () => {
        load();
        fixture.componentInstance.open(trigger());
        fixture.componentInstance.menu!.explore(exampleTree[0]);
        fixture.componentInstance.menu!.close();
        fixture.componentInstance.open(trigger());
        http.expectNone(() => true);
    });
    it('trata submit nativo sem recarregar a página', () => {
        load();
        const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
        fixture.componentInstance.productSearch!.query.setValue('Gamer', { emitEvent: false });
        const form: HTMLFormElement = fixture.nativeElement.querySelector('app-catalog-product-search form');
        const event = new Event('submit', { bubbles: true, cancelable: true });
        form.dispatchEvent(event);
        expect(event.defaultPrevented).toBeTrue();
        expect(navigate).toHaveBeenCalledWith(['/catalog'], { queryParams: { q: 'Gamer' } });
        expect(fixture.nativeElement.querySelector('dialog').open).toBeFalse();
        http.expectNone(() => true);
    });
    it('não consulta produtos para buscar categorias', () => {
        load();
        fixture.componentInstance.open(trigger());
        fixture.componentInstance.menu!.term = 'Gamer';
        expect(fixture.componentInstance.menu!.matches.map(x => x.node.id)).toEqual([211, 251]);
        http.expectNone(() => true);
    });
    it('conserva o cache de metadados concluídos entre recriações', () => {
        load();
        fixture.destroy();
        fixture = TestBed.createComponent(CatalogNavbarComponent);
        fixture.detectChanges();
        http.expectNone(endpoint);
    });
    it('recupera a consulta depois de falha HTTP', () => {
        http.expectOne(endpoint).flush({}, {status: 503, statusText: 'Unavailable'});
        fixture.detectChanges();
        fixture.componentInstance.retry();
        http.expectOne(endpoint).flush(exampleTree);
        fixture.detectChanges();
        expect(fixture.componentInstance.menu!.nodes.length).toBe(2);
    });
    it('cancela o GET pendente quando o último consumidor é destruído', () => {
        const pending = http.expectOne(endpoint);
        fixture.destroy();
        expect(pending.cancelled).toBeTrue();
    });
    it('fecha menu em navegação para outro contexto', () => {
        load();
        fixture.componentInstance.open(trigger());
        events.next(new NavigationStart(1, '/catalog?categoryId=120'));
        expect(fixture.nativeElement.querySelector('dialog').open).toBeFalse();
    });
    it('sincroniza aria-expanded com o diálogo', () => {
        load();
        trigger().click();
        fixture.detectChanges();
        expect(trigger().getAttribute('aria-expanded')).toBe('true');
        fixture.componentInstance.menu!.close();
        fixture.detectChanges();
        expect(trigger().getAttribute('aria-expanded')).toBe('false');
    });
    it('habilita carrinho e mantém conta indisponível', () => {
        load();
        expect(fixture.nativeElement.querySelector('.cart').getAttribute('href')).toBe('/cart');
        expect(fixture.nativeElement.querySelector('.cart').getAttribute('aria-label')).toContain('unidades');
        expect(fixture.nativeElement.querySelector('.account').textContent).toContain('Indisponível');
        expect(fixture.nativeElement.querySelector('.category-toggle').textContent).toContain('BUSCAR CATEGORIAS');
    });
    it('usa links nativos para logo, produtos e ranking', () => {
        load();
        expect(fixture.nativeElement.querySelector('.brand').getAttribute('href')).toBe('/home');
        expect(fixture.nativeElement.querySelector('a[href="/catalog?sort=visits_desc"]')).toBeTruthy();
    });
});

describe('Isolamento da Navbar experimental', () => {
    it('não consulta a API quando a habilitação está desligada', () => {
        TestBed.configureTestingModule({ imports: [CatalogNavbarComponent, HttpClientTestingModule, RouterTestingModule], providers: [{ provide: CATALOG_ENABLED, useValue: false }] });
        const fixture = TestBed.createComponent(CatalogNavbarComponent), http = TestBed.inject(HttpTestingController);
        fixture.detectChanges();
        http.expectNone(() => true);
        fixture.destroy();
        http.verify();
    });
});
