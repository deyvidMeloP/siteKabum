import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { ProductCard } from '../catalog-contracts';
import { CatalogPricesComponent } from '../shared/catalog-prices.component';
import { CatalogDecimalPipe } from './catalog-decimal.pipe';
@Component({
    selector: 'app-catalog-product-offer', standalone: true, imports: [CatalogPricesComponent, CatalogDecimalPipe],
    templateUrl: './catalog-product-offer.component.html', styleUrl: './catalog-product-offer.component.css'
})
export class CatalogProductOfferComponent implements OnChanges {
    @Input({ required: true })
    product!: ProductCard;
    @Output() addToCart = new EventEmitter<number>();
    quantity = 0;
    get limit(): number { return Math.min(99, this.product.stockQuantity ?? 0); }
    get discount(): string | null { return this.product.commercial.discountPercent; }
    ngOnChanges(): void { this.quantity = this.limit > 0 ? 1 : 0; }
    changeQuantity(direction: -1 | 1): void { this.quantity = Math.max(this.limit > 0 ? 1 : 0, Math.min(this.limit, this.quantity + direction)); }
}
