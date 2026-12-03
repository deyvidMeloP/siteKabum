import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { A11yModule } from '@angular/cdk/a11y';
import { CatalogFilterStore } from './catalog-filter.store';
import { CatalogCardComponent } from './catalog-card.component';
import { CatalogTreeComponent } from './catalog-tree.component';
import { CatalogFacetComponent, FacetToggle } from './catalog-facet.component';
import { CatalogRangeComponent } from './catalog-range.component';
import { catalogQuery } from './catalog-query';
@Component({
    selector: 'app-catalog-page', standalone: true, imports: [CommonModule, FormsModule, RouterLink, A11yModule, CatalogCardComponent, CatalogTreeComponent, CatalogFacetComponent, CatalogRangeComponent], providers: [CatalogFilterStore], templateUrl: './catalog-page.component.html', styleUrl: './catalog-page.component.css'
})
export class CatalogPageComponent {
    readonly store = inject(CatalogFilterStore);
    readonly query = catalogQuery;
    readonly pageSizes = [12, 24, 48, 96];
    filtersOpen = false;
    isMobile = false;
    constructor() {
        inject(BreakpointObserver).observe('(max-width: 899px)').pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe(result => {
            this.isMobile = result.matches;
            if (!this.isMobile)
                this.filtersOpen = false;
        });
    }
    toggleFacet(value: FacetToggle): void {
        if (value.source === 'manufacturer')
            this.store.toggleManufacturer(value.id);
        else
            this.store.toggleOption(value.attributeId, value.id);
    }
    sort(event: Event): void {
        const value = this.selectValue(event);
        if (value === 'id' || value === 'price_asc' || value === 'price_desc' || value === 'visits_desc' || value === 'relevance')
            this.store.update(s => ({
                ...s, page: 0, sort: value
            }));
    }
    size(event: Event): void {
        const value = Number(this.selectValue(event));
        if (Number.isInteger(value) && value >= 1 && value <= 100)
            this.store.update(s => ({
                ...s, page: 0, size: value
            }));
    }
    availability(event: Event): void {
        const value = this.selectValue(event);
        const availability = value === 'in-stock' || value === 'out-of-stock' || value === 'unknown' ? value : undefined;
        this.store.update(s => ({
            ...s, page: 0, availability
        }));
    }
    descendants(event: Event): void {
        const checked = event.target instanceof HTMLInputElement && event.target.checked;
        this.store.update(s => ({
            ...s, page: 0, includeDescendants: checked
        }));
    }
    goToPage(page: number): void {
        this.store.update(s => ({ ...s, page }));
    }
    private selectValue(event: Event): string {
        return event.target instanceof HTMLSelectElement ? event.target.value : '';
    }
}
