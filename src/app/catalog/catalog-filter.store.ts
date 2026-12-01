import { DestroyRef, Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, catchError, combineLatest, distinctUntilChanged, map, of, shareReplay, startWith, switchMap, tap } from 'rxjs';
import { CatalogApiService, catalogError } from './catalog-api.service';
import { CategoryNode, FilterState, ProductPage } from './catalog-contracts';
import { catalogQuery, defaultCatalogState, parseCatalogQuery, queryIsCanonical } from './catalog-query';
export type SearchView = {
    status: 'loading' | 'ready' | 'error';
    state: FilterState;
    page: ProductPage | null;
    error: string;
    notice: string;
};
export type CategoryView = {
    status: 'loading' | 'ready' | 'error';
    nodes: CategoryNode[];
    error: string;
};
@Injectable()
export class CatalogFilterStore {
    private readonly api = inject(CatalogApiService);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly destroyRef = inject(DestroyRef);
    private readonly refresh$ = new Subject<void>();
    private readonly selection$ = this.route.queryParamMap.pipe(map(params => {
        const selection = parseCatalogQuery(params), canonical = catalogQuery(selection.state);
        if (!queryIsCanonical(params, canonical))
            void this.router.navigate([], {
                relativeTo: this.route, queryParams: canonical, replaceUrl: true, preserveFragment: true
            });
        return selection;
    }), distinctUntilChanged((a, b) => JSON.stringify(catalogQuery(a.state)) === JSON.stringify(catalogQuery(b.state))));
    readonly search$ = combineLatest([this.selection$, this.refresh$.pipe(startWith(undefined))]).pipe(switchMap(([selection]) => {
        const view: SearchView = {
            status: 'loading', state: selection.state, page: null, error: '', notice: selection.issues.length ? 'Parâmetros inválidos ou redundantes foram normalizados na URL.' : ''
        };
        return this.api.search(selection.state).pipe(map(page => ({
            ...view, status: 'ready' as const, page
        })), catchError(error => of({
            ...view, status: 'error' as const, error: catalogError(error)
        })), startWith(view));
    }), takeUntilDestroyed(this.destroyRef), shareReplay({ bufferSize: 1, refCount: true }));
    readonly categories$ = this.refresh$.pipe(startWith(undefined), switchMap(() => this.api.categories().pipe(map(nodes => ({
        status: 'ready' as const, nodes, error: ''
    })), catchError(error => of({
        status: 'error' as const, nodes: [] as CategoryNode[], error: catalogError(error)
    })), startWith({
        status: 'loading' as const, nodes: [] as CategoryNode[], error: ''
    }))), takeUntilDestroyed(this.destroyRef));
    readonly view$ = combineLatest([this.search$, this.categories$]).pipe(map(([search, categories]) => ({
        search, categories, breadcrumbs: categoryPath(categories.nodes, search.state.categoryId)
    })));
    retry(): void {
        this.refresh$.next();
    }
    update(change: (state: FilterState) => FilterState): void {
        const current = parseCatalogQuery(this.route.snapshot.queryParamMap).state;
        void this.router.navigate([], { relativeTo: this.route, queryParams: catalogQuery(change(current)) });
    }
    toggleManufacturer(id: number): void {
        this.update(s => ({
            ...s, page: 0, manufacturerIds: toggle(s.manufacturerIds, id)
        }));
    }
    toggleOption(attributeId: number, optionId: number): void {
        this.update(s => {
            const selections = { ...s.enumSelections }, values = toggle(selections[attributeId] ?? [], optionId);
            if (values.length)
                selections[attributeId] = values;
            else
                delete selections[attributeId];
            return {
                ...s, page: 0, enumSelections: selections
            };
        });
    }
    clearAttribute(id: number): void {
        this.update(s => {
            const enums = { ...s.enumSelections }, ranges = { ...s.numericRanges };
            delete enums[id];
            delete ranges[id];
            return {
                ...s, page: 0, enumSelections: enums, numericRanges: ranges
            };
        });
    }
    clearManufacturers(): void {
        this.update(s => ({
            ...s, page: 0, manufacturerIds: []
        }));
    }
    range(id: number, range: {
        min?: string;
        max?: string;
    } | undefined): void {
        this.update(s => {
            const ranges = { ...s.numericRanges };
            if (range)
                ranges[id] = range;
            else
                delete ranges[id];
            return {
                ...s, page: 0, numericRanges: ranges
            };
        });
    }
    price(range: {
        min?: string;
        max?: string;
    } | undefined): void {
        this.update(s => ({
            ...s, page: 0, minPrice: range?.min, maxPrice: range?.max
        }));
    }
    clear(): void {
        this.update(s => ({
            ...defaultCatalogState(), categoryId: s.categoryId, sort: s.sort, size: s.size
        }));
    }
}
function toggle(values: readonly number[], id: number): number[] {
    return values.includes(id) ? values.filter(value => value !== id) : [...values, id].sort((a, b) => a - b);
}
export function categoryPath(nodes: readonly CategoryNode[], id: number | null): CategoryNode[] {
    const stack = nodes.map(node => ({ node, path: [node] }));
    while (stack.length) {
        const item = stack.pop()!;
        if (item.node.id === id)
            return item.path;
        stack.push(...item.node.children.map(node => ({ node, path: [...item.path, node] })));
    }
    return [];
}
