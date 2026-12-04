import { Component, ElementRef, Input, OnChanges, OnDestroy, ViewChild, inject } from '@angular/core';
import { ScrollStrategyOptions } from '@angular/cdk/overlay';
import { ProductImage } from '../catalog-contracts';
type Frame = {
    image: ProductImage;
    failed: boolean;
    loaded: boolean;
};
@Component({
    selector: 'app-catalog-gallery', standalone: true,
    templateUrl: './catalog-gallery.component.html', styleUrl: './catalog-gallery.component.css'
})
export class CatalogGalleryComponent implements OnChanges, OnDestroy {
    @Input({ required: true })
    productId = 0;
    @Input({ required: true })
    name = '';
    @Input({ required: true })
    images: readonly ProductImage[] = [];
    @ViewChild('expand')
    private expand?: ElementRef<HTMLButtonElement>;
    @ViewChild('galleryRoot', { static: true })
    private galleryRoot!: ElementRef<HTMLElement>;
    @ViewChild('viewer', { static: true })
    private viewer!: ElementRef<HTMLDialogElement>;
    private readonly scroll = inject(ScrollStrategyOptions).block();
    private trigger?: HTMLElement;
    private opened = false;
    private gesture?: {
        id: number;
        x: number;
        y: number;
    };
    private suppressClick = false;
    frames: Frame[] = [];
    selected = 0;
    zoomed = false;
    get current(): Frame | undefined { return this.frames[this.selected]; }
    ngOnChanges(): void {
        this.close(false);
        this.zoomed = false;
        const seen = new Set<string>();
        this.frames = this.images.filter(image => {
            if (!image.url.trim() || seen.has(image.url))
                return false;
            seen.add(image.url);
            return true;
        }).map(image => ({ image, failed: false, loaded: false }));
        this.selected = 0;
        this.gesture = undefined;
        this.suppressClick = false;
    }
    select(index: number): void {
        if (index < 0 || index >= this.frames.length)
            return;
        this.selected = index;
        this.zoomed = false;
    }
    move(direction: -1 | 1): void { this.select(this.selected + direction); }
    imageState(frame: Frame, loaded: boolean): void {
        if (!this.frames.includes(frame))
            return;
        if (loaded)
            frame.loaded = true;
        else
            frame.failed = true;
    }
    keydown(event: KeyboardEvent): void {
        if (event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key))
            return;
        event.preventDefault();
        if (event.key === 'Home')
            this.select(0);
        else if (event.key === 'End')
            this.select(this.frames.length - 1);
        else
            this.move(event.key === 'ArrowLeft' ? -1 : 1);
    }
    pointerStart(event: PointerEvent): void {
        if (!event.isPrimary || event.button !== 0)
            return;
        this.gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
        this.suppressClick = false;
        (event.target as HTMLElement).setPointerCapture(event.pointerId);
    }
    pointerEnd(event: PointerEvent): void {
        const start = this.gesture;
        this.gesture = undefined;
        if (!start || start.id !== event.pointerId)
            return;
        const dx = event.clientX - start.x, dy = event.clientY - start.y;
        if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
            this.suppressClick = true;
            this.move(dx < 0 ? 1 : -1);
        }
    }
    cancelGesture(): void { this.gesture = undefined; }
    open(trigger: HTMLElement, event?: MouseEvent): void {
        const suppressed = this.suppressClick && event?.detail !== 0;
        this.suppressClick = false;
        if (suppressed)
            return;
        if (!this.current || this.current.failed || this.viewer.nativeElement.open)
            return;
        this.trigger = trigger;
        this.opened = true;
        this.zoomed = false;
        this.scroll.enable();
        this.viewer.nativeElement.showModal();
    }
    close(restoreFocus = true): void {
        if (!restoreFocus)
            this.trigger = undefined;
        if (this.viewer?.nativeElement.open)
            this.viewer.nativeElement.close();
        this.finishClose();
    }
    finishClose(): void {
        if (this.viewer?.nativeElement.open || !this.opened)
            return;
        this.opened = false;
        this.zoomed = false;
        this.scroll.disable();
        if (this.trigger) {
            if (this.trigger.isConnected)
                this.trigger.focus();
            else
                (this.expand?.nativeElement ?? this.galleryRoot.nativeElement).focus();
        }
        this.trigger = undefined;
    }
    dismiss(event: MouseEvent): void { if (event.target === this.viewer.nativeElement)
        this.close(); }
    ngOnDestroy(): void {
        this.close(false);
        this.scroll.disable();
        this.gesture = undefined;
        this.frames = [];
    }
}
