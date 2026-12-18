import { AsyncPipe } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Subject, catchError, combineLatest, map, of, shareReplay, startWith, switchMap } from 'rxjs';
import { CatalogApiService, catalogError } from '../catalog-api.service';
import { CartLine, CartQuote } from '../cart-contracts';
import { CatalogMoneyPipe } from '../catalog-money.pipe';
import { CatalogCartService } from './catalog-cart.service';
type View = { status: 'loading' | 'ready' | 'error'; quote: CartQuote | null; error: string };
@Component({ selector: 'app-catalog-cart', standalone: true, imports: [AsyncPipe, RouterLink, CatalogMoneyPipe], templateUrl: './catalog-cart.component.html', styleUrl: './catalog-cart.component.css' })
export class CatalogCartComponent {
    readonly cart = inject(CatalogCartService);
    private readonly api = inject(CatalogApiService);
    private readonly refresh = new Subject<void>();
    error = '';
    selectedPlan = 1;
    readonly view$ = combineLatest([this.cart.items$, this.refresh.pipe(startWith(undefined))]).pipe(
        switchMap(([items]) => (items.length ? this.api.quoteCart(items) : of<CartQuote>({ status: 'EMPTY', items: [], totals: null, maxItems: 20, maxQuantity: 99 })).pipe(
            map(quote => { this.selectedPlan = quote.totals?.card?.plans.at(-1)?.count ?? 1; return { status: 'ready', quote, error: '' } as View; }),
            catchError(error => of<View>({ status: 'error', quote: null, error: catalogError(error) })),
            startWith<View>({ status: 'loading', quote: null, error: '' })
        )), takeUntilDestroyed(inject(DestroyRef)), shareReplay({ bufferSize: 1, refCount: true })
    );
    retry(): void { this.refresh.next(); }
    change(id: number, value: string): void { this.error = this.cart.change(id, value); }
    remove(id: number, heading: HTMLElement): void { this.cart.remove(id); this.error = ''; heading.focus(); }
    line(quote: CartQuote | null, id: number): CartLine | undefined { return quote?.items.find(x => x.productId === id); }
    message(line: CartLine): string {
        return { READY: '', UNAVAILABLE: 'Produto indisponível no catálogo. Remova este item.', NO_PRICE: 'Preço não informado.', ZERO_PRICE: 'Preço zero: condição indisponível.', OUT_OF_STOCK: 'Produto sem estoque.', UNKNOWN_STOCK: 'Estoque não informado.', DISABLED: 'Condições de pagamento indisponíveis.', QUANTITY_EXCEEDS_STOCK: 'Quantidade acima do estoque atual. Escolha uma quantidade menor.' }[line.status];
    }
}
