import { CatalogCartService } from './cart/catalog-cart.service';
import { AsyncPipe } from '@angular/common';
import { Component, DestroyRef, ViewChild, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, Router, RouterLink } from '@angular/router';
import { Subject, catchError, map, of, shareReplay, startWith, switchMap } from 'rxjs';
import { CatalogApiService, catalogError } from './catalog-api.service';
import { CatalogCategoryMenuComponent } from './catalog-category-menu.component';
import { parseCatalogQuery } from './catalog-query';
import { CatalogProductSearchComponent } from './catalog-product-search.component';

@Component({
    selector: 'app-catalog-navbar',
    standalone: true,
    imports: [AsyncPipe, RouterLink, CatalogCategoryMenuComponent, CatalogProductSearchComponent],
    templateUrl: './catalog-navbar.component.html',
    styleUrl: './catalog-navbar.component.css'
})
export class CatalogNavbarComponent {
    readonly cart = inject(CatalogCartService);
    private readonly api = inject(CatalogApiService);
    private readonly router = inject(Router);
    private readonly refresh = new Subject<void>();
    @ViewChild(CatalogCategoryMenuComponent) menu?: CatalogCategoryMenuComponent;
    @ViewChild(CatalogProductSearchComponent) productSearch?: CatalogProductSearchComponent;
    menuOpen = false;
    readonly categories$ = this.refresh.pipe(
        startWith(undefined),
        switchMap(() => this.api.categories().pipe(
            map(nodes => ({ status: 'ready' as const, nodes, error: '' })),
            catchError(error => of({ status: 'error' as const, nodes: [], error: catalogError(error) })),
            startWith({ status: 'loading' as const, nodes: [], error: '' })
        )),
        takeUntilDestroyed(),
        shareReplay({ bufferSize: 1, refCount: true })
    );

    constructor() {
        this.router.events.pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe(event => {
            if (event instanceof NavigationStart) {
                this.menu?.close();
                this.productSearch?.close();
            }
        });
    }

    get selectedId(): number | null {
        return parseCatalogQuery(this.router.parseUrl(this.router.url).queryParamMap).state.categoryId;
    }

    get appliedQuery(): string {
        return parseCatalogQuery(this.router.parseUrl(this.router.url).queryParamMap).state.q ?? '';
    }

    open(trigger: HTMLElement): void {
        this.menu?.open(trigger);
    }

    retry(): void {
        this.refresh.next();
    }
}
