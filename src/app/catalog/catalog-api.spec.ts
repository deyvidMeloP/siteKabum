import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CatalogApiService, CatalogProtocolError } from './catalog-api.service';
import { API_ORIGIN } from '../services/api-configuration';
import { EXPERIMENTAL_CATALOG } from './catalog-access';
import { defaultCatalogState } from './catalog-query';
import { exampleTree, examplePage, exampleDetail } from './catalog-test-fixtures';
import { validCategories, validDetail, validPage } from './catalog-validation';
describe('API tipada do catálogo experimental', () => {
    let api: CatalogApiService, http: HttpTestingController;
    const base = 'http://kabum.test.invalid/api/catalog';
    beforeEach(() => {
        TestBed.configureTestingModule({ imports: [HttpClientTestingModule], providers: [{ provide: API_ORIGIN, useValue: 'http://kabum.test.invalid' }, { provide: EXPERIMENTAL_CATALOG, useValue: true }] });
        api = TestBed.inject(CatalogApiService);
        http = TestBed.inject(HttpTestingController);
    });
    afterEach(() => http.verify());
    it('consome e compartilha apenas a árvore nova', () => {
        let count = 0;
        api.categories().subscribe(() => count++);
        api.categories().subscribe(() => count++);
        http.expectOne(base + '/categories').flush(exampleTree);
        api.categories().subscribe(() => count++);
        http.expectNone(base + '/categories');
        expect(count).toBe(3);
    });
    it('retenta metadados depois de falha sem cachear o erro', () => {
        api.categories().subscribe({ error: () => {
            } });
        http.expectOne(base + '/categories').flush({}, { status: 500, statusText: 'Error' });
        api.categories().subscribe();
        http.expectOne(base + '/categories').flush(exampleTree);
    });
    it('serializa JSON e fabricantes uma vez', () => {
        api.search({
            ...defaultCatalogState(), categoryId: 110, manufacturerIds: [5, 18], enumSelections: { 20: [201, 202] }, numericRanges: { 30: { min: '8' } }, minPrice: '134.96', sort: 'price_desc', page: 2, size: 2
        }).subscribe();
        const req = http.expectOne(r => r.url === base + '/products');
        expect(req.request.params.getAll('manufacturerId')).toEqual(['5', '18']);
        expect(req.request.params.get('facets')).toBe('{"20":[201,202]}');
        expect(req.request.urlWithParams).not.toContain('%257B');
        expect(req.request.params.get('includeFacets')).toBe('true');
        req.flush(examplePage);
    });
    it('consome categoria e facetas pelos contratos novos', () => {
        api.category(110).subscribe();
        http.expectOne(base + '/categories/110').flush({
            ...exampleTree[0], breadcrumbs: [], children: [], includeDescendantsDefault: true
        });
        api.facets(110, defaultCatalogState()).subscribe();
        http.expectOne(r => r.url === base + '/categories/110/facets').flush({
            categoryId: 110, totalElements: 7, priceBasis: 'ADVERTISED_CASH', countsMode: 'DISJUNCTIVE', facets: examplePage.facets
        });
    });
    it('consome detalhe e relacionados por ID', () => {
        api.product(1).subscribe(v => expect(v.product.id).toBe(1));
        http.expectOne(base + '/products/1').flush(exampleDetail);
        api.related(1).subscribe();
        http.expectOne(base + '/products/1/related').flush([]);
    });
    it('envia uma tentativa de visita incremental sem corpo absoluto', () => {
        api.registerVisit(1).subscribe();
        const req = http.expectOne('http://kabum.test.invalid/api/products/1/visits');
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toBeNull();
        req.flush(null, { status: 204, statusText: 'No Content' });
    });
    it('não troca origem nem repete visita depois de erro', () => {
        api.registerVisit(1).subscribe({ error: () => {
            } });
        http.expectOne('http://kabum.test.invalid/api/products/1/visits').flush({}, { status: 500, statusText: 'Error' });
        http.expectNone(r => r.url.includes('onrender.com'));
    });
    it('propaga erro HTTP sem fallback legado', () => {
        let failed = false;
        api.search(defaultCatalogState()).subscribe({ error: () => failed = true });
        http.expectOne(r => r.url === base + '/products').flush({}, { status: 503, statusText: 'Unavailable' });
        expect(failed).toBeTrue();
        http.expectNone('http://kabum.test.invalid/api/products');
    });
    for (const value of [null, {}, [], { ...examplePage, facets: null }, { ...examplePage, content: [null] }])
        it('rejeita resposta paginada incompleta ' + JSON.stringify(value).slice(0, 30), () => {
            let error: unknown;
            api.search(defaultCatalogState()).subscribe({ error: e => error = e });
            http.expectOne(r => r.url === base + '/products').flush(value);
            expect(error instanceof CatalogProtocolError).toBeTrue();
        });
    it('rejeita IDs duplicados na árvore', () => {
        const nodes = structuredClone(exampleTree);
        nodes.push(nodes[0]);
        expect(validCategories(nodes)).toBeFalse();
    });
    it('rejeita relação pai/filho inválida', () => {
        const nodes = structuredClone(exampleTree);
        nodes[0].children[0].parentId = 999;
        expect(validCategories(nodes)).toBeFalse();
    });
    it('aceita imagem e preço ausentes sem inventar valores', () => {
        const data = structuredClone(exampleDetail);
        data.product.advertisedPrice.amount = null;
        data.product.imageUrl = null;
        data.images = [];
        expect(validDetail(data)).toBeTrue();
    });
    it('rejeita valor monetário inválido', () => {
        const data = structuredClone(examplePage);
        data.content[0].advertisedPrice.amount = 'NaN';
        expect(validPage(data)).toBeFalse();
    });
    it('cancela a consulta HTTP ao remover o consumidor', () => {
        const sub = api.search(defaultCatalogState()).subscribe();
        const req = http.expectOne(r => r.url === base + '/products');
        sub.unsubscribe();
        expect(req.cancelled).toBeTrue();
    });
});
describe('Catálogo desativado', () => {
    it('não faz HTTP novo quando a flag está desligada', () => {
        TestBed.configureTestingModule({ imports: [HttpClientTestingModule], providers: [{ provide: EXPERIMENTAL_CATALOG, useValue: false }] });
        const api = TestBed.inject(CatalogApiService), http = TestBed.inject(HttpTestingController);
        let count = 0;
        api.search(defaultCatalogState()).subscribe({ error: () => count++ });
        api.registerVisit(1).subscribe({ error: () => count++ });
        expect(count).toBe(2);
        http.expectNone(() => true);
        http.verify();
    });
});
