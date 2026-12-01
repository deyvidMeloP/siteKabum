import { convertToParamMap } from '@angular/router';
import { catalogQuery, compareDecimals, decimal, defaultCatalogState, parseCatalogQuery, positiveId, queryIsCanonical } from './catalog-query';
import { CatalogMoneyPipe } from './catalog-money.pipe';
describe('Estado canônico do catálogo', () => {
    const parse = (params: Record<string, string | string[]>) => parseCatalogQuery(convertToParamMap(params));
    it('usa padrões sem parâmetros redundantes', () => {
        const s = parse({});
        expect(s.state).toEqual(defaultCatalogState());
        expect(catalogQuery(s.state)).toEqual({});
    });
    it('preserva todos os critérios sem memória auxiliar', () => {
        const input = {
            categoryId: '110', manufacturerId: ['18', '5', '5'], facets: '{"20":[202,201,201],"10":[102]}', ranges: '{"30":{"min":"8.000","max":"12.5"}}', minPrice: '134.96', maxPrice: '400.00', availability: 'in-stock', sort: 'price_asc', page: '3', size: '2', includeDescendants: 'false'
        };
        const a = parse(input), query = catalogQuery(a.state), b = parse(query);
        expect(a.state).toEqual(b.state);
        expect(a.state.manufacturerIds).toEqual([5, 18]);
        expect(a.state.enumSelections[20]).toEqual([201, 202]);
        expect(a.state.maxPrice).toBe('400');
        expect(a.state.numericRanges[30]).toEqual({ min: '8', max: '12.5' });
    });
    it('ordena chaves e elimina parâmetros padrão', () => {
        const s = parse({
            sort: 'id', page: '0', size: '24', includeDescendants: 'true', categoryId: '110'
        });
        expect(catalogQuery(s.state)).toEqual({ categoryId: '110' });
        expect(queryIsCanonical(convertToParamMap({ categoryId: '110' }), catalogQuery(s.state))).toBeTrue();
    });
    for (const value of ['0', '-1', '01', '2147483648', '1.1', 'Hardware'])
        it('rejeita ID inválido ' + value, () => {
            expect(positiveId(value)).toBeUndefined();
            expect(parse({ categoryId: value }).state.categoryId).toBeNull();
        });
    for (const value of ['NaN', 'Infinity', '1e2', '134.960', '-0.01', '1000000000000'])
        it('normaliza preço inválido ' + value, () => {
            const r = parse({ minPrice: value });
            expect(r.state.minPrice).toBeUndefined();
            expect(r.issues).toContain('minPrice');
        });
    it('não descarta seleções por contagem zero', () => {
        expect(parse({ facets: '{"20":[201]}' }).state.enumSelections[20]).toEqual([201]);
    });
    it('rejeita JSON malformado', () => {
        expect(parse({ facets: '{"20":[' }).state.enumSelections).toEqual({});
    });
    it('rejeita chaves JSON duplicadas', () => {
        const r = parse({ facets: '{"20":[201],"20":[202]}' });
        expect(r.state.enumSelections).toEqual({});
        expect(r.issues).toContain('facets');
    });
    it('rejeita limites duplicados e preserva grupos válidos', () => {
        const r = parse({ facets: '{"20":[201]}', ranges: '{"30":{"min":"1","min":"2"}}' });
        expect(r.state.numericRanges).toEqual({});
        expect(r.state.enumSelections[20]).toEqual([201]);
    });
    it('permite min em atributos distintos', () => {
        expect(parse({ ranges: '{"30":{"min":"1"},"40":{"min":"2"}}' }).state.numericRanges).toEqual({ 30: { min: '1' }, 40: { min: '2' } });
    });
    it('descarta intervalos invertidos', () => {
        const r = parse({
            ranges: '{"30":{"min":"10","max":"2"}}', minPrice: '10', maxPrice: '2'
        });
        expect(r.state.numericRanges).toEqual({});
        expect(r.state.minPrice).toBeUndefined();
    });
    it('descarta dimensão repetida em enum e número', () => {
        const r = parse({ facets: '{"30":[1]}', ranges: '{"30":{"min":"1"}}' });
        expect(r.state.numericRanges).toEqual({});
    });
    it('limita tamanho agregado da consulta', () => {
        expect(parse({ facets: ' '.repeat(17000) }).issues).toEqual(['length']);
    });
    it('rejeita parâmetros escalares repetidos', () => {
        const r = parse({ categoryId: ['110', '120'] });
        expect(r.state.categoryId).toBeNull();
        expect(r.issues).toContain('categoryId');
    });
    it('descarta parâmetros desconhecidos sem recodificar valores', () => {
        const r = parse({ name: 'CPU % / 東京 😀', categoryId: '110' });
        expect(catalogQuery(r.state)).toEqual({ categoryId: '110' });
        expect(r.issues).toContain('name');
    });
    it('rejeita tamanho e página fora dos limites', () => {
        expect(parse({ size: '101', page: '-1' }).state).toEqual(defaultCatalogState());
    });
    it('preserva página além do fim para tratamento da resposta real', () => {
        expect(parse({ page: '2147483647', size: '2' }).state.page).toBe(2147483647);
    });
    it('compara decimais sem ponto flutuante', () => {
        expect(compareDecimals('134.96', '134.95')).toBe(1);
        expect(compareDecimals('-0.01', '0')).toBe(-1);
        expect(compareDecimals('1.000001', '1.000002')).toBe(-1);
    });
    it('normaliza zero e preserva até seis casas', () => {
        expect(decimal('-0.000', 6)).toBe('0');
        expect(decimal('1.123456', 6)).toBe('1.123456');
        expect(decimal('1.1234567', 6)).toBeUndefined();
    });
    it('formata advertisedPrice sem novo cálculo', () => {
        expect(new CatalogMoneyPipe().transform('134.96')).toBe('R$ 134,96');
    });
    it('formata montante grande sem conversão para Number', () => {
        expect(new CatalogMoneyPipe().transform('9007199254740993.21')).toBe('R$ 9.007.199.254.740.993,21');
    });
    it('não converte preço nulo ou inválido em zero', () => {
        const pipe = new CatalogMoneyPipe();
        for (const value of [null, undefined, 'NaN', '1.234'])
            expect(pipe.transform(value)).toBe('Preço indisponível');
        expect(pipe.transform('0')).toBe('R$ 0,00');
    });
});
