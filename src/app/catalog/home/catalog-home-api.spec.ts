import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CatalogApiService, CatalogProtocolError } from '../catalog-api.service';
import { EXPERIMENTAL_CATALOG } from '../catalog-access';
import { API_ORIGIN } from '../../services/api-configuration';
import { Showcase } from '../catalog-contracts';
import { examplePage } from '../catalog-test-fixtures';
import { validManufacturers, validShowcase } from '../catalog-validation';

const base = 'http://kabum.test.invalid/api/catalog';
const showcase = (key = 'destaque-ninja', categoryId: number | null = null, limit = 12): Showcase => ({
    key, title: 'Seleção', selection: key === 'most-visited' ? 'visits_desc' : 'editorial', categoryId, limit,
    products: examplePage.content.slice(0, 2)
});

describe('Contratos limitados da Home', () => {
    let api: CatalogApiService;
    let http: HttpTestingController;
    beforeEach(() => {
        TestBed.configureTestingModule({ imports: [HttpClientTestingModule], providers: [
            { provide: API_ORIGIN, useValue: 'http://kabum.test.invalid' },
            { provide: EXPERIMENTAL_CATALOG, useValue: true }
        ] });
        api = TestBed.inject(CatalogApiService);
        http = TestBed.inject(HttpTestingController);
    });
    afterEach(() => http.verify());

    it('consulta coleção com limite, sem facetas ou paginação de catálogo', () => {
        api.showcase('destaque-ninja').subscribe(value => expect(value.products).toEqual(showcase().products));
        const request = http.expectOne(base + '/showcases/destaque-ninja?limit=12');
        expect(request.request.params.keys()).toEqual(['limit']);
        request.flush(showcase());
        http.expectNone(base + '/products');
    });
    it('vincula categoria pelo ID, sem nome ou nível legado', () => {
        api.showcase('destaque-ninja', 110, 6).subscribe();
        const request = http.expectOne(base + '/showcases/destaque-ninja?limit=6&categoryId=110');
        request.flush(showcase('destaque-ninja', 110, 6));
    });
    it('mantém semântica de visitas separada da editorial', () => {
        api.showcase('most-visited').subscribe(value => expect(value.selection).toBe('visits_desc'));
        http.expectOne(base + '/showcases/most-visited?limit=12').flush(showcase('most-visited'));
    });
    for (const limit of [0, -1, 25, 1.5, NaN]) {
        it('recusa limite antes do HTTP: ' + limit, () => {
            api.showcase('destaque-ninja', null, limit).subscribe({ error: error => expect(error).toBeTruthy() });
            http.expectNone(() => true);
        });
    }
    for (const key of ['nome/extra', '', "'OR'", 'Nome', 'a'.repeat(65)]) {
        it('recusa chave de coleção inválida: ' + key, () => {
            api.showcase(key).subscribe({ error: error => expect(error).toBeTruthy() });
            http.expectNone(() => true);
        });
    }
    for (const categoryId of [0, -1, 1.2, 2147483648]) {
        it('recusa categoria inválida: ' + categoryId, () => {
            api.showcase('destaque-ninja', categoryId).subscribe({ error: error => expect(error).toBeTruthy() });
            http.expectNone(() => true);
        });
    }
    for (const mutation of [
        { key: 'outra' }, { categoryId: 110 }, { limit: 24 }, { selection: 'visits_desc' },
        { products: [...examplePage.content, ...examplePage.content] }, { products: [{ id: 1 }] }
    ]) {
        it('recusa resposta incoerente de vitrine: ' + Object.keys(mutation)[0], () => {
            let rejected = false;
            api.showcase('destaque-ninja').subscribe({ error: error => rejected = error instanceof CatalogProtocolError });
            http.expectOne(base + '/showcases/destaque-ninja?limit=12').flush({ ...showcase(), ...mutation });
            expect(rejected).toBeTrue();
        });
    }
    it('aceita lista editorial vazia e preço nulo sem fabricar oferta', () => {
        expect(validShowcase({ ...showcase(), products: [] })).toBeTrue();
        const product = structuredClone(examplePage.content[0]);
        product.advertisedPrice.amount = null;
        expect(validShowcase({ ...showcase(), products: [product] })).toBeTrue();
    });
    it('consulta fabricantes relacionais sem adquirir produtos', () => {
        const maker = examplePage.content.find(product => product.manufacturer)?.manufacturer;
        expect(maker).toBeTruthy();
        api.manufacturers(4).subscribe(value => expect(value.length).toBe(1));
        http.expectOne(base + '/manufacturers?limit=4').flush([maker]);
        http.expectNone(base + '/products');
    });
    it('recusa fabricante nulo, duplicado e resposta acima do limite', () => {
        const maker = examplePage.content.find(product => product.manufacturer)?.manufacturer;
        expect(validManufacturers([null])).toBeFalse();
        expect(validManufacturers([maker, maker])).toBeFalse();
        api.manufacturers(1).subscribe({ error: error => expect(error).toBeInstanceOf(CatalogProtocolError) });
        http.expectOne(base + '/manufacturers?limit=1').flush([maker, { ...maker, id: 999 }]);
    });
    it('cancela o transporte quando o consumidor deixa a página', () => {
        const subscription = api.showcase('destaque-ninja').subscribe();
        const request = http.expectOne(base + '/showcases/destaque-ninja?limit=12');
        subscription.unsubscribe();
        expect(request.cancelled).toBeTrue();
    });
    it('não cria cache de resultados entre recriações da Home', () => {
        api.showcase('destaque-ninja').subscribe();
        http.expectOne(base + '/showcases/destaque-ninja?limit=12').flush(showcase());
        api.showcase('destaque-ninja').subscribe();
        http.expectOne(base + '/showcases/destaque-ninja?limit=12').flush(showcase());
    });
    it('não consulta Home experimental quando a flag está desativada', () => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({ imports: [HttpClientTestingModule], providers: [{ provide: EXPERIMENTAL_CATALOG, useValue: false }] });
        http = TestBed.inject(HttpTestingController);
        TestBed.inject(CatalogApiService).showcase('destaque-ninja').subscribe({ error: error => expect(error).toBeTruthy() });
        TestBed.inject(CatalogApiService).manufacturers().subscribe({ error: error => expect(error).toBeTruthy() });
        http.expectNone(() => true);
    });
});
