import { CartItem, CartQuote } from '../cart-contracts';
import { validProduct } from '../catalog-validation';
const object = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const integer = (v: unknown, max: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= max;
export function validCartItems(v: unknown): v is CartItem[] {
    return Array.isArray(v) && v.length <= 20 && v.every(x => object(x) && Object.keys(x).length === 2 && integer(x['productId'], 2147483647) && integer(x['quantity'], 99))
        && new Set(v.map(x => x.productId)).size === v.length;
}
const amount = (v: unknown) => object(v) && v['currency'] === 'BRL' && typeof v['amount'] === 'string' && /^(0|[1-9][0-9]{0,15})\.[0-9]{2}$/.test(v['amount']);
const optionalAmount = (v: unknown) => v === null || amount(v);
const card = (v: unknown) => v === null || object(v) && amount(v['total']) && Array.isArray(v['plans']) && v['plans'].length >= 1 && v['plans'].length <= 12
    && v['plans'].every((p: unknown, i: number) => object(p) && p['count'] === i + 1 && Array.isArray(p['groups']) && p['groups'].length >= 1 && p['groups'].length <= 2
        && p['groups'].every((g: unknown) => object(g) && integer(g['quantity'], 12) && amount(g['amount']))
        && p['groups'].reduce((sum: number, g: Record<string, unknown>) => sum + Number(g['quantity']), 0) === p['count']);
export function validCartQuote(v: unknown, requested: readonly CartItem[]): v is CartQuote {
    if (!object(v) || v['maxItems'] !== 20 || v['maxQuantity'] !== 99 || !Array.isArray(v['items']) || v['items'].length !== requested.length) return false;
    const lines = v['items'];
    if (!lines.every((x: unknown, i: number) => {
        if (!object(x) || x['productId'] !== requested[i].productId || x['quantity'] !== requested[i].quantity) return false;
        if (x['status'] === 'UNAVAILABLE') return x['product'] === null && x['maxQuantity'] === null && x['advertisedTotal'] === null && x['pixTotal'] === null && x['cardTotal'] === null;
        if (!validProduct(x['product']) || x['product'].id !== x['productId'] || typeof x['maxQuantity'] !== 'number' || !Number.isInteger(x['maxQuantity']) || x['maxQuantity'] < 0 || x['maxQuantity'] > 99) return false;
        if (x['status'] === 'READY') return x['product'].commercial.status === 'AVAILABLE' && requested[i].quantity <= x['maxQuantity'] && amount(x['advertisedTotal']) && optionalAmount(x['pixTotal']) && optionalAmount(x['cardTotal'])
            && (x['pixTotal'] !== null || x['cardTotal'] !== null);
        return ['NO_PRICE', 'ZERO_PRICE', 'OUT_OF_STOCK', 'UNKNOWN_STOCK', 'DISABLED', 'QUANTITY_EXCEEDS_STOCK'].includes(String(x['status']))
            && x['advertisedTotal'] === null && x['pixTotal'] === null && x['cardTotal'] === null;
    })) return false;
    if (!lines.length) return v['status'] === 'EMPTY' && v['totals'] === null;
    if (lines.some(x => x.status !== 'READY')) return v['status'] === 'BLOCKED' && v['totals'] === null;
    return v['status'] === 'COMPLETE' && object(v['totals']) && amount(v['totals']['advertised']) && optionalAmount(v['totals']['pix']) && card(v['totals']['card']);
}
