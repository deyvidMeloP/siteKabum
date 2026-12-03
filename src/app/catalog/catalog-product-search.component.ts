import { Component, DestroyRef, ElementRef, HostListener, Input, OnChanges, QueryList, ViewChildren, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subject, catchError, distinctUntilChanged, map, merge, of, startWith, switchMap, timer } from 'rxjs';
import { CatalogApiService } from './catalog-api.service';
import { ProductCard } from './catalog-contracts';
import { catalogQuery, defaultCatalogState } from './catalog-query';
import { normalizeSearchText } from './catalog-search-text';

type Suggestions = { status: 'idle' | 'loading' | 'ready' | 'error'; products: ProductCard[]; error: string };

@Component({
    selector: 'app-catalog-product-search', standalone: true, imports: [ReactiveFormsModule, RouterLink],
    templateUrl: './catalog-product-search.component.html', styleUrl: './catalog-product-search.component.css'
})
export class CatalogProductSearchComponent implements OnChanges {
    private readonly api = inject(CatalogApiService);
    private readonly router = inject(Router);
    private readonly host = inject(ElementRef<HTMLElement>);
    private readonly actions = new Subject<boolean>();
    @Input() appliedQuery = '';
    @ViewChildren('suggestion') private links!: QueryList<ElementRef<HTMLAnchorElement>>;
    readonly query = new FormControl('', { nonNullable: true });
    view: Suggestions = { status: 'idle', products: [], error: '' };
    open = false;
    active = -1;

    constructor() {
        merge(this.query.valueChanges.pipe(map(value => ({ value, search: true, delay: 300 })),
                distinctUntilChanged((a, b) => normalizeSearchText(a.value) === normalizeSearchText(b.value))),
            this.actions.pipe(map(search => ({ value: this.query.value, search, delay: 0 })))).pipe(
            switchMap(action => {
                this.active = -1;
                const q = normalizeSearchText(action.value);
                this.open = action.search && (q === undefined || [...q].length >= 2);
                if (q === undefined) return of<Suggestions>({ status: 'error', products: [], error: 'Use até 120 caracteres e oito termos, sem caracteres de controle.' });
                if (!this.open) return of<Suggestions>({ status: 'idle', products: [], error: '' });
                return timer(action.delay).pipe(switchMap(() => this.api.suggestions(q)),
                    map(products => ({ status: 'ready' as const, products, error: '' })),
                    catchError(() => of<Suggestions>({ status: 'error', products: [], error: 'Sugestões indisponíveis. Enter pesquisa no catálogo; seta para baixo tenta novamente.' })),
                    startWith<Suggestions>({ status: 'loading', products: [], error: '' }));
            }), takeUntilDestroyed(inject(DestroyRef))
        ).subscribe(view => this.view = view);
    }

    ngOnChanges(): void {
        this.query.setValue(this.appliedQuery, { emitEvent: false });
        this.close();
    }

    get invalidQuery(): boolean {
        return normalizeSearchText(this.query.value) === undefined;
    }

    get resultQuery() {
        const q = normalizeSearchText(this.query.value) || undefined;
        return catalogQuery({ ...defaultCatalogState(), q, sort: q ? 'relevance' : 'id' });
    }

    request(): void {
        this.actions.next(true);
    }

    close(): void {
        this.open = false;
        this.actions.next(false);
    }

    submit(event: Event): void {
        event.preventDefault();
        if (normalizeSearchText(this.query.value) === undefined) {
            this.request();
            return;
        }
        const queryParams = this.resultQuery;
        this.close();
        void this.router.navigate(['/catalog'], { queryParams });
    }

    key(event: KeyboardEvent): void {
        if (event.isComposing) return;
        if (event.key === 'Escape' || event.altKey && event.key === 'ArrowUp') {
            if (this.open) event.preventDefault();
            this.close();
        } else if (event.key === 'Tab') {
            this.close();
        } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            if (!this.open || this.view.status === 'error') this.request();
            else if (this.view.products.length) {
                const length = this.view.products.length;
                this.activate(this.active < 0 ? (event.key === 'ArrowDown' ? 0 : length - 1)
                    : (this.active + (event.key === 'ArrowDown' ? 1 : -1) + length) % length);
            }
        } else if ((event.key === 'Home' || event.key === 'End') && this.open && this.active >= 0) {
            event.preventDefault();
            this.activate(event.key === 'Home' ? 0 : this.view.products.length - 1);
        } else if (event.key === 'Enter') {
            event.preventDefault();
            const selected = this.open ? this.view.products[this.active] : undefined;
            if (selected) {
                const queryParams = this.resultQuery;
                this.close();
                void this.router.navigate(['/catalog/products', selected.id], { queryParams });
            } else this.submit(event);
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') this.active = -1;
    }

    private activate(index: number): void {
        this.active = index;
        this.links.get(index)?.nativeElement.scrollIntoView({ block: 'nearest' });
    }

    blur(event: FocusEvent): void {
        if (!(event.relatedTarget instanceof Node) || !this.host.nativeElement.contains(event.relatedTarget)) this.close();
    }

    @HostListener('document:pointerdown', ['$event'])
    outside(event: PointerEvent): void {
        if (!(event.target instanceof Node) || !this.host.nativeElement.contains(event.target)) this.close();
    }
}
