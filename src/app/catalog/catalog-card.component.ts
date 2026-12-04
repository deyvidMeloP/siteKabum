import { Component, Input, OnChanges } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductCard } from './catalog-contracts';
import { CatalogQueryParams } from './catalog-query';
import { CatalogMoneyPipe } from './catalog-money.pipe';
@Component({
    selector: 'app-catalog-card', standalone: true, imports: [RouterLink, CatalogMoneyPipe], template: `
  <a class="card" [class.home-card]="variant === 'home'" [routerLink]="['/catalog/products', product.id]" [queryParams]="query" [attr.data-product-id]="product.id">
    @if (product.imageUrl && !imageFailed) { <img [src]="product.imageUrl" [alt]="product.name" (error)="imageFailed = true" loading="lazy" width="240" height="180"> }
    @else { <div class="missing-image">Imagem indisponível</div> }
    <span class="maker">{{ product.manufacturer?.name }}</span>
    <h2>{{ product.name }}</h2>
    <strong class="price">{{ product.advertisedPrice.amount | catalogMoney }}</strong>
    <span class="cash">Preço principal à vista</span>
    <span class="availability">{{ product.availability === 'in-stock' ? 'Em estoque' : product.availability === 'out-of-stock' ? 'Indisponível' : 'Estoque não informado' }}</span>
    <span class="details">Ver detalhes <span aria-hidden="true">→</span></span>
  </a>`, styles: [`
  :host{display:block;min-width:0;height:100%}.card{display:flex;flex-direction:column;height:100%;box-sizing:border-box;gap:8px;padding:18px;background:white;border:1px solid #dce0e5;border-radius:8px;color:#242e3b;text-decoration:none;overflow-wrap:anywhere}.card:hover{border-color:#f26522;box-shadow:0 5px 16px #24334c13}.card:focus-visible{outline:3px solid #005da8;outline-offset:3px}img,.missing-image{width:100%;height:180px;object-fit:contain}.missing-image{display:grid;place-items:center;background:#f3f5f7;color:#596574}.maker,.cash,.availability{font-size:12px;color:#596574}h2{font-size:15px;line-height:1.5;font-weight:600;margin:0 0 12px;flex:1}.price{font-size:23px;color:#cc4b08;line-height:1.3}.details{margin-top:10px;font-weight:700;color:#005da8;font-size:13px}
  .home-card { min-height: 400px; border-color: transparent; border-radius: 5px; }
  .home-card .price { color: #ff6500; font-size: 24px; }
  .home-card .details { display: block; padding: 10px; text-align: center; color: #d24f00; border: 1px solid #ff6500; border-radius: 4px; }
  .home-card:hover .details { color: white; background: #ff6500; }
  .home-card h2 { font-size: 14px; line-height: 1.4; }
  @media (max-width: 768px) { .home-card { min-height: 350px; } .home-card img, .home-card .missing-image { height: 130px; } }
  `]
})
export class CatalogCardComponent implements OnChanges {
    @Input({ required: true })
    product!: ProductCard;
    @Input()
    query: CatalogQueryParams = {};
    @Input() variant: 'catalog' | 'home' = 'catalog';
    imageFailed = false;

    ngOnChanges(): void {
        this.imageFailed = false;
    }
}
