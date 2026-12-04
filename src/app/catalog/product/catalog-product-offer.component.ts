import { Component, Input, OnChanges } from '@angular/core';
import { ProductCard } from '../catalog-contracts';
import { CatalogMoneyPipe } from '../catalog-money.pipe';
import { CatalogDecimalPipe } from './catalog-decimal.pipe';
@Component({
    selector: 'app-catalog-product-offer', standalone: true, imports: [CatalogMoneyPipe, CatalogDecimalPipe],
    templateUrl: './catalog-product-offer.component.html', styleUrl: './catalog-product-offer.component.css'
})
export class CatalogProductOfferComponent implements OnChanges {
    @Input({ required: true })
    product!: ProductCard;
    quantity = 0;
    get limit(): number { return this.product.stockQuantity ?? 0; }
    get discount(): string | null {
        const value = this.product.advertisedPrice.discountPercent;
        if (!this.product.advertisedPrice.amount || !value || !/^(?:[0-9]|[1-9][0-9])(?:\.[0-9]+)?$|^100(?:\.0+)?$/.test(value) || /^0(?:\.0+)?$/.test(value))
            return null;
        return value.replace(/(\.[0-9]*?)0+$/, '$1').replace(/\.$/, '');
    }
    ngOnChanges(): void { this.quantity = this.limit > 0 ? 1 : 0; }
    changeQuantity(direction: -1 | 1): void { this.quantity = Math.max(this.limit > 0 ? 1 : 0, Math.min(this.limit, this.quantity + direction)); }
}
