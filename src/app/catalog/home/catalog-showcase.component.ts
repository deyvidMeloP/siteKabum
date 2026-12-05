import { AsyncPipe } from '@angular/common';
import { Component, Input, OnChanges, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Subject, shareReplay, startWith, switchMap } from 'rxjs';
import { CatalogApiService } from '../catalog-api.service';
import { CatalogCardComponent } from '../catalog-card.component';
import { CategoryNode } from '../catalog-contracts';
import { CatalogCarouselComponent } from '../shared/catalog-carousel.component';
import { CatalogCampaignClockComponent } from './catalog-campaign-clock.component';
import { loadCatalog } from './catalog-load';

@Component({
    selector: 'app-catalog-showcase', standalone: true,
    imports: [AsyncPipe, RouterLink, CatalogCardComponent, CatalogCarouselComponent, CatalogCampaignClockComponent],
    templateUrl: './catalog-showcase.component.html', styleUrl: './catalog-showcase.component.css'
})
export class CatalogShowcaseComponent implements OnChanges {
    @Input({ required: true }) collection = '';
    @Input({ required: true }) title = '';
    @Input() categories: CategoryNode[] = [];
    @Input() categoryControls = true;
    @Input() campaignClock = false;
    private readonly api = inject(CatalogApiService);
    private readonly refresh = new Subject<void>();
    selectedCategory: number | null = null;
    options: { id: number | null; name: string }[] = [];
    readonly view$ = this.refresh.pipe(
        startWith(undefined),
        switchMap(() => loadCatalog(this.api.showcase(this.collection, this.selectedCategory, 12))),
        takeUntilDestroyed(),
        shareReplay({ bufferSize: 1, refCount: true })
    );

    ngOnChanges(): void {
        this.options = [{ id: null, name: 'TODOS' }, ...this.categories.map(node => ({ id: node.id, name: node.name }))];
    }

    select(category: number | null): void {
        if (this.selectedCategory === category) return;
        this.selectedCategory = category;
        this.refresh.next();
    }

    retry(): void {
        this.refresh.next();
    }
}
