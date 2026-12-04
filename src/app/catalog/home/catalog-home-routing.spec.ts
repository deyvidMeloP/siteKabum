import { ApplicationRef, Component } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Router, RouterOutlet } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { EXPERIMENTAL_HOME_ROUTES } from '../catalog.routes';
import { EXPERIMENTAL_CATALOG, experimentalHomeGuard } from '../catalog-access';
import { API_ORIGIN } from '../../services/api-configuration';
import { KabumServiceService } from '../../services/kabum-service.service';
import { exampleDetail, examplePage, exampleTree } from '../catalog-test-fixtures';

@Component({ standalone: true, imports: [RouterOutlet], template: '<router-outlet></router-outlet>' })
class RouteShellFixture {}
@Component({ standalone: true, template: '<p data-legacy-home>Home normal</p>' })
class NormalHomeFixture {}

describe('Layout compartilhado da Home experimental', () => {
    let fixture: ComponentFixture<RouteShellFixture>, http: HttpTestingController, router: Router;
    function setup(enabled: boolean): void {
        TestBed.configureTestingModule({ imports: [HttpClientTestingModule, RouterTestingModule.withRoutes([
            { path: '', canMatch: [experimentalHomeGuard], children: EXPERIMENTAL_HOME_ROUTES },
            { path: 'home', component: NormalHomeFixture }
        ])], providers: [
            { provide: EXPERIMENTAL_CATALOG, useValue: enabled },
            { provide: API_ORIGIN, useValue: 'http://kabum.test.invalid' },
            { provide: KabumServiceService, useValue: { accountant_Time1: () => '', offerTime1$: of('00D 00 : 00 : 00') } }
        ] });
        fixture = TestBed.createComponent(RouteShellFixture);
        TestBed.inject(ApplicationRef).attachView(fixture.componentRef.hostView);
        document.body.appendChild(fixture.nativeElement);
        http = TestBed.inject(HttpTestingController);
        router = TestBed.inject(Router);
    }
    function navigate(url: string): void {
        void router.navigateByUrl(url);
        tick();
        fixture.detectChanges();
    }
    function flushHome(): void {
        for (const request of http.match(request => request.method === 'GET')) {
            const key = request.request.url.split('/').pop()!;
            request.flush(key === 'categories' ? exampleTree : key === 'manufacturers' ? [] : {
                key, title: key, selection: key === 'most-visited' ? 'visits_desc' : 'editorial',
                categoryId: null, limit: 12, products: []
            });
        }
        fixture.detectChanges();
    }
    afterEach(() => { fixture?.destroy(); http?.verify(); });

    it('mantém Navbar e Footer entre Home, categoria, detalhe e retorno', fakeAsync(() => {
        setup(true);
        navigate('/home');
        flushHome();
        const navbar = fixture.nativeElement.querySelector('app-catalog-navbar');
        const footer = fixture.nativeElement.querySelector('app-catalog-footer');
        expect(navbar).toBeTruthy();
        expect(footer).toBeTruthy();
        navigate('/catalog?categoryId=110');
        http.expectOne(request => request.url.endsWith('/catalog/products')).flush(examplePage);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('app-catalog-navbar')).toBe(navbar);
        navigate('/catalog/products/1');
        http.expectOne(request => request.url.endsWith('/catalog/products/1')).flush(exampleDetail);
        http.expectOne(request => request.url.endsWith('/catalog/products/1/related')).flush([]);
        fixture.detectChanges();
        TestBed.inject(ApplicationRef).tick();
        tick();
        http.expectOne(request => request.method === 'POST').flush(null, { status: 204, statusText: 'No Content' });
        navigate('/home');
        flushHome();
        expect(fixture.nativeElement.querySelector('app-catalog-navbar')).toBe(navbar);
        expect(fixture.nativeElement.querySelector('app-catalog-footer')).toBe(footer);
        http.expectNone(request => request.url.endsWith('/categories') || request.method === 'POST');
        fixture.destroy();
    }));
    it('normal usa a Home legada sem adquirir metadados experimentais', fakeAsync(() => {
        setup(false);
        navigate('/home');
        expect(fixture.nativeElement.querySelector('[data-legacy-home]')).toBeTruthy();
        expect(fixture.nativeElement.querySelector('app-catalog-home')).toBeNull();
        http.expectNone(() => true);
    }));
    it('sair da Home cancela vitrines, preservando árvore compartilhada pendente', fakeAsync(() => {
        setup(true);
        navigate('/home');
        const tree = http.expectOne(request => request.url.endsWith('/categories'));
        const showcases = http.match(request => request.url.includes('/showcases/') || request.url.endsWith('/manufacturers'));
        expect(showcases.length).toBe(4);
        navigate('/catalog');
        expect(showcases.every(request => request.cancelled)).toBeTrue();
        expect(tree.cancelled).toBeFalse();
        tree.flush(exampleTree);
        http.expectOne(request => request.url.endsWith('/catalog/products')).flush(examplePage);
        fixture.detectChanges();
    }));
});
