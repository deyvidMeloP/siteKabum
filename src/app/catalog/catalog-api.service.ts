import { CartItem, CartQuote } from './cart-contracts';
import { validCartItems, validCartQuote } from './cart/cart-validation';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, defer, map, shareReplay, throwError } from 'rxjs';
import { API_ORIGIN, createApiBaseUrl } from '../services/api-configuration';
import { CategoryNode, CategoryDetail, FilterState, ProductPage, ProductDetail, ProductCard, FacetResponse, Manufacturer, Showcase } from './catalog-contracts';
import { CATALOG_ENABLED } from './catalog-access';
import { catalogQuery } from './catalog-query';
import { normalizeSearchText } from './catalog-search-text';
import { validCategories, validCategory, validPage, validDetail, validProducts, validFacets, validManufacturers, validShowcase } from './catalog-validation';
export class CatalogProtocolError extends Error {
}
@Injectable({ providedIn: 'root' })
export class CatalogApiService {
    private readonly http = inject(HttpClient);
    private readonly enabled = inject(CATALOG_ENABLED);
    private readonly base = createApiBaseUrl(inject(API_ORIGIN));
    private readonly tree$ = defer(() => this.read('/categories', validCategories)).pipe(shareReplay({ bufferSize: 1, refCount: true }));
    categories(): Observable<CategoryNode[]> {
        return this.tree$;
    }
    showcase(key: string, categoryId: number | null = null, limit = 12): Observable<Showcase> {
        if (!/^[a-z][a-z0-9-]{0,63}$/.test(key) || !Number.isInteger(limit) || limit < 1 || limit > 24
            || categoryId !== null && (!Number.isInteger(categoryId) || categoryId < 1 || categoryId > 2147483647))
            return throwError(() => new Error('Vitrine ou limite inválido.'));
        let params = new HttpParams().set('limit', String(limit));
        if (categoryId !== null) params = params.set('categoryId', String(categoryId));
        return this.read('/showcases/' + key, (value): value is Showcase => validShowcase(value)
            && value.key === key && value.categoryId === categoryId && value.limit === limit
            && value.selection === (key === 'most-visited' ? 'visits_desc' : 'editorial'), params);
    }
    manufacturers(limit = 12): Observable<Manufacturer[]> {
        if (!Number.isInteger(limit) || limit < 1 || limit > 24)
            return throwError(() => new Error('Limite de fabricantes inválido.'));
        return this.read('/manufacturers', (value): value is Manufacturer[] => validManufacturers(value) && value.length <= limit,
            new HttpParams().set('limit', String(limit)));
    }
    category(id: number): Observable<CategoryDetail> {
        return this.read('/categories/' + id, validCategory);
    }
    product(id: number): Observable<ProductDetail> {
        return this.read('/products/' + id, validDetail);
    }
    related(id: number): Observable<ProductCard[]> {
        return this.read('/products/' + id + '/related', validProducts);
    }
    search(state: FilterState): Observable<ProductPage> {
        return this.read('/products', validPage, new HttpParams({ fromObject: { ...catalogQuery(state), includeFacets: 'true' } }));
    }
    suggestions(q: string, limit = 6): Observable<ProductCard[]> {
        const term = normalizeSearchText(q);
        if (!term || [...term].length < 2 || !Number.isInteger(limit) || limit < 1 || limit > 8)
            return throwError(() => new Error('Pesquisa ou limite de sugestões inválido.'));
        return this.read('/products/suggestions', (value): value is ProductCard[] => validProducts(value) && value.length <= limit,
            new HttpParams({ fromObject: { q: term, limit: String(limit) } }));
    }
    facets(id: number, state: FilterState): Observable<FacetResponse> {
        const params = catalogQuery({ ...state, categoryId: null });
        return this.read('/categories/' + id + '/facets', validFacets, new HttpParams({ fromObject: params }));
    }
    quoteCart(items: readonly CartItem[]): Observable<CartQuote> {
        const requested = items.map(x => ({ productId: x.productId, quantity: x.quantity }));
        if (!this.enabled || !validCartItems(requested)) return throwError(() => new Error('Carrinho indisponível ou inválido.'));
        return this.http.post<unknown>(this.base + '/catalog/cart/quote', { items: requested }).pipe(map(value => {
            if (!validCartQuote(value, requested)) throw new CatalogProtocolError('A API retornou dados de carrinho inválidos.');
            return value;
        }));
    }
    registerVisit(id: number): Observable<void> {
        return this.enabled ? this.http.post<void>(this.base + '/products/' + id + '/visits', null) : throwError(() => new Error('Catálogo experimental desativado.'));
    }
    private read<T>(path: string, valid: (value: unknown) => value is T, params = new HttpParams()): Observable<T> {
        if (!this.enabled)
            return throwError(() => new Error('Catálogo experimental desativado.'));
        return this.http.get<unknown>(this.base + '/catalog' + path, { params }).pipe(map(value => {
            if (!valid(value))
                throw new CatalogProtocolError('A API retornou dados de catálogo inválidos.');
            return value;
        }));
    }
}
export function catalogError(error: unknown): string {
    if (error instanceof CatalogProtocolError)
        return error.message;
    if (error instanceof HttpErrorResponse) {
        if (error.status === 404)
            return 'Categoria ou produto não encontrado no catálogo experimental.';
        if (error.status === 400)
            return 'Os filtros informados não estão disponíveis neste contexto. Limpe os filtros ou altere a URL.';
        return 'Não foi possível consultar a API experimental. Verifique o servidor local e tente novamente.';
    }
    return error instanceof Error ? error.message : 'Não foi possível carregar o catálogo.';
}
