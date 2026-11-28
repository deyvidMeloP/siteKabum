import { API_ORIGIN } from './services/api-configuration';
import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { EMPTY, of, throwError } from 'rxjs';
import { KabumServiceService } from './services/kabum-service.service';
import { BannerPairComponent } from './components/banner-pair/banner-pair.component';
import { ApiKabumComponent } from './components/api-kabum/api-kabum.component';

describe('Visits HTTP contract', () => {
  let service: KabumServiceService;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: Router, useValue: { navigate: jasmine.createSpy() } }, { provide: API_ORIGIN, useValue: 'http://visits.test.invalid' }]
    });
    service = TestBed.inject(KabumServiceService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('posts to the product endpoint without a client total', () => {
    let completed = false;
    service.registerProductVisit(7).subscribe({ complete: () => completed = true });
    const request = http.expectOne('http://visits.test.invalid/api/products/7/visits');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toBeNull();
    request.flush(null, { status: 204, statusText: 'No Content' });
    expect(completed).toBeTrue();
  });

  it('propagates errors without retrying an increment', () => {
    let status = 0;
    service.registerProductVisit(7).subscribe({ error: error => status = error.status });
    http.expectOne('http://visits.test.invalid/api/products/7/visits')
      .flush(null, { status: 404, statusText: 'Not Found' });
    expect(status).toBe(404);
  });
});

describe('Visits in product cards and ranking', () => {
  let component: BannerPairComponent;
  let service: any;
  beforeEach(() => {
    service = {
      getDados: jasmine.createSpy().and.returnValue(EMPTY),
      registerProductVisit: jasmine.createSpy().and.returnValue(of(undefined)),
      changeProductMainName: jasmine.createSpy()
    };
    component = new BannerPairComponent(service, service, service, {} as any,
      service, service, service, service, service);
    spyOn(window, 'scrollTo');
    spyOn(console, 'error');
  });

  it('sorts all products without changing totals or source order', () => {
    component.produtoAll = [{ idProduct: 1, visits: 3 }, { idProduct: 2 },
      { idProduct: 3, visits: 10 }, { idProduct: 4, visits: 0 }];
    const before = JSON.stringify(component.produtoAll);
    component.MostSearch('TODOS');
    expect(component.mostSearch.map((p: any) => p.idProduct)).toEqual([3, 1, 4]);
    expect(component.mostSearch.map((p: any) => p.visits)).toEqual([10, 3, 0]);
    expect(JSON.stringify(component.produtoAll)).toBe(before);
  });

  it('preserves department ranking totals when clicking a product', () => {
    component.produtoAll = [{ idProduct: 1, visits: 8, name_Product: 'A' },
      { idProduct: 2, visits: 2 }, { idProduct: 3, visits: 99 }];
    component.departments = [{ productId: 1, dtName: 'Hardware' },
      { productId: 2, dtName: 'Hardware' }];
    component.MostSearch('HARDWARE');
    expect(component.mostSearch.map((p: any) => p.visits)).toEqual([8, 2]);
    component.navegarParaProductMain(component.mostSearch[0]);
    expect(service.registerProductVisit).not.toHaveBeenCalled();
    expect(service.changeProductMainName).toHaveBeenCalledOnceWith('A');
    expect(component.produtoAll[0].visits).toBe(8);
    expect(component.mostSearch[0].visits).toBe(8);
  });

  for (const card of ['banner', 'api']) {
    for (const fails of [false, true]) {
      it(`navigates without registering before a valid opening (${card}, failure=${fails})`, () => {
        if (fails) service.registerProductVisit.and.returnValue(throwError(() => new Error('offline')));
        const product = { idProduct: 7, visits: -1, name_Product: 'A' };
        if (card === 'banner') component.navegarParaProductMain(product);
        else new ApiKabumComponent(service, {} as any, service).navegarParaProductMain(product);
        expect(service.registerProductVisit).not.toHaveBeenCalled();
        expect(service.changeProductMainName).toHaveBeenCalledOnceWith('A');
        expect(product.visits).toBe(-1);
      });
    }
  }
});

