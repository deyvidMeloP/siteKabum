import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Component } from '@angular/core';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Router, RouterOutlet, UrlSegment } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { CATALOG_ENABLED, catalogEnabledGuard, CatalogDisabledComponent, localCatalogEnabled } from './catalog-access';
import { CATALOG_ROUTES, legacyCatalogMatcher } from './catalog.routes';
import { CatalogApiService } from './catalog-api.service';
import { API_ORIGIN } from '../services/api-configuration';
import { exampleTree } from './catalog-test-fixtures';

@Component({ standalone: true, imports: [RouterOutlet], template: '<router-outlet></router-outlet>' })
class Shell {}

describe('Catálogo local único e compatibilidade de endereços', () => {
  const local = { name: 'development', production: false, catalogEnabled: true, apiOrigin: 'http://localhost:8080' };
  for (const name of ['development', 'experimental']) {
    for (const host of ['localhost', '127.0.0.1', '[::1]']) {
      it('habilita somente modo local explícito: ' + name + '/' + host, () => {
        expect(localCatalogEnabled({ ...local, name, apiOrigin: 'http://' + host + ':8080' })).toBeTrue();
      });
    }
  }
  for (const config of [
    { ...local, production: true }, { ...local, name: 'production' }, { ...local, name: 'test' },
    { ...local, catalogEnabled: false }, { ...local, catalogEnabled: undefined },
    ...['https://apikabum.onrender.com', 'http://localhost.evil.invalid', 'http://user:fake@localhost', 'http://localhost/api', 'http://localhost?q=1', 'http://localhost#x', 'ftp://localhost', 'invalid'].map(apiOrigin => ({ ...local, apiOrigin }))
  ]) {
    it('recusa configuração sem saída local autorizada', () => expect(localCatalogEnabled(config)).toBeFalse());
  }
  for (const url of ['/home', '/catalog', '/catalog/products/1', '/Product/Produto', '/Filter/A/B/C']) {
    it('bloqueio não consulta API nem monta consumidores: ' + url, fakeAsync(() => {
      TestBed.configureTestingModule({ imports: [HttpClientTestingModule, RouterTestingModule.withRoutes([
        { path: 'catalog-disabled', component: CatalogDisabledComponent },
        { path: '', canMatch: [catalogEnabledGuard], children: CATALOG_ROUTES }
      ])], providers: [{ provide: CATALOG_ENABLED, useValue: false }] });
      const fixture = TestBed.createComponent(Shell); fixture.detectChanges();
      const router = TestBed.inject(Router); void router.navigateByUrl(url); tick(); fixture.detectChanges();
      expect(router.url).toBe('/catalog-disabled');
      expect(fixture.nativeElement.textContent).toContain('Catálogo indisponível');
      expect(fixture.nativeElement.querySelector('app-catalog-navbar')).toBeNull();
      TestBed.inject(HttpTestingController).expectNone(() => true); fixture.destroy();
    }));
  }
  for (const url of ['/Filter', '/Filter/Comum', '/Filter/A/B', '/Filter/A/B/C', '/Product', '/Product/Desconhecido', '/Filter/Comum/Comum/Comum/Extra']) {
    it('link antigo é indisponível sem resolver nomes: ' + url, fakeAsync(() => {
      TestBed.configureTestingModule({ imports: [HttpClientTestingModule, RouterTestingModule.withRoutes(CATALOG_ROUTES)], providers: [
        { provide: CATALOG_ENABLED, useValue: true }, { provide: API_ORIGIN, useValue: 'http://kabum.test.invalid' }
      ] });
      const fixture = TestBed.createComponent(Shell); fixture.detectChanges();
      void TestBed.inject(Router).navigateByUrl(url); tick(); fixture.detectChanges();
      const http = TestBed.inject(HttpTestingController);
      http.expectOne('http://kabum.test.invalid/api/catalog/categories').flush(exampleTree); fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toContain('Link antigo indisponível');
      expect(fixture.nativeElement.querySelector('a[href="/catalog"]')).toBeTruthy();
      http.expectNone(() => true); http.verify(); fixture.destroy();
    }));
  }
  it('compatibilidade não intercepta rotas por ID', () => {
    expect(legacyCatalogMatcher([new UrlSegment('catalog', {})], {} as never, {} as never)).toBeNull();
  });
  it('API bloqueada não emite GET ou POST nem tenta outra origem', () => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule], providers: [{ provide: CATALOG_ENABLED, useValue: false }] });
    const service = TestBed.inject(CatalogApiService); let errors = 0;
    service.categories().subscribe({ error: () => errors++ });
    service.product(1).subscribe({ error: () => errors++ });
    service.registerVisit(1).subscribe({ error: () => errors++ });
    expect(errors).toBe(3); TestBed.inject(HttpTestingController).expectNone(() => true);
  });
});
