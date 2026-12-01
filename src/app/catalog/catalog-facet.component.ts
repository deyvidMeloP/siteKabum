import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Facet, FilterState } from './catalog-contracts';
import { CatalogRangeComponent } from './catalog-range.component';
export type FacetToggle = {
    source: 'manufacturer';
    id: number;
} | {
    source: 'attribute';
    attributeId: number;
    id: number;
};
@Component({
    selector: 'app-catalog-facet', standalone: true, imports: [CatalogRangeComponent], template: `
 <fieldset [attr.data-facet]="facet.source === 'manufacturer' ? 'manufacturer' : facet.attributeId">
  <legend>{{ facet.name }}</legend>
  @if (facet.source === 'manufacturer' || facet.type === 'enum') {
    @for (option of facet.options; track option.id) {
      <label class="option"><input type="checkbox" [checked]="option.selected" [attr.data-option-id]="option.id" (change)="toggle(option.id)"><span>{{ option.label }}</span><small>{{ option.count }}</small></label>
    }
    @if (!facet.options.length) { <p class="empty-options">Nenhuma opção disponível.</p> }
    <button type="button" class="clear" (click)="cleared.emit()">Limpar {{ facet.name }}</button>
  } @else {
    <app-catalog-range [label]="facet.name" [unit]="facet.unit ?? ''" [minimum]="facet.minimum" [maximum]="facet.maximum" [selectedMinimum]="selectedRange?.min" [selectedMaximum]="selectedRange?.max" (applied)="rangeChanged.emit($event)"></app-catalog-range>
  }
 </fieldset>`, styles: [`
 fieldset{border:0;padding:0 0 22px;margin:0 0 22px;border-bottom:1px solid #e0e4ea;min-width:0}legend{font-size:15px;font-weight:700;color:#283f56;margin-bottom:13px}.option{display:flex;align-items:center;gap:8px;font-size:13px;line-height:1.5;padding:7px 0;cursor:pointer}.option input{width:17px;height:17px;accent-color:#005da8;margin:0;flex-shrink:0}.option span{flex:1;overflow-wrap:anywhere}.option small{color:#536477;background:#eef2f6;padding:1px 6px;border-radius:10px}.clear{background:none;border:0;color:#005da8;font:inherit;font-size:12px;padding:9px 0 0;cursor:pointer;text-decoration:underline}.empty-options{font-size:13px;color:#596574}input:focus-visible,button:focus-visible{outline:3px solid #ef7a26;outline-offset:3px}`]
})
export class CatalogFacetComponent {
    @Input({ required: true })
    facet!: Facet;
    @Input({ required: true })
    state!: FilterState;
    @Output()
    toggled = new EventEmitter<FacetToggle>();
    @Output()
    cleared = new EventEmitter<void>();
    @Output()
    rangeChanged = new EventEmitter<{
        min?: string;
        max?: string;
    } | undefined>();
    get selectedRange(): {
        min?: string;
        max?: string;
    } | undefined {
        return this.facet.source === 'attribute' ? this.state.numericRanges[this.facet.attributeId] : undefined;
    }
    toggle(id: number): void {
        this.toggled.emit(this.facet.source === 'manufacturer' ? { source: 'manufacturer', id } : {
            source: 'attribute', attributeId: this.facet.attributeId, id
        });
    }
}
