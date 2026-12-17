import { Component, Input, OnChanges } from '@angular/core';
import { CommercialTerms, InstallmentPlan, ProductCard } from '../catalog-contracts';
import { CatalogMoneyPipe } from '../catalog-money.pipe';
import { CatalogDecimalPipe } from '../product/catalog-decimal.pipe';

@Component({
    selector: 'app-catalog-prices', standalone: true, imports: [CatalogMoneyPipe, CatalogDecimalPipe],
    templateUrl: './catalog-prices.component.html', styleUrl: './catalog-prices.component.css'
})
export class CatalogPricesComponent implements OnChanges {
    @Input({ required: true }) product!: ProductCard;
    @Input() compact = false;
    selectedCount = 1;
    get terms(): CommercialTerms { return this.product.commercial; }
    get plan(): InstallmentPlan | undefined { return this.terms.card?.plans.find(plan => plan.count === this.selectedCount); }
    ngOnChanges(): void { this.selectedCount = this.terms.card?.plans.at(-1)?.count ?? 1; }
    selectPlan(value: string): void { this.selectedCount = this.terms.card?.plans.find(plan => String(plan.count) === value)?.count ?? 1; }
    get unavailable(): string {
        return { AVAILABLE: '', NO_PRICE: 'Condições indisponíveis: preço não informado.', ZERO_PRICE: 'Condições indisponíveis para preço zero.',
            OUT_OF_STOCK: 'Condições indisponíveis: produto sem estoque.', UNKNOWN_STOCK: 'Condições indisponíveis: estoque não informado.',
            DISABLED: 'Condições de pagamento indisponíveis.' }[this.terms.status];
    }
}
