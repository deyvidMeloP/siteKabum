import { CategoryNode, CategoryDetail, ProductCard, ProductDetail, ProductPage, FacetResponse, Facet, FilterState, Price, Manufacturer, Showcase } from './catalog-contracts';
import { decimal, positiveId } from './catalog-query';
import { normalizeSearchText } from './catalog-search-text';
type ObjectValue = Record<string, unknown>;
const record = (v: unknown): v is ObjectValue => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown): v is string => typeof v === 'string';
const optionalText = (v: unknown) => v === null || text(v);
const count = (v: unknown) => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const id = (v: unknown) => typeof v === 'number' && Number.isInteger(v) && positiveId(String(v)) !== undefined;
const numberText = (v: unknown) => text(v) && /^-?(0|[1-9][0-9]*)(\.[0-9]+)?$/.test(v);
const queryPrice = (v: unknown) => v === undefined || text(v) && decimal(v, 2, true) !== undefined;
const nullableNumber = (v: unknown) => v === null || numberText(v);
const category = (v: unknown) => record(v) && id(v['id']) && text(v['name']) && v['name'].trim().length > 0 && text(v['slug']) && (v['parentId'] === null || id(v['parentId'])) && count(v['displayOrder']) && (v['imageUrl'] === undefined || optionalText(v['imageUrl']));
const manufacturer = (v: unknown) => v === null || record(v) && id(v['id']) && text(v['name']) && text(v['slug']) && optionalText(v['logoUrl']) && optionalText(v['secondaryLogoUrl']);
const price = (v: unknown, basis: Price['basis']) => record(v) && v['basis'] === basis && v['currency'] === 'BRL' && nullableNumber(v['amount']) && nullableNumber(v['discountPercent']) && (basis !== 'ADVERTISED_CASH' || v['amount'] === null || text(v['amount']) && /^(0|[1-9][0-9]*)(\.[0-9]{1,2})?$/.test(v['amount']));
const paymentAmount = (v: unknown) => record(v) && v['currency'] === 'BRL' && text(v['amount']) && /^(?:(0|[1-9][0-9]{0,11})\.[0-9]{2}|1000000000000\.00)$/.test(v['amount']);
const percentage = (v: unknown) => text(v) && /^(?:[0-9]|[1-9][0-9])(?:\.[0-9]{1,2})?$|^100(?:\.0{1,2})?$/.test(v);
export function validCommercial(v: unknown): boolean {
    if (!record(v) || v['demonstrative'] !== true || !['AVAILABLE', 'NO_PRICE', 'ZERO_PRICE', 'OUT_OF_STOCK', 'UNKNOWN_STOCK', 'DISABLED'].includes(String(v['status']))
        || !(v['referencePrice'] === null || paymentAmount(v['referencePrice'])) || !(v['discountPercent'] === null || percentage(v['discountPercent']))) return false;
    if (v['status'] !== 'AVAILABLE') return v['pix'] === null && v['card'] === null;
    if (v['pix'] === null && v['card'] === null) return false;
    if (v['pix'] !== null && !(record(v['pix']) && paymentAmount(v['pix']['total']) && percentage(v['pix']['discountPercent']))) return false;
    if (v['card'] === null) return true;
    const card = v['card'];
    return record(card) && paymentAmount(card['total']) && Array.isArray(card['plans']) && card['plans'].length >= 1 && card['plans'].length <= 12
        && card['plans'].every((plan: unknown, index: number) => record(plan) && plan['count'] === index + 1 && Array.isArray(plan['groups'])
            && plan['groups'].length >= 1 && plan['groups'].length <= 2
            && plan['groups'].every((group: unknown) => record(group) && count(group['quantity']) && Number(group['quantity']) >= 1 && Number(group['quantity']) <= 12 && paymentAmount(group['amount']))
            && plan['groups'].reduce((sum: number, group: ObjectValue) => sum + Number(group['quantity']), 0) === plan['count']);
}
const option = (v: unknown) => record(v) && id(v['id']) && text(v['label']) && count(v['count']) && typeof v['selected'] === 'boolean';
export function validCategories(value: unknown): value is CategoryNode[] {
    if (!Array.isArray(value))
        return false;
    const queue: {
        node: unknown;
        parentId: number | null;
    }[] = value.map(node => ({ node, parentId: null }));
    const ids = new Set<number>();
    while (queue.length) {
        const item = queue.pop()!;
        if (!category(item.node) || !record(item.node) || !Array.isArray(item.node['children']) || item.node['parentId'] !== item.parentId)
            return false;
        const nodeId = item.node['id'];
        if (typeof nodeId !== 'number' || ids.has(nodeId))
            return false;
        ids.add(nodeId);
        queue.push(...item.node['children'].map((node: unknown) => ({ node, parentId: nodeId })));
    }
    return true;
}
export const validCategory = (v: unknown): v is CategoryDetail => category(v) && record(v) && Array.isArray(v['breadcrumbs']) && v['breadcrumbs'].every(category) && Array.isArray(v['children']) && v['children'].every(category) && typeof v['includeDescendantsDefault'] === 'boolean';
export const validProduct = (v: unknown): v is ProductCard => record(v) && id(v['id']) && text(v['name']) && v['name'].trim().length > 0 && text(v['canonicalSlug']) && optionalText(v['imageUrl']) && price(v['basePrice'], 'BASE') && price(v['advertisedPrice'], 'ADVERTISED_CASH') && ['in-stock', 'out-of-stock', 'unknown'].includes(String(v['availability'])) && (v['stockQuantity'] === null || count(v['stockQuantity'])) && (v['stockQuantity'] === null ? v['availability'] === 'unknown' : v['stockQuantity'] === 0 ? v['availability'] === 'out-of-stock' : v['availability'] === 'in-stock') && validCommercial(v['commercial']) && count(v['visits']) && category(v['primaryCategory']) && manufacturer(v['manufacturer']);
export const validProducts = (v: unknown): v is ProductCard[] => Array.isArray(v) && v.every(validProduct) && new Set(v.map(p => p.id)).size === v.length;
export const validManufacturers = (v: unknown): v is Manufacturer[] => Array.isArray(v) && v.every(item => item !== null && manufacturer(item)) && new Set(v.map(item => item.id)).size === v.length;
export const validShowcase = (v: unknown): v is Showcase => record(v) && text(v['key']) && /^[a-z][a-z0-9-]{0,63}$/.test(v['key'])
    && text(v['title']) && v['title'].trim().length > 0 && ['editorial', 'visits_desc'].includes(String(v['selection']))
    && (v['categoryId'] === null || id(v['categoryId'])) && count(v['limit']) && Number(v['limit']) >= 1 && Number(v['limit']) <= 24
    && validProducts(v['products']) && v['products'].length <= Number(v['limit']);
