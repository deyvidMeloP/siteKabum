import { ApplicationRef, Component, ElementRef, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { CatalogCarouselComponent } from './catalog-carousel.component';

@Component({ standalone: true, imports: [CatalogCarouselComponent], template: `
    <ng-template #item let-value><a [href]="'/catalog/products/' + value">Produto {{ value }}</a></ng-template>
    <app-catalog-carousel [items]="items" [itemTemplate]="item" label="Produtos da Home"></app-catalog-carousel>` })
class CarouselFixture {
    items = [1, 2, 3];
    @ViewChild(CatalogCarouselComponent) carousel!: CatalogCarouselComponent<number>;
}

describe('Recursos locais do carrossel compartilhado', () => {
    let fixture: ComponentFixture<CarouselFixture>;
    let prototype: object;
    let original: PropertyDescriptor | undefined;
    let options: Record<string, unknown>[];
    let instances: {
        destroyed: boolean; isLocked: boolean; isBeginning: boolean; isEnd: boolean; slides: HTMLElement[];
        update: jasmine.Spy; slideTo: jasmine.Spy; slidePrev: jasmine.Spy; slideNext: jasmine.Spy; destroy: jasmine.Spy;
    }[];
    beforeEach(() => {
        instances = []; options = [];
        prototype = customElements.get('swiper-container')?.prototype ?? HTMLElement.prototype;
        original = Object.getOwnPropertyDescriptor(prototype, 'initialize');
        Object.defineProperty(prototype, 'initialize', { configurable: true, value: function(this: HTMLElement & { swiper: unknown }) {
            options.push(Object.fromEntries(['simulateTouch', 'allowTouchMove', 'loop', 'threshold', 'a11y', 'focusableElements'].map(key => [key, Reflect.get(this, key)])));
            const instance = {
                destroyed: false, isLocked: false, isBeginning: true, isEnd: false, slides: Array.from(this.children).filter((node): node is HTMLElement => node instanceof HTMLElement),
                update: jasmine.createSpy('update'), slideTo: jasmine.createSpy('slideTo'), slidePrev: jasmine.createSpy('slidePrev'), slideNext: jasmine.createSpy('slideNext'), destroy: jasmine.createSpy('destroy')
            };
            instance.destroy.and.callFake(() => instance.destroyed = true);
            instances.push(instance); this.swiper = instance;
        } });
    });
    afterEach(() => {
        fixture?.destroy();
        if (original) Object.defineProperty(prototype, 'initialize', original);
        else Reflect.deleteProperty(prototype, 'initialize');
    });
    function create(): void {
        fixture = TestBed.createComponent(CarouselFixture);
        document.body.appendChild(fixture.nativeElement);
        TestBed.inject(ApplicationRef).attachView(fixture.componentRef.hostView);
        fixture.detectChanges(); TestBed.inject(ApplicationRef).tick(); tick(); fixture.detectChanges();
    }
    it('inicializa somente o elemento local depois de renderizar os slides', fakeAsync(() => {
        const outside = document.createElement('div'); outside.className = 'swiper'; document.body.appendChild(outside);
        create();
        expect(instances.length).toBe(1);
        expect(instances[0].slides.length).toBe(3);
        expect(Reflect.get(outside, 'swiper')).toBeUndefined();
        outside.remove();
    }));
    it('ativa mouse e toque também para chips, sem loop ou handlers A11y redundantes', fakeAsync(() => {
        create();
        expect(options[0]['simulateTouch']).toBeTrue();
        expect(options[0]['allowTouchMove']).toBeTrue();
        expect(options[0]['loop']).toBeFalse();
        expect(options[0]['a11y']).toEqual({ enabled: false });
        expect(String(options[0]['focusableElements'])).not.toContain('button');
    }));
    it('reutiliza instância e atualiza conteúdo tardio sem duplicar inicialização', fakeAsync(() => {
        create();
        fixture.componentInstance.items = [1,2,3,4,5];
        fixture.detectChanges(); TestBed.inject(ApplicationRef).tick(); tick();
        expect(instances.length).toBe(1);
        expect(instances[0].update).toHaveBeenCalledTimes(2);
    }));
    it('controles nativos e teclado usam a instância atual', fakeAsync(() => {
        create();
        fixture.componentInstance.carousel.move(1);
        fixture.componentInstance.carousel.move(-1);
        fixture.componentInstance.carousel.keydown(new KeyboardEvent('keydown', { key: 'End' }));
        expect(instances[0].slideNext).toHaveBeenCalledTimes(1);
        expect(instances[0].slidePrev).toHaveBeenCalledTimes(1);
        expect(instances[0].slideTo).toHaveBeenCalledWith(2);
    }));
    it('libera instância e impede efeitos depois da destruição', fakeAsync(() => {
        create();
        const component = fixture.componentInstance.carousel;
        fixture.destroy();
        expect(instances[0].destroyed).toBeTrue();
        component.move(1); component.keydown(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
        expect(instances[0].slideNext).not.toHaveBeenCalled();
    }));
    it('cancela inicialização retida quando a view é destruída antes do próximo render', fakeAsync(() => {
        const pending = TestBed.createComponent(CatalogCarouselComponent<number>);
        pending.componentInstance.ngOnChanges();
        pending.destroy();
        TestBed.inject(ApplicationRef).tick(); tick();
        expect(instances.length).toBe(0);
    }));
    it('não bloqueia teclado modificado ou teclas de edição', fakeAsync(() => {
        create();
        fixture.componentInstance.carousel.keydown(new KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true }));
        fixture.componentInstance.carousel.keydown(new KeyboardEvent('keydown', { key: 'Tab' }));
        expect(instances[0].slideNext).not.toHaveBeenCalled();
    }));
});
