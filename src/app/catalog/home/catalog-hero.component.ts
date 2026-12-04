import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BehaviorSubject, EMPTY, switchMap, timer } from 'rxjs';

@Component({
    selector: 'app-catalog-hero', standalone: true,
    templateUrl: './catalog-hero.component.html', styleUrl: './catalog-hero.component.css'
})
export class CatalogHeroComponent {
    readonly colors = ['#870700', '#022b9a', '#1a1c1e', '#ff6601', '#ff6a01', '#232834', '#880801', '#870700', '#001994', '#880801', '#880700'];
    readonly slides = this.colors.map((color, index) => ({
        color,
        image: 'assets/Images_Banner/banner_img' + (index === 0 ? '' : ' ' + (index + 1)) + '.webp',
        label: 'Banner promocional ' + (index + 1)
    }));
    private readonly playback = new BehaviorSubject(true);
    private gesture?: { id: number; x: number; y: number };
    index = 0;
    playing = true;

    constructor() {
        this.playback.pipe(
            switchMap(playing => playing ? timer(7000, 7000) : EMPTY),
            takeUntilDestroyed(inject(DestroyRef))
        ).subscribe(() => this.index = (this.index + 1) % this.slides.length);
    }

    select(index: number): void {
        if (!Number.isInteger(index) || index < 0 || index >= this.slides.length) return;
        this.index = index;
        this.playback.next(this.playing);
    }

    toggle(): void {
        this.playing = !this.playing;
        this.playback.next(this.playing);
    }

    keydown(event: KeyboardEvent): void {
        if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        this.select((this.index + (event.key === 'ArrowLeft' ? -1 : 1) + this.slides.length) % this.slides.length);
    }

    startSwipe(event: PointerEvent): void {
        if (event.button !== 0 || event.target instanceof HTMLElement && event.target.closest('button')) return;
        this.gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
        if (event.currentTarget instanceof HTMLElement) event.currentTarget.setPointerCapture(event.pointerId);
    }

    finishSwipe(event: PointerEvent): void {
        const start = this.gesture;
        this.gesture = undefined;
        if (!start || start.id !== event.pointerId) return;
        const dx = event.clientX - start.x, dy = event.clientY - start.y;
        if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return;
        this.select((this.index + (dx < 0 ? 1 : -1) + this.slides.length) % this.slides.length);
    }

    cancelSwipe(): void {
        this.gesture = undefined;
    }
}
