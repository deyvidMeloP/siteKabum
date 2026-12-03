import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { CatalogFilterStore, SearchView, categoryPath } from './catalog-filter.store';
import { EXPERIMENTAL_CATALOG } from './catalog-access';
import { API_ORIGIN } from '../services/api-configuration';
import { examplePage, exampleTree } from './catalog-test-fixtures';
import { catalogQuery, defaultCatalogState } from './catalog-query';
describe('Store com URL como fonte de verdade', () => {
    let store: CatalogFilterStore, http: HttpTestingController, params: BehaviorSubject<ReturnType<typeof convertToParamMap>>, navigate: jasmine.Spy;
    const endpoint = 'http://kabum.test.invalid/api/catalog/products';
    beforeEach(() => {
        params = new BehaviorSubject(convertToParamMap({ categoryId: '110' }));
        navigate = jasmine.createSpy().and.returnValue(Promise.resolve(true));
        TestBed.configureTestingModule({ imports: [HttpClientTestingModule], providers: [CatalogFilterStore, { provide: EXPERIMENTAL_CATALOG, useValue: true }, { provide: API_ORIGIN, useValue: 'http://kabum.test.invalid' }, { provide: ActivatedRoute, useValue: { queryParamMap: params, snapshot: { get queryParamMap() {
                                return params.value;
                            } } } }, { provide: Router, useValue: { navigate } }] });
        store = TestBed.inject(CatalogFilterStore);
        http = TestBed.inject(HttpTestingController);
    });
    afterEach(() => http.verify());
    it('faz só uma pesquisa por estado e cancela a anterior', () => {
        const values: SearchView[] = [];
        store.search$.subscribe(v => values.push(v));
        const first = http.expectOne(r => r.url === endpoint);
        params.next(convertToParamMap({ categoryId: '120' }));
        expect(first.cancelled).toBeTrue();
        const second = http.expectOne(r => r.url === endpoint);
        second.flush({
            ...examplePage, content: [], totalElements: 0, totalPages: 0, appliedFilters: { ...defaultCatalogState(), categoryId: 120 }
        });
        expect(values.at(-1)?.state.categoryId).toBe(120);
        expect(values.at(-1)?.status).toBe('ready');
    });
    it('não repete a pesquisa depois da normalização canônica', () => {
        store.search$.subscribe();
        const first = http.expectOne(r => r.url === endpoint);
        params.next(convertToParamMap({ page: '0', categoryId: '110' }));
        http.expectNone(r => r.url === endpoint);
        first.flush(examplePage);
        expect(navigate).toHaveBeenCalled();
    });
    it('recupera a escuta depois de falha HTTP', () => {
        const states: string[] = [];
        store.search$.subscribe(v => states.push(v.status));
        http.expectOne(r => r.url === endpoint).flush({}, { status: 500, statusText: 'Error' });
        params.next(convertToParamMap({ categoryId: '120' }));
        http.expectOne(r => r.url === endpoint).flush(examplePage);
        expect(states).toEqual(['loading', 'error', 'loading', 'ready']);
    });
    it('permite tentar novamente sem alterar a URL', () => {
        store.search$.subscribe();
        http.expectOne(r => r.url === endpoint).flush({}, { status: 503, statusText: 'Error' });
        store.retry();
        http.expectOne(r => r.url === endpoint).flush(examplePage);
    });
    it('usa a seleção da URL ao atualizar grupos e reinicia a página', () => {
        params.next(convertToParamMap({
            categoryId: '110', facets: '{"20":[201]}', page: '4'
        }));
        store.toggleOption(20, 202);
        expect(navigate.calls.mostRecent().args[1].queryParams).toEqual({ categoryId: '110', facets: '{"20":[201,202]}' });
    });
    it('limpa somente um atributo sem apagar o outro', () => {
        params.next(convertToParamMap({
            categoryId: '110', facets: '{"20":[201],"10":[102]}', ranges: '{"30":{"min":"8"}}'
        }));
        store.clearAttribute(20);
        expect(navigate.calls.mostRecent().args[1].queryParams).toEqual({
            categoryId: '110', facets: '{"10":[102]}', ranges: '{"30":{"min":"8"}}'
        });
    });
    it('limpa critérios e preserva categoria/ordenação/tamanho', () => {
        params.next(convertToParamMap({
            categoryId: '110', manufacturerId: '5', minPrice: '134.96', facets: '{"20":[201]}', sort: 'visits_desc', size: '2', page: '3'
        }));
        store.clear();
        expect(navigate.calls.mostRecent().args[1].queryParams).toEqual({
            categoryId: '110', size: '2', sort: 'visits_desc'
        });
    });
    it('remove preço sem inventar zero ou máximo', () => {
        params.next(convertToParamMap({
            categoryId: '110', minPrice: '1', maxPrice: '200'
        }));
        store.price(undefined);
        expect(navigate.calls.mostRecent().args[1].queryParams).toEqual({ categoryId: '110' });
    });
    it('reconstitui a pesquisa a partir de histórico/recarga', () => {
        const s = {
            ...defaultCatalogState(), categoryId: 110, manufacturerIds: [5], page: 2, size: 2, minPrice: '134.96'
        };
        params.next(convertToParamMap(catalogQuery(s)));
        let value: SearchView | undefined;
        store.search$.subscribe(v => value = v);
        http.expectOne(r => r.url === endpoint).flush(examplePage);
        expect(value?.state).toEqual(s);
    });
    it('cancela consultas quando o consumidor é destruído', () => {
        const sub = store.search$.subscribe();
        const req = http.expectOne(r => r.url === endpoint);
        sub.unsubscribe();
        expect(req.cancelled).toBeTrue();
    });
    it('não consulta categorias novamente a cada seleção', () => {
        const sub = store.view$.subscribe();
        http.expectOne(r => r.url.endsWith('/catalog/categories')).flush(exampleTree);
        http.expectOne(r => r.url === endpoint).flush(examplePage);
        params.next(convertToParamMap({ categoryId: '110', manufacturerId: '5' }));
        http.expectOne(r => r.url === endpoint).flush(examplePage);
        http.expectNone(r => r.url.endsWith('/catalog/categories'));
        sub.unsubscribe();
    });
    it('constrói breadcrumbs sem comparar nomes ou níveis fixos', () => {
        const nodes = structuredClone(exampleTree), path = categoryPath(nodes, 211);
        expect(path.map(n => n.id)).toEqual([200, 210, 211]);
        expect(categoryPath(nodes, 999)).toEqual([]);
    });
    it('limpa filtros preservando a pesquisa aplicada', () => {
        params.next(convertToParamMap({q:'Aurora',categoryId:'110',facets:'{"20":[201]}',minPrice:'100',sort:'price_asc',page:'3'}));
        store.clear();
        expect(navigate.calls.mostRecent().args[1].queryParams).toEqual({q:'Aurora',categoryId:'110',sort:'price_asc'});
    });
    it('remove somente q e reinicia relevância sem apagar filtros', () => {
        params.next(convertToParamMap({q:'Aurora',categoryId:'110',facets:'{"20":[201]}',page:'3'}));
        store.clearQuery();
        expect(navigate.calls.mostRecent().args[1].queryParams).toEqual({categoryId:'110',facets:'{"20":[201]}'});
    });
    it('troca de filtro conserva o termo e volta à página zero', () => {
        params.next(convertToParamMap({q:'Órion',categoryId:'110',page:'4'}));
        store.toggleOption(20,202);
        expect(navigate.calls.mostRecent().args[1].queryParams).toEqual({q:'Órion',categoryId:'110',facets:'{"20":[202]}'});
    });

});
