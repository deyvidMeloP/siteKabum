import { ParamMap } from '@angular/router';
import { FilterState } from './catalog-contracts';
import { normalizeSearchText } from './catalog-search-text';
export type CatalogQueryParams = Record<string, string | string[]>;
export const defaultCatalogState = (): FilterState => ({
    categoryId: null, includeDescendants: true, manufacturerIds: [], enumSelections: {}, numericRanges: {}, sort: 'id', page: 0, size: 24
});
const parameters = new Set(['q', 'categoryId', 'includeDescendants', 'manufacturerId', 'facets', 'ranges', 'minPrice', 'maxPrice', 'availability', 'sort', 'page', 'size']);
export function positiveId(value: string | null): number | undefined {
    return value !== null && /^[1-9][0-9]{0,9}$/.test(value) && Number(value) <= 2147483647 ? Number(value) : undefined;
}
export function decimal(value: string, scale: number, nonnegative = false): string | undefined {
    if (value.length > 30 || !/^-?(0|[1-9][0-9]*)(\.[0-9]+)?$/.test(value))
        return undefined;
    const [integer, fraction = ''] = value.replace(/^-/, '').split('.');
    if (integer.length > 12 || fraction.length > scale || nonnegative && value.startsWith('-') && /[1-9]/.test(value))
        return undefined;
    const normalizedFraction = fraction.replace(/0+$/, '');
    const sign = value.startsWith('-') && /[1-9]/.test(integer + fraction) ? '-' : '';
    return sign + integer + (normalizedFraction ? '.' + normalizedFraction : '');
}
export function compareDecimals(left: string, right: string): number {
    const scaled = (value: string) => {
        const [whole, fraction = ''] = value.replace(/^-/, '').split('.');
        return BigInt(whole + fraction.padEnd(6, '0')) * (value.startsWith('-') ? -1n : 1n);
    };
    const a = scaled(left), b = scaled(right);
    return a < b ? -1 : a > b ? 1 : 0;
}
function object(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
export function parseCatalogQuery(map: ParamMap): {
    state: FilterState;
    issues: string[];
} {
    const state = defaultCatalogState(), issues: string[] = [];
    const invalid = (name: string) => {
        issues.push(name);
    };
    if (map.keys.flatMap(key => map.getAll(key)).reduce((sum, value) => sum + value.length, 0) > 16384)
        return { state, issues: ['length'] };
    const scalar = (key: string): string | null => {
        if (map.getAll(key).length > 1) {
            invalid(key);
            return null;
        }
        return map.get(key);
    };
    for (const key of map.keys)
        if (!parameters.has(key))
            invalid(key);
    state.categoryId = positiveId(scalar('categoryId')) ?? null;
    if (map.has('categoryId') && state.categoryId === null)
        invalid('categoryId');
    const rawQuery = scalar('q');
    if (rawQuery !== null) {
        const q = normalizeSearchText(rawQuery);
        if (q === undefined) invalid('q');
        else if (q) state.q = q;
    }
    state.sort = state.q ? 'relevance' : 'id';
    const descendants = scalar('includeDescendants');
    if (descendants !== null && !['true', 'false'].includes(descendants))
        invalid('includeDescendants');
    state.includeDescendants = descendants !== 'false';
    const manufacturers = map.getAll('manufacturerId').map(positiveId);
    if (manufacturers.some(id => id === undefined) || manufacturers.length > 100)
        invalid('manufacturerId');
    state.manufacturerIds = [...new Set(manufacturers.filter((id): id is number => id !== undefined))].sort((a, b) => a - b).slice(0, 100);
    const readObject = (key: string): Record<string, unknown> => {
        const value = scalar(key);
        if (value === null)
            return {};
        try {
            if (value.length > 16000)
                throw new Error();
            const data: unknown = JSON.parse(value);
            if (!object(data) || Object.keys(data).length > 50 || duplicateKeys(value))
                throw new Error();
            return data;
        }
        catch {
            invalid(key);
            return {};
        }
    };
    const selections: Record<string, number[]> = {};
    for (const [key, value] of Object.entries(readObject('facets'))) {
        if (!positiveId(key) || !Array.isArray(value) || !value.length || value.length > 100 || value.some(id => typeof id !== 'number' || !Number.isInteger(id) || !positiveId(String(id)))) {
            invalid('facets');
            continue;
        }
        selections[key] = [...new Set(value as number[])].sort((a, b) => a - b);
    }
    state.enumSelections = selections;
    const ranges: Record<string, {
        min?: string;
        max?: string;
    }> = {};
    for (const [key, value] of Object.entries(readObject('ranges'))) {
        if (!positiveId(key) || selections[key] || !object(value) || !Object.keys(value).length || Object.keys(value).some(k => !['min', 'max'].includes(k))) {
            invalid('ranges');
            continue;
        }
        const min = typeof value['min'] === 'string' ? decimal(value['min'], 6) : undefined;
        const max = typeof value['max'] === 'string' ? decimal(value['max'], 6) : undefined;
        if ('min' in value && min === undefined || 'max' in value && max === undefined || min !== undefined && max !== undefined && compareDecimals(min, max) > 0) {
            invalid('ranges');
            continue;
        }
        ranges[key] = { ...(min !== undefined ? { min } : {}), ...(max !== undefined ? { max } : {}) };
    }
    state.numericRanges = ranges;
    if (Object.keys(selections).length + Object.keys(ranges).length > 50) {
        state.enumSelections = {};
        state.numericRanges = {};
        invalid('facets/ranges');
    }
    for (const key of ['minPrice', 'maxPrice'] as const) {
        const value = scalar(key);
        if (value !== null) {
            const parsed = decimal(value, 2, true);
            if (parsed === undefined)
                invalid(key);
            else
                state[key] = parsed;
        }
    }
    if (state.minPrice !== undefined && state.maxPrice !== undefined && compareDecimals(state.minPrice, state.maxPrice) > 0) {
        delete state.minPrice;
        delete state.maxPrice;
        invalid('price');
    }
    const availability = scalar('availability');
    if (availability === 'in-stock' || availability === 'out-of-stock' || availability === 'unknown')
        state.availability = availability;
    else if (availability !== null)
        invalid('availability');
    const sort = scalar('sort');
    if (sort === 'id' || sort === 'price_asc' || sort === 'price_desc' || sort === 'visits_desc' || sort === 'relevance' && !!state.q)
        state.sort = sort;
    else if (sort !== null)
        invalid('sort');
    for (const [key, fallback, maximum] of [['page', 0, 2147483647], ['size', 24, 100]] as const) {
        const value = scalar(key);
        if (value === null)
            continue;
        const number = /^(0|[1-9][0-9]{0,9})$/.test(value) ? Number(value) : -1;
        if (number < (key === 'size' ? 1 : 0) || number > maximum) {
            state[key] = fallback;
            invalid(key);
        }
        else
            state[key] = number;
    }
    return { state, issues: [...new Set(issues)] };
}
export function catalogQuery(state: FilterState): CatalogQueryParams {
    const params: CatalogQueryParams = {};
    if (state.q) params['q'] = state.q;
    if (state.categoryId !== null)
        params['categoryId'] = String(state.categoryId);
    if (!state.includeDescendants)
        params['includeDescendants'] = 'false';
    if (state.manufacturerIds.length)
        params['manufacturerId'] = [...state.manufacturerIds].sort((a, b) => a - b).map(String);
    if (Object.keys(state.enumSelections).length)
        params['facets'] = JSON.stringify(Object.fromEntries(Object.entries(state.enumSelections).sort(([a], [b]) => Number(a) - Number(b)).map(([id, values]) => [id, [...values].sort((a, b) => a - b)])));
    if (Object.keys(state.numericRanges).length)
        params['ranges'] = JSON.stringify(Object.fromEntries(Object.entries(state.numericRanges).sort(([a], [b]) => Number(a) - Number(b)).map(([id, range]) => [id, { ...(range.min !== undefined ? { min: range.min } : {}), ...(range.max !== undefined ? { max: range.max } : {}) }])));
    if (state.minPrice !== undefined)
        params['minPrice'] = state.minPrice;
    if (state.maxPrice !== undefined)
        params['maxPrice'] = state.maxPrice;
    if (state.availability)
        params['availability'] = state.availability;
    if (state.sort !== (state.q ? 'relevance' : 'id'))
        params['sort'] = state.sort;
    if (state.page)
        params['page'] = String(state.page);
    if (state.size !== 24)
        params['size'] = String(state.size);
    return Object.fromEntries(Object.entries(params).sort(([a], [b]) => a.localeCompare(b)));
}
export function queryIsCanonical(map: ParamMap, params: CatalogQueryParams): boolean {
    const keys = Object.keys(params);
    return JSON.stringify(map.keys) === JSON.stringify(keys) && keys.every(key => JSON.stringify(map.getAll(key)) === JSON.stringify(Array.isArray(params[key]) ? params[key] : [params[key]]));
}
function duplicateKeys(value: string): boolean {
    const objects: Set<string>[] = [];
    for (let index = 0; index < value.length; index++) {
        const char = value[index];
        if (char === '{')
            objects.push(new Set());
        else if (char === '}')
            objects.pop();
        else if (char === '"') {
            const start = index++;
            while (index < value.length && value[index] !== '"') {
                if (value[index] === '\\')
                    index++;
                index++;
            }
            let next = index + 1;
            while (/\s/.test(value[next] ?? '') && next < value.length)
                next++;
            if (value[next] === ':' && objects.length) {
                const key: string = JSON.parse(value.slice(start, index + 1)), current = objects[objects.length - 1];
                if (current.has(key))
                    return true;
                current.add(key);
            }
        }
    }
    return false;
}
