import { Routes } from '@angular/router';
import { CatalogLayoutComponent } from './catalog-layout.component';
import { CatalogPageComponent } from './catalog-page.component';
import { CatalogProductComponent } from './catalog-product.component';
import { CatalogHomeComponent } from './home/catalog-home.component';
export const CATALOG_ROUTES: Routes = [{
        path: '', component: CatalogLayoutComponent, children: [
            { path: '', component: CatalogPageComponent },
            { path: 'products/:id', component: CatalogProductComponent }
        ]
    }];
export const EXPERIMENTAL_HOME_ROUTES: Routes = [{
    path: '', component: CatalogLayoutComponent, children: [
        { path: 'home', component: CatalogHomeComponent },
        { path: 'catalog', children: CATALOG_ROUTES[0].children }
    ]
}];
