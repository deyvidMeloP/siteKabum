import { ApplicationRef } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ActivatedRoute, NavigationCancel, NavigationEnd, NavigationStart, Router, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { BehaviorSubject, Subject } from 'rxjs';
import { CatalogProductComponent } from './catalog-product.component';
import { EXPERIMENTAL_CATALOG } from './catalog-access';
import { API_ORIGIN } from '../services/api-configuration';
import { exampleDetail } from './catalog-test-fixtures';
describe('Abertura e ciclo de vida do detalhe por ID', () => {
    let fixture: ComponentFixture<CatalogProductComponent>, http: HttpTestingController;
    let params: BehaviorSubject<ReturnType<typeof convertToParamMap>>, query: BehaviorSubject<ReturnType<typeof convertToParamMap>>, events: Subject<unknown>;
    let pending: object | null;
    const base = 'http://kabum.test.invalid/api';
    beforeEach(() => {
        params = new BehaviorSubject(convertToParamMap({ id: '1' }));
        query = new BehaviorSubject(convertToParamMap({ categoryId: '110' }));
        events = new Subject();
        pending = null;
        TestBed.configureTestingModule({ imports: [CatalogProductComponent, HttpClientTestingModule, RouterTestingModule], providers: [{ provide: EXPERIMENTAL_CATALOG, useValue: true }, { provide: API_ORIGIN, useValue: 'http://kabum.test.invalid' }, { provide: ActivatedRoute, useValue: { paramMap: params, queryParamMap: query } }] });
        TestBed.overrideComponent(CatalogProductComponent, { set: { template: '@if (view$ | async; as view) { @if (view.product.detail; as detail) { <article #detailRoot>{{detail.product.name}}</article> } }' } });
        const router = TestBed.inject(Router);
        Object.defineProperty(router, 'events', { get: () => events });
        spyOn(router, 'getCurrentNavigation').and.callFake(() => pending as ReturnType<Router['getCurrentNavigation']>);
        fixture = TestBed.createComponent(CatalogProductComponent);
        TestBed.inject(ApplicationRef).attachView(fixture.componentRef.hostView);
        document.body.appendChild(fixture.nativeElement);
        http = TestBed.inject(HttpTestingController);
        fixture.detectChanges();
    });
    afterEach(() => {
        fixture.destroy();
        http.verify();
    });
    function load(id = 1): void {
        const detail = structuredClone(exampleDetail);
        detail.product.id = id;
        http.expectOne(base + '/catalog/products/' + id).flush(detail);
        http.expectOne(base + '/catalog/products/' + id + '/related').flush([]);
    }
    function render(): void {
        fixture.detectChanges();
        TestBed.inject(ApplicationRef).tick();
        tick();
    }
    function visit(id = 1): void {
        const req = http.expectOne(base + '/products/' + id + '/visits');
        expect(req.request.body).toBeNull();
        req.flush(null, { status: 204, statusText: 'No Content' });
        http.expectNone(r => r.method === 'POST');
    }
    it('registra uma tentativa somente após detalhe válido renderizado', fakeAsync(() => {
        load();
        http.expectNone(r => r.method === 'POST');
        render();
        visit();
        render();
        http.expectNone(r => r.method === 'POST');
    }));
    it('não registra produto inexistente', fakeAsync(() => {
        http.expectOne(base + '/catalog/products/1').flush({}, { status: 404, statusText: 'Not Found' });
        render();
        http.expectNone(r => r.method === 'POST');
    }));
    it('permite recuperação da consulta sem duplicar visitas', fakeAsync(() => {
        http.expectOne(base + '/catalog/products/1').flush({}, { status: 500, statusText: 'Error' });
        render();
        fixture.componentInstance.retry();
        load();
        render();
        visit();
        fixture.componentInstance.retry();
        load();
        render();
        http.expectNone(r => r.method === 'POST');
    }));
    it('cancela produto anterior durante navegação rápida', fakeAsync(() => {
        const first = http.expectOne(base + '/catalog/products/1');
        params.next(convertToParamMap({ id: '21' }));
        expect(first.cancelled).toBeTrue();
        load(21);
        render();
        visit(21);
    }));
    it('descarta render anterior quando o ID muda', fakeAsync(() => {
        load();
        params.next(convertToParamMap({ id: '21' }));
        load(21);
        render();
        visit(21);
        http.expectNone(base + '/products/1/visits');
    }));
    it('cancela HTTP ao destruir a view', fakeAsync(() => {
        const req = http.expectOne(base + '/catalog/products/1');
        fixture.destroy();
        expect(req.cancelled).toBeTrue();
        TestBed.inject(ApplicationRef).tick();
        tick();
        http.expectNone(r => r.method === 'POST');
    }));
    it('cancela callback pendente durante destruição', fakeAsync(() => {
        load();
        fixture.destroy();
        TestBed.inject(ApplicationRef).tick();
        tick();
        http.expectNone(r => r.method === 'POST');
    }));
    it('não duplica com query params ou eventos de navegação', fakeAsync(() => {
        load();
        render();
        visit();
        query.next(convertToParamMap({ categoryId: '120' }));
        events.next(new NavigationEnd(1, '/catalog/products/1', '/catalog/products/1'));
        render();
        http.expectNone(r => r.method === 'POST');
    }));
    it('aguarda o término de navegação concorrente', fakeAsync(() => {
        pending = {};
        events.next(new NavigationStart(1, '/catalog/products/1'));
        load();
        render();
        http.expectNone(r => r.method === 'POST');
        pending = null;
        events.next(new NavigationEnd(1, '/catalog/products/1', '/catalog/products/1'));
        render();
        visit();
    }));
    it('retoma detalhe preservado após cancelamento', fakeAsync(() => {
        pending = {};
        events.next(new NavigationStart(1, '/outro'));
        load();
        render();
        pending = null;
        events.next(new NavigationCancel(1, '/outro', 'cancelada'));
        render();
        visit();
    }));
    it('preserva tentativa iniciada depois de destruir a view', fakeAsync(() => {
        load();
        render();
        const req = http.expectOne(base + '/products/1/visits');
        fixture.destroy();
        expect(req.cancelled).toBeFalse();
        req.flush(null, { status: 204, statusText: 'No Content' });
    }));
    it('não repete incremento que falhou', fakeAsync(() => {
        load();
        render();
        http.expectOne(base + '/products/1/visits').flush({}, { status: 500, statusText: 'Error' });
        events.next(new NavigationEnd(2, '/catalog/products/1', '/catalog/products/1'));
        render();
        http.expectNone(r => r.method === 'POST');
    }));
    it('rejeita identidade diferente da solicitada', fakeAsync(() => {
        const detail = structuredClone(exampleDetail);
        detail.product.id = 21;
        http.expectOne(base + '/catalog/products/1').flush(detail);
        render();
        http.expectNone(r => r.method === 'POST');
    }));
    it('não envia consultas para ID inválido', fakeAsync(() => {
        http.expectOne(base + '/catalog/products/1');
        params.next(convertToParamMap({ id: 'abc' }));
        render();
        http.expectNone(r => r.method === 'POST');
        http.expectNone(base + '/catalog/products/abc');
    }));
});