describe('Consultas de imagens do catálogo', () => {
  let service: KabumServiceService; let http: HttpTestingController;
  beforeEach(async () => {
    await TestBed.configureTestingModule({ declarations: [ApiKabumComponent], imports: [CommonModule, HttpClientTestingModule], providers: [{ provide: Router, useValue: { navigate: jasmine.createSpy().and.returnValue(Promise.resolve(true)) } }], schemas: [CUSTOM_ELEMENTS_SCHEMA] }).compileComponents();
    service = TestBed.inject(KabumServiceService); http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => { http.verify(); service.ngOnDestroy(); });
  it('renderiza as imagens dos produtos sem consultar a coleção de imagens', () => {
    spyOn(window, 'setTimeout').and.stub();
    const fixture = TestBed.createComponent(ApiKabumComponent); fixture.detectChanges();
    const unused = http.match(request => new URL(request.url).pathname === '/api/images');
    expect(unused.length).toBe(0); unused.forEach(request => request.flush([]));
    const products = http.expectOne(request => new URL(request.url).pathname === '/api/products');
    expect(products.request.method).toBe('GET');
    products.flush([{ idProduct: 7, name_Product: 'Produto com imagem própria', imageUrl: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==', price: 100, discount: 10, stock_Quantity: 20 }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.product_Image').getAttribute('src')).toContain('data:image/gif');
    expect(fixture.nativeElement.querySelector('.product_Name').textContent).toContain('Produto com imagem própria'); fixture.destroy();
  });
  it('preserva a consulta compartilhada usada pelos detalhes', () => {
    let images: any[] = []; service.getDadosImages().subscribe(value => images = value);
    const request = http.expectOne(request => new URL(request.url).pathname === '/api/images'); expect(request.request.method).toBe('GET');
    request.flush([{ productId: 7, imageUrl: 'imagem-do-detalhe' }]);
    expect(images).toEqual([{ productId: 7, imageUrl: 'imagem-do-detalhe' }]);
  });
});

import { ApplicationRef, Component } from '@angular/core';
import { Location } from '@angular/common';
import { ComponentFixture, fakeAsync, tick } from '@angular/core/testing';
import { ActivatedRoute, NavigationCancel, NavigationEnd, NavigationStart } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Subject } from 'rxjs';
import { ProductMainComponent } from './components/product_Page/product-main/product-main.component';

const visitCatalog = [
  { idProduct: 1, name_Product: 'Produto A', price: 100, discount: 0, stock_Quantity: 5 },
  { idProduct: 2, name_Product: 'Produto B', price: 200, discount: 0, stock_Quantity: 0 },
  { idProduct: 3, name_Product: 'Produto C', price: 300, discount: 0, stock_Quantity: 2 }
];
const detailTemplate = '<div class="product_Box" *ngIf="controller === 0 && produto"><h1>{{produto.name_Product}}</h1></div>';

describe('Visitas por abertura válida do detalhe', () => {
  let fixture: ComponentFixture<ProductMainComponent>;
  let http: HttpTestingController;
  let params: Subject<{ productName: string }>;
  let events: Subject<unknown>;
  let pendingNavigation: object | null;
  const origin = 'http://visits.test.invalid/api';

  beforeEach(async () => {
    params = new Subject(); events = new Subject(); pendingNavigation = null;
    spyOn(KabumServiceService.prototype, 'accountant_Time2').and.returnValue('');
    spyOn(KabumServiceService.prototype, 'accountant_Time3').and.returnValue('');
    spyOn(ProductMainComponent.prototype as any, 'scheduleViewInitialization').and.stub();
    spyOn(console, 'error');
    await TestBed.configureTestingModule({
      declarations: [ProductMainComponent], imports: [CommonModule, HttpClientTestingModule],
      providers: [
        { provide: API_ORIGIN, useValue: 'http://visits.test.invalid' },
        { provide: ActivatedRoute, useValue: { params } },
        { provide: Router, useValue: { events, getCurrentNavigation: () => pendingNavigation } }
      ], schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).overrideTemplate(ProductMainComponent, detailTemplate).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ProductMainComponent);
    TestBed.inject(ApplicationRef).attachView(fixture.componentRef.hostView);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy(); TestBed.inject(KabumServiceService).ngOnDestroy();
    params.complete(); events.complete(); http.verify({ ignoreCancelled: true });
  });

  function request(name = 'Produto A') {
    params.next({ productName: name });
    return http.expectOne(origin + '/products');
  }
  function collections(): void {
    for (let i = 0; i < 3; i++) {
      for (const req of http.match(r => r.method === 'GET')) { req.flush([]); }
    }
  }
  function render(): void { fixture.detectChanges(); TestBed.inject(ApplicationRef).tick(); tick(); }
  function loaded(name = 'Produto A'): void { request(name).flush(visitCatalog); collections(); render(); }
  function visit(id = 1): void {
    const req = http.expectOne(origin + '/products/' + id + '/visits');
    expect(req.request.method).toBe('POST'); expect(req.request.body).toBeNull();
    req.flush(null, { status: 204, statusText: 'No Content' });
  }
  function noVisit(): void { http.expectNone(r => r.method === 'POST'); }

  it('aguarda a resposta e a renderização válida antes de registrar', fakeAsync(() => {
    const req = request(); noVisit(); req.flush(visitCatalog); noVisit(); collections(); render();
    expect(fixture.nativeElement.textContent).toContain('Produto A'); visit(); render(); noVisit();
  }));

  it('não registra um produto inexistente', fakeAsync(() => { request('Ausente').flush(visitCatalog); render(); noVisit(); expect(fixture.componentInstance.produto).toBeUndefined(); }));

  it('não registra quando o catálogo está vazio', fakeAsync(() => { request().flush([]); render(); noVisit(); }));

  it('não registra quando a obtenção do produto falha', fakeAsync(() => {
    request().flush({}, { status: 500, statusText: 'Failure' }); render(); noVisit();
  }));

  it('registra o detalhe válido mesmo quando o carregamento de imagens falha', fakeAsync(() => {
    request().flush(visitCatalog); http.expectOne(origin + '/images').flush({}, { status: 500, statusText: 'Failure' });
    render(); visit(); expect(fixture.nativeElement.textContent).toContain('Produto A');
  }));

  it('ignora novas emissões dos mesmos parâmetros', fakeAsync(() => {
    loaded(); visit(); params.next({ productName: 'Produto A' }); render();
    http.expectNone(origin + '/products'); noVisit();
  }));

  it('encerra a primeira resposta do catálogo e não repete a abertura', fakeAsync(() => {
    const req = request(); req.flush(visitCatalog); collections(); render(); visit();
    fixture.componentInstance.getDadosProductAll('Produto A'); http.expectOne(origin + '/products').flush(visitCatalog);
    collections(); render(); noVisit();
  }));

  it('mantém a mesma abertura em atualizações de imagem, visibilidade e viewport', fakeAsync(() => {
    loaded(); visit(); fixture.componentInstance.change_Focus('outra.webp');
    fixture.componentInstance.updateNavigationDisplay('none'); fixture.componentInstance.updateNavigationDisplay('block');
    window.dispatchEvent(new Event('resize')); render(); noVisit();
  }));

  it('registra cada troca de produto reutilizando o componente', fakeAsync(() => {
    const instance = fixture.componentInstance; loaded(); visit(); loaded('Produto B'); visit(2);
    expect(fixture.componentInstance).toBe(instance); expect(instance.produto.idProduct).toBe(2);
  }));

  it('cancela A e B e registra somente C na navegação rápida', fakeAsync(() => {
    const a = request(), b = request('Produto B'), c = request('Produto C');
    expect(a.cancelled).toBeTrue(); expect(b.cancelled).toBeTrue();
    c.flush(visitCatalog); collections(); render(); visit(3); noVisit();
    expect(() => a.flush(visitCatalog)).toThrowError(/cancelled/);
  }));

  it('descarta a abertura A com render pendente quando B a substitui', fakeAsync(() => {
    request().flush(visitCatalog); collections(); request('Produto B').flush(visitCatalog); collections(); render();
    visit(2); http.expectNone(origin + '/products/1/visits');
  }));

  it('cancela consultas e não registra ao destruir antes da resposta', fakeAsync(() => {
    const req = request(); fixture.destroy(); expect(req.cancelled).toBeTrue();
    TestBed.inject(ApplicationRef).tick(); tick(); noVisit();
  }));

  it('cancela o callback de visita ao destruir antes da renderização', fakeAsync(() => {
    request().flush(visitCatalog); collections(); fixture.destroy(); TestBed.inject(ApplicationRef).tick(); tick(); noVisit();
  }));

  it('aguarda o fim de uma navegação antes de registrar o produto renderizado', fakeAsync(() => {
    pendingNavigation = {}; events.next(new NavigationStart(1, '/Product/Produto%20A'));
    loaded(); noVisit(); pendingNavigation = null; events.next(new NavigationEnd(1, '/Product/Produto%20A', '/Product/Produto%20A'));
    render(); visit();
  }));

  it('não registra a abertura destruída durante uma navegação cancelada', fakeAsync(() => {
    pendingNavigation = {}; events.next(new NavigationStart(1, '/Product/Produto%20A'));
    loaded(); fixture.destroy(); pendingNavigation = null;
    events.next(new NavigationCancel(1, '/Product/Produto%20A', 'cancelada')); TestBed.inject(ApplicationRef).tick(); tick(); noVisit();
  }));

  it('retoma a abertura válida preservada depois do cancelamento de outra navegação', fakeAsync(() => {
    pendingNavigation = {}; events.next(new NavigationStart(2, '/outro'));
    loaded(); noVisit(); pendingNavigation = null; events.next(new NavigationCancel(2, '/outro', 'cancelada'));
    render(); visit();
  }));

  it('não duplica após NavigationEnd repetido ou atualização interna', fakeAsync(() => {
    loaded(); visit(); for (const id of [1, 2, 3]) events.next(new NavigationEnd(id, '/Product/Produto%20A', '/Product/Produto%20A'));
    render(); noVisit();
  }));

  for (const status of [404, 500]) {
    it('preserva o detalhe após falha ' + status + ' do registro, sem retry', fakeAsync(() => {
      loaded(); http.expectOne(origin + '/products/1/visits').flush({}, { status, statusText: 'Failure' });
      events.next(new NavigationEnd(2, '/Product/Produto%20A', '/Product/Produto%20A')); render(); noVisit();
      expect(fixture.nativeElement.textContent).toContain('Produto A');
    }));
  }

  it('não usa fallback para produção após falha de rede no POST', fakeAsync(() => {
    loaded(); http.expectOne(origin + '/products/1/visits').error(new ProgressEvent('error'));
    render(); noVisit(); http.expectNone(r => /onrender|neon/.test(r.url));
    expect(fixture.nativeElement.textContent).toContain('Produto A');
  }));

  it('deixa a tentativa já iniciada terminar depois da saída sem efeitos na view', fakeAsync(() => {
    loaded(); const req = http.expectOne(origin + '/products/1/visits'); fixture.destroy();
    expect(req.cancelled).toBeFalse(); expect(() => req.flush(null, { status: 204, statusText: 'No Content' })).not.toThrow();
  }));

  for (const id of [undefined, '1', NaN, 2147483648]) {
    it('não envia ID incompatível com o contrato Java: ' + id, fakeAsync(() => {
      request().flush([{ ...visitCatalog[0], idProduct: id }]); collections(); render(); noVisit();
    }));
  }
});

@Component({ template: '<router-outlet></router-outlet>' })
class VisitNavigationHost {}
@Component({ template: '<a routerLink="/Product/Produto A">Abrir produto</a>' })
class VisitOriginPage {}

describe('Aberturas de detalhes pelo Router real do Angular', () => {
  let fixture: ComponentFixture<VisitNavigationHost>;
  let http: HttpTestingController;
  let router: Router;
  let location: Location;
  let savedProductName: string | null;
  const origin = 'http://visits.test.invalid/api';

  beforeEach(async () => {
    spyOn(KabumServiceService.prototype, 'accountant_Time2').and.returnValue('');
    spyOn(KabumServiceService.prototype, 'accountant_Time3').and.returnValue('');
    spyOn(ProductMainComponent.prototype as any, 'scheduleViewInitialization').and.stub();
    spyOn(window, 'scrollTo');
    await TestBed.configureTestingModule({
      declarations: [VisitNavigationHost, VisitOriginPage, ProductMainComponent],
      imports: [CommonModule, HttpClientTestingModule, RouterTestingModule.withRoutes([
        { path: 'home', component: VisitOriginPage },
        { path: 'Filter/:name', component: VisitOriginPage },
        { path: 'atalho', redirectTo: 'Product/Produto A', pathMatch: 'full' },
        { path: 'bloqueado', component: ProductMainComponent, canActivate: [() => false] },
        { path: 'Product/:productName', component: ProductMainComponent }
      ])], providers: [{ provide: API_ORIGIN, useValue: 'http://visits.test.invalid' }]
    }).overrideTemplate(ProductMainComponent, detailTemplate).compileComponents();
    http = TestBed.inject(HttpTestingController); router = TestBed.inject(Router); location = TestBed.inject(Location);
    savedProductName = localStorage.getItem('productName');
    router.setUpLocationChangeListener();
    fixture = TestBed.createComponent(VisitNavigationHost);
    TestBed.inject(ApplicationRef).attachView(fixture.componentRef.hostView); document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
  });
  afterEach(() => {
    fixture.destroy(); TestBed.inject(KabumServiceService).ngOnDestroy(); http.verify({ ignoreCancelled: true });
    if (savedProductName === null) { localStorage.removeItem('productName'); }
    else { localStorage.setItem('productName', savedProductName); }
  });
  function settle(expectedId?: number): void {
    tick(); fixture.detectChanges();
    for (let i = 0; i < 3; i++) for (const req of http.match(r => r.method === 'GET')) {
      req.flush(req.request.url.endsWith('/products') ? visitCatalog : []);
    }
    fixture.detectChanges(); TestBed.inject(ApplicationRef).tick(); tick();
    if (expectedId !== undefined) {
      const req = http.expectOne(origin + '/products/' + expectedId + '/visits');
      expect(req.request.body).toBeNull(); req.flush(null, { status: 204, statusText: 'No Content' });
    }
    http.expectNone(r => r.method === 'POST');
  }
  function go(url: string, expectedId?: number): void { router.navigateByUrl(url); settle(expectedId); }
  const detail = () => (fixture.nativeElement.querySelector('app-product-main') as any);

  for (const source of ['/home', '/Filter/Hardware']) {
    it('registra uma abertura ao usar o link de ' + source, fakeAsync(() => {
      go(source); fixture.nativeElement.querySelector('a').click(); settle(1);
      expect(router.url).toBe('/Product/Produto%20A');
    }));
  }

  it('registra uma URL direta válida', fakeAsync(() => { go('/Product/Produto%20A', 1); }));
  it('registra somente a abertura final de um redirecionamento', fakeAsync(() => { go('/atalho', 1); }));
  it('não registra uma navegação recusada pelo guard', fakeAsync(() => { go('/home'); go('/bloqueado'); expect(router.url).toBe('/home'); }));
  it('ignora clique repetido na mesma URL sem nova abertura', fakeAsync(() => { go('/Product/Produto%20A', 1); go('/Product/Produto%20A'); }));
  it('ignora alterações de query string do mesmo detalhe', fakeAsync(() => { go('/Product/Produto%20A', 1); go('/Product/Produto%20A?zoom=1'); }));
  it('contabiliza troca de produto sem recriar o componente', fakeAsync(() => {
    go('/Product/Produto%20A', 1); const element = detail(); go('/Product/Produto%20B', 2); expect(detail()).toBe(element);
  }));
  it('contabiliza navegação de um relacionado pelo serviço existente', fakeAsync(() => {
    go('/Product/Produto%20A', 1); TestBed.inject(KabumServiceService).changeProductMainName('Produto B'); settle(2);
  }));
  it('contabiliza cada retorno pelo histórico Voltar e Avançar', fakeAsync(() => {
    go('/Product/Produto%20A', 1); go('/Product/Produto%20B', 2); location.back(); settle(1); expect(router.url).toBe('/Product/Produto%20A');
    location.forward(); settle(2); expect(router.url).toBe('/Product/Produto%20B');
  }));
  it('contabiliza a recriação do detalhe após sair para a Home', fakeAsync(() => {
    go('/Product/Produto%20A', 1); const old = detail(); go('/home'); go('/Product/Produto%20A', 1); expect(detail()).not.toBe(old);
  }));
});
