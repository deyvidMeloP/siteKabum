import { AsyncPipe } from '@angular/common';
import { Component, DestroyRef, ViewChild, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NavigationStart, Router, RouterLink } from '@angular/router';
import { Subject, catchError, map, of, shareReplay, startWith, switchMap } from 'rxjs';
import { CatalogApiService, catalogError } from './catalog-api.service';
import { CatalogCategoryMenuComponent } from './catalog-category-menu.component';
import { parseCatalogQuery } from './catalog-query';

@Component({
    selector: 'app-catalog-navbar',
    standalone: true,
    imports: [AsyncPipe, RouterLink, ReactiveFormsModule, CatalogCategoryMenuComponent],
    templateUrl: './catalog-navbar.component.html',
    styleUrl: './catalog-navbar.component.css'
})
export class CatalogNavbarComponent {
    private readonly api = inject(CatalogApiService);
    private readonly router = inject(Router);
    private readonly refresh = new Subject<void>();
    @ViewChild(CatalogCategoryMenuComponent) menu?: CatalogCategoryMenuComponent;
    readonly query = new FormControl('', { nonNullable: true });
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
            if (event instanceof NavigationStart) this.menu?.close();
        });
    }

    get selectedId(): number | null {
        return parseCatalogQuery(this.router.parseUrl(this.router.url).queryParamMap).state.categoryId;
    }

    open(trigger: HTMLElement, search = false): void {
        this.menu?.open(trigger, search ? this.query.value : '');
    }

    search(event: Event, trigger: HTMLElement): void {
        event.preventDefault();
        this.open(trigger, true);
    }

    retry(): void {
        this.refresh.next();
    }
}
