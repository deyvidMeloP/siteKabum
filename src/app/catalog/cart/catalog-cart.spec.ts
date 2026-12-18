import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { CatalogCartService, CART_STORAGE } from './catalog-cart.service';
import { CatalogCartComponent } from './catalog-cart.component';
import { validCartQuote, validCartItems } from './cart-validation';
import { CatalogApiService } from '../catalog-api.service';
import { CartQuote } from '../cart-contracts';
import { API_ORIGIN } from '../../services/api-configuration';
import { CATALOG_ENABLED } from '../catalog-access';
import { exampleDetail } from '../catalog-test-fixtures';

describe('Persistência mínima do carrinho', () => {
    let raw: string | null;
    function create(initial: string | null = null, fail = false): CatalogCartService {
        raw = initial;
        TestBed.configureTestingModule({ providers: [{ provide: CART_STORAGE, useValue: { getItem: () => raw, setItem: (_key: string, value: string) => { if (fail) throw new Error(); raw = value; } } }] });
        return TestBed.inject(CatalogCartService);
    }
    it('inclui novamente na mesma linha e guarda somente ids/quantidades', () => { const cart = create(); expect(cart.add(7, 2, 10)).toBe(''); expect(cart.add(7, 3, 10)).toBe(''); expect(cart.items).toEqual([{ productId: 7, quantity: 5 }]); expect(cart.totalQuantity).toBe(5); expect(JSON.parse(raw!).items[0]).toEqual({ productId: 7, quantity: 5 }); });
    it('restaura versão atual depois de recarga', () => { const cart = create('{"version":1,"items":[{"productId":7,"quantity":3}]}'); expect(cart.totalQuantity).toBe(3); });
    it('remove e altera quantidade sem consultar preços', () => { const cart = create(); cart.add(7, 2, 10); expect(cart.change(7, '4')).toBe(''); expect(cart.totalQuantity).toBe(4); cart.remove(7); expect(cart.items.length).toBe(0); });
    it('mantém seleção anterior ao recusar quantidade inválida', () => { const cart = create(); cart.add(7, 2, 10); for (const q of ['0', '-1', '1.5', '1e2', '100', '']) expect(cart.change(7, q)).not.toBe(''); expect(cart.totalQuantity).toBe(2); });
    it('recusa vinte e um produtos e inclusão repetida acima de estoque', () => { const cart = create(); for (let id = 1; id <= 20; id++) expect(cart.add(id, 1, 10)).toBe(''); expect(cart.add(21, 1, 10)).not.toBe(''); expect(cart.add(1, 10, 10)).not.toBe(''); expect(cart.items.length).toBe(20); });
    for (const value of ['{', 'null', '[]', '{"version":0,"items":[]}', '{"version":1,"items":[{"productId":7,"quantity":0}]}', '{"version":1,"items":[{"productId":7,"quantity":1,"price":"0.01"}]}', '{"version":1,"items":[{"productId":7,"quantity":1},{"productId":7,"quantity":2}]}', 'x'.repeat(4097)])
        it('recusa armazenamento inválido sem quebrar: ' + value.slice(0, 55), () => { const cart = create(value); expect(cart.items).toEqual([]); expect(cart.notice).not.toBe(''); });
    it('falha de escrita mantém o carrinho da sessão', () => { const cart = create(null, true); cart.add(7, 1, 10); expect(cart.totalQuantity).toBe(1); expect(cart.notice).toContain('sessão'); });
    it('armazenamento indisponível mantém inclusão em memória', () => { TestBed.configureTestingModule({ providers: [{ provide: CART_STORAGE, useValue: null }] }); const cart = TestBed.inject(CatalogCartService); cart.add(7, 1, 10); expect(cart.totalQuantity).toBe(1); expect(cart.notice).toContain('sessão'); });
});

