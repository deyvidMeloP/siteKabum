import { Routes } from '@angular/router';
import { CatalogLayoutComponent } from './catalog-layout.component';
import { CatalogPageComponent } from './catalog-page.component';
import { CatalogProductComponent } from './catalog-product.component';
export const CATALOG_ROUTES: Routes = [{
        path: '', component: CatalogLayoutComponent, children: [
            { path: '', component: CatalogPageComponent },
            { path: 'products/:id', component: CatalogProductComponent }
        ]
    }];
