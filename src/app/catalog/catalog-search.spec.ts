import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Router, convertToParamMap } from '@angular/router';
import { CatalogProductSearchComponent } from './catalog-product-search.component';
import { CatalogApiService } from './catalog-api.service';
import { API_ORIGIN } from '../services/api-configuration';
import { EXPERIMENTAL_CATALOG } from './catalog-access';
import { normalizeSearchText } from './catalog-search-text';
import { catalogQuery, defaultCatalogState, parseCatalogQuery } from './catalog-query';
import { examplePage } from './catalog-test-fixtures';

const base = 'http://kabum.test.invalid/api/catalog/products/suggestions';
describe('Texto e URL de pesquisa', () => {
    it('normaliza Unicode e espaços preservando a apresentação', () => expect(normalizeSearchText('  Ｒｙｚｅｎ\tÓrion 東京 😀  ')).toBe('Ryzen Órion 東京 😀'));
    it('aceita vazio e conta pontos Unicode', () => { expect(normalizeSearchText(' \n')).toBe(''); expect(normalizeSearchText('😀'.repeat(120))).toBe('😀'.repeat(120)); expect(normalizeSearchText('😀'.repeat(121))).toBeUndefined(); });
    it('recusa controles e limites excessivos', () => { for (const q of ['x\u0000y', 'x\u200Dy', '\uD800', 'a b c d e f g h i', ' '.repeat(513)]) expect(normalizeSearchText(q)).toBeUndefined(); });
    it('usa relevância por padrão com termo e ID sem termo', () => { expect(parseCatalogQuery(convertToParamMap({q:'ryzen'})).state.sort).toBe('relevance'); expect(parseCatalogQuery(convertToParamMap({})).state.sort).toBe('id'); });
    it('preserva ID explícito e remove relevância redundante', () => { const state=parseCatalogQuery(convertToParamMap({q:'ryzen',sort:'id'})).state; expect(catalogQuery(state)).toEqual({q:'ryzen',sort:'id'}); expect(catalogQuery({...state,sort:'relevance'})).toEqual({q:'ryzen'}); });
    it('rejeita q repetido e relevância sem termo', () => { expect(parseCatalogQuery(convertToParamMap({q:['a','b']})).issues).toContain('q'); expect(parseCatalogQuery(convertToParamMap({sort:'relevance'})).state.sort).toBe('id'); });
    it('conserva caracteres literais e serializa apenas uma vez', () => { const q='50%_ + USB/C & 東京'; const state=parseCatalogQuery(convertToParamMap({q,categoryId:'110'})).state; expect(catalogQuery(state)).toEqual({q,categoryId:'110'}); expect(state.q).toBe(q); });
});
describe('Sugestões de produtos na Navbar', () => {
    let fixture: ReturnType<typeof TestBed.createComponent<CatalogProductSearchComponent>>, http: HttpTestingController, navigate: jasmine.Spy;
    beforeEach(() => {
        TestBed.configureTestingModule({imports:[CatalogProductSearchComponent,HttpClientTestingModule,RouterTestingModule],providers:[{provide:API_ORIGIN,useValue:'http://kabum.test.invalid'},{provide:EXPERIMENTAL_CATALOG,useValue:true}]});
        fixture=TestBed.createComponent(CatalogProductSearchComponent); http=TestBed.inject(HttpTestingController); navigate=spyOn(TestBed.inject(Router),'navigate').and.resolveTo(true); fixture.detectChanges();
    });
    afterEach(() => { fixture.destroy(); http.verify(); });
    function request(q='Aurora'): void { fixture.componentInstance.query.setValue(q); tick(300); }
    function flush(): void { http.expectOne(r=>r.url===base).flush(examplePage.content.slice(0,2)); fixture.detectChanges(); }
    function key(key: string): void { fixture.componentInstance.key(new KeyboardEvent('keydown',{key,cancelable:true})); fixture.detectChanges(); }
    it('aguarda 300ms e não pede facetas ou coleção integral',fakeAsync(()=>{ fixture.componentInstance.query.setValue('Ryzen'); tick(299);http.expectNone(()=>true);tick(1);const req=http.expectOne(r=>r.url===base);expect(req.request.params.get('q')).toBe('Ryzen');expect(req.request.params.get('limit')).toBe('6');expect(req.request.params.has('includeFacets')).toBeFalse();req.flush([]); }));
    it('não consulta termos menores que dois caracteres',fakeAsync(()=>{request('x');http.expectNone(()=>true);expect(fixture.componentInstance.open).toBeFalse();}));
    it('cancela imediatamente a consulta antiga antes do novo debounce',fakeAsync(()=>{request();const old=http.expectOne(r=>r.url===base);fixture.componentInstance.query.setValue('Órion');expect(old.cancelled).toBeTrue();tick(299);http.expectNone(()=>true);tick(1);flush();}));
    it('cancela o debounce ao fechar',fakeAsync(()=>{fixture.componentInstance.query.setValue('Ryzen');fixture.componentInstance.close();tick(500);http.expectNone(()=>true);}));
    it('cancela HTTP durante destruição',fakeAsync(()=>{request();const pending=http.expectOne(r=>r.url===base);fixture.destroy();expect(pending.cancelled).toBeTrue();}));
    it('apresenta vazio sem transformar em erro',fakeAsync(()=>{request();http.expectOne(r=>r.url===base).flush([]);fixture.detectChanges();expect(fixture.nativeElement.textContent).toContain('Nenhuma sugestão');expect(fixture.componentInstance.view.status).toBe('ready');}));
    it('recupera sugestões após erro com seta para baixo',fakeAsync(()=>{request();http.expectOne(r=>r.url===base).flush({}, {status:503,statusText:'Unavailable'});expect(fixture.componentInstance.view.status).toBe('error');key('ArrowDown');tick();flush();expect(fixture.componentInstance.view.status).toBe('ready');}));
    it('envia Enter sem seleção para resultados sem POST',fakeAsync(()=>{request();flush();key('Enter');expect(navigate).toHaveBeenCalledWith(['/catalog'],{queryParams:{q:'Aurora'}});http.expectNone(r=>r.method==='POST');}));
    it('seleciona por ID com setas e Enter conservando q',fakeAsync(()=>{request();flush();key('ArrowDown');key('Enter');expect(navigate).toHaveBeenCalledWith(['/catalog/products',examplePage.content[0].id],{queryParams:{q:'Aurora'}});}));
    it('seta acima inicial e Home/End alcançam extremos',fakeAsync(()=>{request();flush();key('ArrowUp');expect(fixture.componentInstance.active).toBe(1);key('Home');expect(fixture.componentInstance.active).toBe(0);key('End');expect(fixture.componentInstance.active).toBe(1);}));
    it('Escape fecha sem pesquisar e Tab libera foco',fakeAsync(()=>{request();flush();key('Escape');expect(fixture.componentInstance.open).toBeFalse();expect(navigate).not.toHaveBeenCalled();fixture.componentInstance.request();tick();flush();key('Tab');expect(fixture.componentInstance.open).toBeFalse();}));
    it('fecha por ponteiro fora da view',fakeAsync(()=>{request();flush();document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));expect(fixture.componentInstance.open).toBeFalse();}));
    it('não ativa Enter durante composição IME',fakeAsync(()=>{request();flush();fixture.componentInstance.key(new KeyboardEvent('keydown',{key:'Enter',isComposing:true}));expect(navigate).not.toHaveBeenCalled();}));
    it('sincroniza termo aplicado sem GET extra e cancela pendente',fakeAsync(()=>{request();const old=http.expectOne(r=>r.url===base);fixture.componentRef.setInput('appliedQuery','Órion');fixture.detectChanges();expect(old.cancelled).toBeTrue();expect(fixture.componentInstance.query.value).toBe('Órion');tick(500);http.expectNone(()=>true);}));
    it('mantém combobox e opção ativa associados',fakeAsync(()=>{request();flush();key('ArrowDown');const input:HTMLInputElement=fixture.nativeElement.querySelector('input');expect(input.getAttribute('aria-expanded')).toBe('true');expect(input.getAttribute('aria-activedescendant')).toBe('catalog-suggestion-'+examplePage.content[0].id);expect(fixture.nativeElement.querySelector('[role=option]').getAttribute('tabindex')).toBe('-1');}));
    it('recusa entrada excessiva sem enviar requisição',fakeAsync(()=>{request('a'.repeat(121));http.expectNone(()=>true);expect(fixture.componentInstance.invalidQuery).toBeTrue();key('Enter');expect(navigate).not.toHaveBeenCalled();}));
    it('valida o limite da resposta de sugestões',fakeAsync(()=>{let error:unknown;TestBed.inject(CatalogApiService).suggestions('model',1).subscribe({error:e=>error=e});http.expectOne(r=>r.url===base).flush(examplePage.content.slice(0,2));expect(error).toBeTruthy();}));
    it('recusa sugestões inválidas antes do HTTP',()=>{let count=0;for(const [q,limit]of [['x',6],['model',9]] as const)TestBed.inject(CatalogApiService).suggestions(q,limit).subscribe({error:()=>count++});expect(count).toBe(2);http.expectNone(()=>true);});
});
