import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductCard } from './catalog-contracts';
import { CatalogQueryParams } from './catalog-query';
import { CatalogMoneyPipe } from './catalog-money.pipe';
@Component({
    selector: 'app-catalog-card', standalone: true, imports: [RouterLink, CatalogMoneyPipe], template: `
  <a class="card" [routerLink]="['/catalog/products', product.id]" [queryParams]="query" [attr.data-product-id]="product.id">
    @if (product.imageUrl) { <img [src]="product.imageUrl" [alt]="product.name" loading="lazy" width="240" height="180"> }
    @else { <div class="missing-image">Imagem indisponível</div> }
    <span class="maker">{{ product.manufacturer?.name }}</span>
    <h2>{{ product.name }}</h2>
    <strong class="price">{{ product.advertisedPrice.amount | catalogMoney }}</strong>
    <span class="cash">Preço principal à vista</span>
    <span class="availability">{{ product.availability === 'in-stock' ? 'Em estoque' : product.availability === 'out-of-stock' ? 'Indisponível' : 'Estoque não informado' }}</span>
    <span class="details">Ver detalhes <span aria-hidden="true">→</span></span>
  </a>`, styles: [`
  :host{display:block;min-width:0;height:100%}.card{display:flex;flex-direction:column;height:100%;box-sizing:border-box;gap:8px;padding:18px;background:white;border:1px solid #dce0e5;border-radius:8px;color:#242e3b;text-decoration:none;overflow-wrap:anywhere}.card:hover{border-color:#f26522;box-shadow:0 5px 16px #24334c13}.card:focus-visible{outline:3px solid #005da8;outline-offset:3px}img,.missing-image{width:100%;height:180px;object-fit:contain}.missing-image{display:grid;place-items:center;background:#f3f5f7;color:#596574}.maker,.cash,.availability{font-size:12px;color:#596574}h2{font-size:15px;line-height:1.5;font-weight:600;margin:0 0 12px;flex:1}.price{font-size:23px;color:#cc4b08;line-height:1.3}.details{margin-top:10px;font-weight:700;color:#005da8;font-size:13px}`]
})
export class CatalogCardComponent {
    @Input({ required: true })
    product!: ProductCard;
    @Input()
    query: CatalogQueryParams = {};
}
