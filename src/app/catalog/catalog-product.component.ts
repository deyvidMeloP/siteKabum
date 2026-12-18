import { CatalogCartService } from './cart/catalog-cart.service';
import { ProductCard } from './catalog-contracts';
import { CommonModule } from '@angular/common';
import { AfterRenderRef, Component, DestroyRef, ElementRef, Injector, ViewChild, afterNextRender, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router, RouterLink } from '@angular/router';
import { Subject, catchError, combineLatest, distinctUntilChanged, map, of, shareReplay, startWith, switchMap, take, tap } from 'rxjs';
import { CatalogApiService, CatalogProtocolError, catalogError } from './catalog-api.service';
import { CatalogCardComponent } from './catalog-card.component';
import { CatalogGalleryComponent } from './product/catalog-gallery.component';
import { CatalogProductOfferComponent } from './product/catalog-product-offer.component';
import { CatalogProductInformationComponent } from './product/catalog-product-information.component';
import { CatalogCarouselComponent } from './shared/catalog-carousel.component';
import { categoryPath } from './catalog-category-path';
import { loadCatalog } from './home/catalog-load';
import { HttpErrorResponse } from '@angular/common/http';
import { ProductDetail } from './catalog-contracts';
import { catalogQuery, parseCatalogQuery, positiveId } from './catalog-query';
type ProductView = {
    status: 'loading' | 'ready' | 'error';
    detail: ProductDetail | null;
    error: string;
    failure?: 'invalid' | 'missing' | 'protocol' | 'http';
};
@Component({
    selector: 'app-catalog-product',
    standalone: true,
    imports: [CommonModule, RouterLink, CatalogCardComponent, CatalogGalleryComponent,
        CatalogProductOfferComponent, CatalogProductInformationComponent, CatalogCarouselComponent],
    templateUrl: './catalog-product.component.html',
    styleUrl: './catalog-product.component.css'
})
export class CatalogProductComponent {
    private readonly cart = inject(CatalogCartService);
    cartError = '';
    addToCart(product: ProductCard, quantity: number): void {
        this.cartError = this.cart.add(product.id, quantity, product.stockQuantity ?? 0);
        if (!this.cartError) void this.router.navigate(['/cart']);
    }
    private readonly api = inject(CatalogApiService);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly injector = inject(Injector);
    private readonly destroyRef = inject(DestroyRef);
    private readonly retry$ = new Subject<void>();
    private readonly relatedRetry$ = new Subject<void>();
    private render?: AfterRenderRef;
    private opening?: {
        id: number;
        attempted: boolean;
        ready: boolean;
    };
    private destroyed = false;
    @ViewChild('detailRoot')
    private detailRoot?: ElementRef<HTMLElement>;
    logoFailed = false;
    readonly categoryPath = categoryPath;
    readonly tree$ = this.api.categories().pipe(source => loadCatalog(source), takeUntilDestroyed(this.destroyRef));
    focusSection(element: HTMLElement): void {
        element.scrollIntoView({ block: 'start' });
        element.focus({ preventScroll: true });
    }
    readonly backQuery$ = this.route.queryParamMap.pipe(map(params => catalogQuery(parseCatalogQuery(params).state)));
    private readonly id$ = this.route.paramMap.pipe(map(params => positiveId(params.get('id'))), distinctUntilChanged(), tap(id => {
        this.render?.destroy();
        this.render = undefined;
        this.opening = id === undefined ? undefined : {
            id, attempted: false, ready: false
        };
        this.logoFailed = false;
    }));
    readonly product$ = combineLatest([this.id$, this.retry$.pipe(startWith(undefined))]).pipe(switchMap(([id]) => {
        if (id === undefined)
            return of<ProductView>({
                status: 'error', detail: null, error: 'Identificador de produto inválido.', failure: 'invalid'
            });
        const loading: ProductView = {
            status: 'loading', detail: null, error: ''
        };
        if (this.opening)
            this.opening.ready = false;
        return this.api.product(id).pipe(map(detail => {
            if (detail.product.id !== id)
                throw new CatalogProtocolError('A API retornou outro produto.');
            return {
                status: 'ready' as const, detail, error: ''
            };
        }), catchError(error => of({
            status: 'error' as const,
            detail: null,
            error: catalogError(error),
            failure: error instanceof CatalogProtocolError ? 'protocol' as const
                : error instanceof HttpErrorResponse && error.status === 404 ? 'missing' as const : 'http' as const
        })), startWith(loading));
    }), tap(view => {
        if (view.status === 'ready' && this.opening) {
            this.opening.ready = true;
            this.scheduleVisit();
        }
    }), takeUntilDestroyed(this.destroyRef), shareReplay({ bufferSize: 1, refCount: true }));
    readonly related$ = combineLatest([
        this.product$,
        this.relatedRetry$.pipe(startWith(undefined))
    ]).pipe(switchMap(([view]) => {
        const id = view.detail?.product.id;
        if (id === undefined)
            return of({ products: [], error: '', status: 'idle' as const, id: null });
        return this.api.related(id).pipe(map(products => ({ products, error: '', status: 'ready' as const, id })), catchError(error => of({ products: [], error: catalogError(error), status: 'error' as const, id })), startWith({ products: [], error: '', status: 'loading' as const, id }));
    }), takeUntilDestroyed(this.destroyRef), shareReplay({ bufferSize: 1, refCount: true }));
    readonly view$ = combineLatest([this.product$, this.related$, this.backQuery$]).pipe(map(([product, related, query]) => ({ product, related, query })));
    constructor() {
        this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(event => {
            if (event instanceof NavigationStart) {
                this.render?.destroy();
                this.render = undefined;
            }
            else if (event instanceof NavigationEnd || event instanceof NavigationCancel || event instanceof NavigationError)
                this.scheduleVisit();
        });
        this.destroyRef.onDestroy(() => {
            this.destroyed = true;
            this.render?.destroy();
            this.render = undefined;
            this.opening = undefined;
        });
    }
    retry(): void {
        this.retry$.next();
    }
    retryRelated(): void {
        this.relatedRetry$.next();
    }
    private scheduleVisit(): void {
        this.render?.destroy();
        const opening = this.opening;
        if (this.destroyed || !opening?.ready || opening.attempted)
            return;
        this.render = afterNextRender(() => {
            this.render = undefined;
            if (this.destroyed || this.opening !== opening || !opening.ready || opening.attempted || this.router.getCurrentNavigation() || !this.detailRoot?.nativeElement.isConnected)
                return;
            opening.attempted = true;
            this.api.registerVisit(opening.id).pipe(take(1)).subscribe({ error: () => {
                } });
        }, { injector: this.injector });
    }
}
