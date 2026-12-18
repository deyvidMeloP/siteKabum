import { CatalogCartComponent } from './cart/catalog-cart.component';
import { Routes, UrlMatcher } from '@angular/router';
import { CatalogLayoutComponent } from './catalog-layout.component';
import { CatalogPageComponent } from './catalog-page.component';
import { CatalogProductComponent } from './catalog-product.component';
import { CatalogHomeComponent } from './home/catalog-home.component';
import { CatalogUnavailableComponent } from './catalog-unavailable.component';

export const legacyCatalogMatcher: UrlMatcher = segments => ['Filter', 'Product'].includes(segments[0]?.path)
    ? { consumed: segments } : null;

export const CATALOG_ROUTES: Routes = [{
    path: '', component: CatalogLayoutComponent, children: [
        { path: '', redirectTo: 'home', pathMatch: 'full' },
        { path: 'home', component: CatalogHomeComponent },
        { path: 'catalog', component: CatalogPageComponent },
        { path: 'cart', component: CatalogCartComponent },
        { path: 'catalog/products/:id', component: CatalogProductComponent },
        { matcher: legacyCatalogMatcher, component: CatalogUnavailableComponent, data: { legacy: true } },
        { path: '**', component: CatalogUnavailableComponent }
    ]
}];
