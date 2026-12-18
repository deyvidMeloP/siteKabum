import { DOCUMENT } from '@angular/common';
import { Injectable, InjectionToken, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { CartItem } from '../cart-contracts';
import { validCartItems } from './cart-validation';
export const CART_STORAGE = new InjectionToken<Storage | null>('Cart storage', { providedIn: 'root', factory: () => { try { return inject(DOCUMENT).defaultView?.localStorage ?? null; } catch { return null; } } });
@Injectable({ providedIn: 'root' })
export class CatalogCartService {
    private readonly storage = inject(CART_STORAGE);
    readonly key = 'kabum.cart.v1';
    notice = '';
    private readonly state = new BehaviorSubject<CartItem[]>(this.load());
    readonly items$ = this.state.asObservable();
    get items(): readonly CartItem[] { return this.state.value; }
    get totalQuantity(): number { return this.items.reduce((sum, item) => sum + item.quantity, 0); }
    add(productId: number, quantity: number, stock: number): string {
        const previous = this.items.find(x => x.productId === productId);
        const total = (previous?.quantity ?? 0) + quantity;
        if (!Number.isInteger(quantity) || quantity < 1 || total > Math.min(99, stock)) return 'A quantidade total deste produto deve respeitar o estoque e o limite de 99 unidades.';
        if (!previous && this.items.length >= 20) return 'O carrinho aceita até 20 produtos distintos. Remova um item para continuar.';
        const next = previous ? this.items.map(x => x.productId === productId ? { productId, quantity: total } : x) : [...this.items, { productId, quantity }];
        if (!validCartItems(next)) return 'Produto ou quantidade inválidos.';
        this.commit(next); return '';
    }
    change(productId: number, value: string): string {
        if (!/^[0-9]{1,2}$/.test(value) || Number(value) < 1 || Number(value) > 99) return 'Informe uma quantidade inteira entre 1 e 99.';
        this.commit(this.items.map(x => x.productId === productId ? { ...x, quantity: Number(value) } : x)); return '';
    }
    remove(productId: number): void { this.commit(this.items.filter(x => x.productId !== productId)); }
    private load(): CartItem[] {
        try {
            if (!this.storage) { this.notice = 'O navegador não permitiu salvar o carrinho. Os itens ficam somente nesta sessão.'; return []; }
            const raw = this.storage.getItem(this.key); if (raw === null) return [];
            if (raw.length > 4096) throw new Error();
            const value: unknown = JSON.parse(raw);
            if (typeof value !== 'object' || value === null || Array.isArray(value) || !('version' in value) || value.version !== 1 || !('items' in value) || Object.keys(value).length !== 2 || !validCartItems(value.items)) throw new Error();
            return value.items;
        } catch { this.notice = 'Não foi possível recuperar o carrinho salvo. Adicione novamente os produtos desejados.'; return []; }
    }
    private commit(items: readonly CartItem[]): void {
        const next = items.map(x => Object.freeze({ ...x }));
        try { if (!this.storage) throw new Error(); this.storage.setItem(this.key, JSON.stringify({ version: 1, items: next })); this.notice = ''; }
        catch { this.notice = 'O navegador não permitiu salvar o carrinho. Os itens ficam somente nesta sessão.'; }
        this.state.next(next);
    }
}