function quote(quantity = 1, total = '134.96'): CartQuote {
    const product = structuredClone(exampleDetail.product); product.stockQuantity = 99; product.commercial.status = 'AVAILABLE';
    return { status: 'COMPLETE', items: [{ productId: product.id, quantity, status: 'READY', product, maxQuantity: 99, advertisedTotal: { amount: total, currency: 'BRL' }, pixTotal: null, cardTotal: { amount: total, currency: 'BRL' } }], totals: { advertised: { amount: total, currency: 'BRL' }, pix: null, card: { total: { amount: total, currency: 'BRL' }, plans: [{ count: 1, groups: [{ quantity: 1, amount: { amount: total, currency: 'BRL' } }] }] } }, maxItems: 20, maxQuantity: 99 };
}
describe('Consulta e estados assíncronos do carrinho', () => {
    let http: HttpTestingController;
    const endpoint = 'http://localhost:8080/api/catalog/cart/quote';
    beforeEach(() => { TestBed.configureTestingModule({ imports: [HttpClientTestingModule, RouterTestingModule], providers: [{ provide: CART_STORAGE, useValue: null }, { provide: API_ORIGIN, useValue: 'http://localhost:8080' }, { provide: CATALOG_ENABLED, useValue: true }] }); http = TestBed.inject(HttpTestingController); });
    afterEach(() => http.verify());
    function create() { const cart = TestBed.inject(CatalogCartService); cart.add(exampleDetail.product.id, 1, 99); const fixture = TestBed.createComponent(CatalogCartComponent); fixture.detectChanges(); return fixture; }
    it('envia apenas ids e quantidades por um POST limitado', () => { TestBed.inject(CatalogApiService).quoteCart([{ productId: exampleDetail.product.id, quantity: 1 }]).subscribe(); const req = http.expectOne(endpoint); expect(req.request.method).toBe('POST'); expect(req.request.body).toEqual({ items: [{ productId: exampleDetail.product.id, quantity: 1 }] }); req.flush(quote()); });
    it('loading e resposta atual substituem totais antigos', () => { const f = create(); expect(f.nativeElement.textContent).toContain('Atualizando'); http.expectOne(endpoint).flush(quote()); f.detectChanges(); expect(f.nativeElement.querySelector('.cart-total').textContent).toContain('134,96'); f.componentInstance.change(exampleDetail.product.id, '2'); f.detectChanges(); expect(f.nativeElement.querySelector('.cart-total')).toBeNull(); http.expectOne(endpoint).flush(quote(2, '269.92')); f.detectChanges(); expect(f.nativeElement.querySelector('.cart-total').textContent).toContain('269,92'); f.destroy(); });
    it('cancela resposta anterior e preserva a edição mais recente', () => { const f = create(), first = http.expectOne(endpoint); f.componentInstance.change(exampleDetail.product.id, '2'); f.detectChanges(); expect(first.cancelled).toBeTrue(); const second = http.expectOne(endpoint); second.flush(quote(2, '269.92')); f.detectChanges(); expect(() => first.flush(quote())).toThrow(); expect(f.nativeElement.querySelector('.cart-total').textContent).toContain('269,92'); f.destroy(); });
    it('erro não mostra total antigo e retry consulta novamente', () => { const f = create(); http.expectOne(endpoint).error(new ProgressEvent('error')); f.detectChanges(); expect(f.nativeElement.querySelector('[role=alert]')).toBeTruthy(); expect(f.nativeElement.querySelector('.cart-total')).toBeNull(); f.componentInstance.retry(); http.expectOne(endpoint).flush(quote()); f.detectChanges(); expect(f.nativeElement.querySelector('.cart-total')).toBeTruthy(); f.destroy(); });
    it('resposta com quantidade de outra edição é recusada', () => { let error: unknown; TestBed.inject(CatalogApiService).quoteCart([{ productId: exampleDetail.product.id, quantity: 2 }]).subscribe({ error: e => error = e }); http.expectOne(endpoint).flush(quote(1)); expect(error instanceof Error).toBeTrue(); });
    it('indisponível permanece na seleção e total fica bloqueado', () => { const f = create(), q = quote(); q.status = 'BLOCKED'; q.totals = null; q.items[0] = { productId: exampleDetail.product.id, quantity: 1, status: 'UNAVAILABLE', product: null, maxQuantity: null, advertisedTotal: null, pixTotal: null, cardTotal: null }; http.expectOne(endpoint).flush(q); f.detectChanges(); expect(f.nativeElement.textContent).toContain('Remova este item'); expect(TestBed.inject(CatalogCartService).items.length).toBe(1); expect(f.nativeElement.querySelector('.cart-total')).toBeNull(); f.destroy(); });
    it('remoção dá foco ao título e estado vazio permite voltar', () => { const f = create(); http.expectOne(endpoint).flush(quote()); f.detectChanges(); const heading = f.nativeElement.querySelector('h1'); spyOn(heading, 'focus'); f.componentInstance.remove(exampleDetail.product.id, heading); f.detectChanges(); expect(heading.focus).toHaveBeenCalled(); expect(f.nativeElement.textContent).toContain('está vazio'); expect(f.nativeElement.querySelector('a[href="/catalog"]')).toBeTruthy(); f.destroy(); });
});
describe('Protocolo do carrinho', () => {
    it('recusa campos monetários na seleção persistida', () => expect(validCartItems([{ productId: 1, quantity: 1, total: '0.01' }])).toBeFalse());
    it('aceita total superior ao limite unitário sem converter dinheiro para Number', () => { const q = quote(99, '1979999999999980.20'); expect(validCartQuote(q, [{ productId: exampleDetail.product.id, quantity: 99 }])).toBeTrue(); });
    it('recusa plano incompleto e total ausente', () => { const q = quote(); q.totals!.card!.plans[0].groups = []; expect(validCartQuote(q, [{ productId: exampleDetail.product.id, quantity: 1 }])).toBeFalse(); });
});