export function validFacet(v: unknown): v is Facet {
    if (!record(v) || !text(v['name']))
        return false;
    if (v['source'] === 'manufacturer')
        return Array.isArray(v['options']) && v['options'].every(option);
    if (v['source'] !== 'attribute' || !id(v['attributeId']) || !text(v['code']))
        return false;
    if (v['type'] === 'enum')
        return Array.isArray(v['options']) && v['options'].every(option);
    return v['type'] === 'number' && optionalText(v['unit']) && ['minimum', 'maximum', 'selectedMinimum', 'selectedMaximum'].every(key => nullableNumber(v[key])) && count(v['count']);
}
export function validFilter(v: unknown): v is FilterState {
    return record(v) && (v['q'] === undefined || text(v['q']) && !!v['q'] && normalizeSearchText(v['q']) === v['q']) && (v['categoryId'] === null || id(v['categoryId'])) && typeof v['includeDescendants'] === 'boolean'
        && Array.isArray(v['manufacturerIds']) && v['manufacturerIds'].every(id) && record(v['enumSelections'])
        && Object.entries(v['enumSelections']).every(([key, values]) => positiveId(key) !== undefined && Array.isArray(values) && values.length > 0 && values.every(id))
        && record(v['numericRanges']) && Object.entries(v['numericRanges']).every(([key, range]) => positiveId(key) !== undefined && record(range) && Object.keys(range).length > 0 && Object.entries(range).every(([field, bound]) => ['min', 'max'].includes(field) && numberText(bound)))
        && ['minPrice', 'maxPrice'].every(key => queryPrice(v[key]))
        && (v['availability'] === undefined || ['in-stock', 'out-of-stock', 'unknown'].includes(String(v['availability'])))
        && ['id', 'price_asc', 'price_desc', 'visits_desc', ...(v['q'] ? ['relevance'] : [])].includes(String(v['sort'])) && count(v['page']) && count(v['size']) && Number(v['size']) >= 1 && Number(v['size']) <= 100;
}
export const validPage = (v: unknown): v is ProductPage => record(v) && validProducts(v['content']) && count(v['page']) && count(v['size']) && Number(v['size']) >= 1 && Number(v['size']) <= 100 && count(v['totalElements']) && count(v['totalPages']) && text(v['sort']) && v['priceBasis'] === 'ADVERTISED_CASH' && record(v['priceBounds']) && nullableNumber(v['priceBounds']['minimum']) && nullableNumber(v['priceBounds']['maximum']) && validFilter(v['appliedFilters']) && Array.isArray(v['facets']) && v['facets'].every(validFacet);
export const validFacets = (v: unknown): v is FacetResponse => record(v) && id(v['categoryId']) && count(v['totalElements']) && v['priceBasis'] === 'ADVERTISED_CASH' && v['countsMode'] === 'DISJUNCTIVE' && Array.isArray(v['facets']) && v['facets'].every(validFacet);
export const validDetail = (v: unknown): v is ProductDetail => record(v) && optionalText(v['description']) && (v['description'] === null || typeof v['description'] === 'string' && [...v['description']].length <= 20000) && validProduct(v['product']) && Array.isArray(v['images']) && v['images'].every(image => record(image) && (image['id'] === null || id(image['id'])) && text(image['url']) && count(image['order']) && ['PRIMARY', 'COLLECTION'].includes(String(image['source']))) && Array.isArray(v['categories']) && v['categories'].every(category) && Array.isArray(v['attributes']) && v['attributes'].every(attribute => {
    if (!record(attribute) || !id(attribute['attributeId']) || !text(attribute['code']) || !text(attribute['name']))
        return false;
    if (attribute['type'] === 'text')
        return text(attribute['value']);
    if (attribute['type'] === 'number')
        return numberText(attribute['value']) && optionalText(attribute['unit']);
    return attribute['type'] === 'enum' && Array.isArray(attribute['values']) && attribute['values'].every(value => record(value) && id(value['optionId']) && text(value['label']));
});
