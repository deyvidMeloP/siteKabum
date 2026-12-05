import { NgFor, NgTemplateOutlet } from '@angular/common';
import { AfterRenderRef, AfterViewInit, ChangeDetectorRef, Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, Injector, Input, OnChanges, OnDestroy, TemplateRef, ViewChild, afterNextRender, inject } from '@angular/core';
import type { Swiper, SwiperOptions } from 'swiper/types';
import type { SwiperContainer } from 'swiper/element';
import { register } from 'swiper/element/bundle';

register();

@Component({
    selector: 'app-catalog-carousel',
    standalone: true,
    imports: [NgFor, NgTemplateOutlet],
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    templateUrl: './catalog-carousel.component.html',
    styleUrl: './catalog-carousel.component.css'
})
export class CatalogCarouselComponent<T> implements AfterViewInit, OnChanges, OnDestroy {
    @Input({ required: true }) items: readonly T[] = [];
    @Input({ required: true }) itemTemplate!: TemplateRef<{ $implicit: T }>;
    @Input({ required: true }) label = '';
    @Input() variant: 'products' | 'categories' | 'manufacturers' | 'chips' = 'products';
    @ViewChild('container') private container?: ElementRef<SwiperContainer>;
    private readonly injector = inject(Injector);
    private readonly changes = inject(ChangeDetectorRef);
    private render?: AfterRenderRef;
    private swiper?: Swiper;
    private destroyed = false;
    atStart = true;
    atEnd = true;

    ngAfterViewInit(): void {
        this.schedule();
    }

    ngOnChanges(): void {
        this.schedule();
    }

    private schedule(): void {
        if (this.destroyed) return;
        this.render?.destroy();
        this.render = afterNextRender(() => {
            this.render = undefined;
            const element = this.container?.nativeElement;
            if (this.destroyed || !element?.isConnected) return;
            if (!this.swiper || this.swiper.destroyed) {
                const options: SwiperOptions = {
                    slidesPerView: 'auto',
                    spaceBetween: 16,
                    loop: false,
                    speed: 350,
                    grabCursor: true,
                    simulateTouch: true,
                    allowTouchMove: true,
                    threshold: 8,
                    watchOverflow: true,
                    preventClicks: true,
                    preventClicksPropagation: true,
                    focusableElements: 'input, select, textarea, video, label',
                    a11y: { enabled: false },
                    on: {
                        slideChange: () => this.sync(),
                        resize: () => this.sync(),
                        lock: () => this.sync(),
                        unlock: () => this.sync()
                    }
                };
                Object.assign(element, options);
                element.initialize();
                this.swiper = element.swiper;
            }
            this.swiper.update();
            this.swiper.slideTo(0, 0);
            this.sync();
        }, { injector: this.injector });
    }

    private sync(): void {
        if (this.destroyed) return;
        this.atStart = !this.swiper || this.swiper.isLocked || this.swiper.isBeginning;
        this.atEnd = !this.swiper || this.swiper.isLocked || this.swiper.isEnd;
        this.changes.detectChanges();
    }

    move(direction: -1 | 1): void {
        if (this.destroyed || !this.swiper || this.swiper.destroyed) return;
        if (direction < 0) this.swiper.slidePrev();
        else this.swiper.slideNext();
        this.sync();
    }

    keydown(event: KeyboardEvent): void {
        if (event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        if (this.destroyed || !this.swiper || this.swiper.destroyed) return;
        if (event.key === 'Home') this.swiper.slideTo(0);
        else if (event.key === 'End') this.swiper.slideTo(this.items.length - 1);
        else this.move(event.key === 'ArrowLeft' ? -1 : 1);
    }

    reveal(event: FocusEvent): void {
        const target = event.target;
        if (this.destroyed || !(target instanceof HTMLElement) || !target.matches(':focus-visible') || !this.swiper || this.swiper.destroyed) return;
        const slide = target.closest('swiper-slide');
        if (!(slide instanceof HTMLElement)) return;
        const index = this.swiper.slides.indexOf(slide);
        if (index >= 0) this.swiper.slideTo(index, 0);
    }

    ngOnDestroy(): void {
        this.destroyed = true;
        this.render?.destroy();
        this.render = undefined;
        if (this.swiper && !this.swiper.destroyed) this.swiper.destroy(true, true);
        this.swiper = undefined;
    }
}
