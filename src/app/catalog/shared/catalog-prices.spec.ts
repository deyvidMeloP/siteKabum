import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CatalogPricesComponent } from './catalog-prices.component';
import { CatalogCardComponent } from '../catalog-card.component';
import { exampleDetail } from '../catalog-test-fixtures';
import { validProduct } from '../catalog-validation';

describe('Condições comerciais recebidas do backend', () => {
    beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));
    function create(compact = false) {
        const fixture = TestBed.createComponent(CatalogPricesComponent);
        const product = structuredClone(exampleDetail.product);
        product.advertisedPrice.amount = '134.96';
        product.commercial = { demonstrative: true, status: 'AVAILABLE', referencePrice: { amount: '149.95', currency: 'BRL' }, discountPercent: '10',
            pix: { total: { amount: '128.21', currency: 'BRL' }, discountPercent: '5' },
            card: { total: { amount: '134.96', currency: 'BRL' }, plans: [{ count: 1, groups: [{ quantity: 1, amount: { amount: '134.96', currency: 'BRL' } }] },
                { count: 2, groups: [{ quantity: 2, amount: { amount: '67.48', currency: 'BRL' } }] },
                { count: 3, groups: [{ quantity: 2, amount: { amount: '44.99', currency: 'BRL' } }, { quantity: 1, amount: { amount: '44.98', currency: 'BRL' } }] }] } };
        fixture.componentRef.setInput('product', product);
        fixture.componentRef.setInput('compact', compact);
        fixture.detectChanges();
        return { fixture, product };
    }

    it('preserva o anunciado e mostra o Pix alternativo explicitamente', () => {
        const { fixture } = create(true);
        expect(fixture.nativeElement.querySelector('.price').textContent).toBe('R$ 134,96');
        expect(fixture.nativeElement.textContent).toContain('Pix: R$ 128,21');
        expect(fixture.nativeElement.textContent).not.toMatch(/demonstrativ|simula[çc][ãa]o/i);
        expect(fixture.nativeElement.querySelector('del').textContent).toBe('R$ 149,95');
        fixture.destroy();
    });

    it('apresenta os dois grupos de parcelas sem esconder centavos', () => {
        const { fixture } = create();
        expect(fixture.nativeElement.textContent).not.toMatch(/demonstrativ|simula[çc][ãa]o/i);
        expect(fixture.nativeElement.querySelector('select').getAttribute('aria-label')).toBe('Parcelamento sem juros');
        expect((fixture.nativeElement.querySelector('select') as HTMLSelectElement).value).toBe('3');
        const text = fixture.nativeElement.querySelector('.installments').textContent;
        expect(text).toContain('2 × R$ 44,99');
        expect(text).toContain('1 × R$ 44,98');
        expect(text).toContain('sem juros');
        fixture.destroy();
    });

    it('alterna apenas o plano recebido e preserva o preço principal', () => {
        const { fixture } = create();
        const select = fixture.nativeElement.querySelector('select') as HTMLSelectElement;
        select.value = '2'; select.dispatchEvent(new Event('change')); fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.installments').textContent).toContain('2 × R$ 67,48');
        expect(fixture.nativeElement.querySelector('.price').textContent).toBe('R$ 134,96');
        fixture.destroy();
    });

    it('reinicia o plano ao trocar de produto e não aceita opções inventadas', () => {
        const { fixture, product } = create();
        fixture.componentInstance.selectPlan('999');
        expect(fixture.componentInstance.selectedCount).toBe(1);
        fixture.componentRef.setInput('product', { ...product, id: 21 }); fixture.detectChanges();
        expect(fixture.componentInstance.selectedCount).toBe(3);
        fixture.destroy();
    });

    it('não coloca controles interativos dentro do link do card', () => {
        const { fixture, product } = create(); fixture.destroy();
        const card = TestBed.createComponent(CatalogCardComponent);
        card.componentRef.setInput('product', product);
        card.detectChanges();
        expect(card.nativeElement.querySelector('a select,a button,a details')).toBeNull();
        card.destroy();
    });

    for (const status of ['NO_PRICE', 'ZERO_PRICE', 'OUT_OF_STOCK', 'UNKNOWN_STOCK', 'DISABLED'] as const) {
        it('mostra indisponibilidade explícita para ' + status, () => {
            const { fixture, product } = create();
            fixture.componentRef.setInput('product', { ...product, commercial: { ...product.commercial, status, pix: null, card: null, referencePrice: null, discountPercent: null } });
            fixture.detectChanges();
            expect(fixture.nativeElement.querySelector('select')).toBeNull();
            expect(fixture.nativeElement.querySelector('.terms-unavailable')).not.toBeNull();
            expect(fixture.nativeElement.querySelector('del')).toBeNull();
            fixture.destroy();
        });
    }

    it('recusa contrato incompleto e valores monetários fora do protocolo', () => {
        const { fixture, product } = create();
        expect(validProduct(product)).toBeTrue();
        expect(validProduct({ ...product, commercial: undefined })).toBeFalse();
        expect(validProduct({ ...product, commercial: { ...product.commercial, pix: { total: { amount: '1e3', currency: 'BRL' }, discountPercent: '5' } } })).toBeFalse();
        expect(validProduct({ ...product, commercial: { ...product.commercial, card: { total: { amount: '134.96', currency: 'BRL' }, plans: [{ count: 2, groups: [] }] } } })).toBeFalse();
        fixture.destroy();
    });

    it('aceita a referência arredondada no limite do preço base', () => {
        const { fixture, product } = create();
        expect(validProduct({ ...product, commercial: { ...product.commercial, referencePrice: { amount: '1000000000000.00', currency: 'BRL' } } })).toBeTrue();
        fixture.destroy();
    });

    it('referência ausente não produz preço anterior riscado', () => {
        const { fixture, product } = create();
        fixture.componentRef.setInput('product', { ...product, commercial: { ...product.commercial, referencePrice: null, discountPercent: null } }); fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('del')).toBeNull();
        fixture.destroy();
    });
});
