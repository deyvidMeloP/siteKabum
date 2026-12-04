import { NgModule } from '@angular/core';
import { catalogEnabledGuard, experimentalHomeGuard } from './catalog/catalog-access';
import { RouterModule, Routes, UrlSerializer } from '@angular/router';
import { CatalogUrlSerializer } from './routing/catalog-route';
import { HomeComponent } from './components/home/home.component';
import { ProductMainComponent } from './components/product_Page/product-main/product-main.component';
import { ProductFilterComponent } from './components/product-filter/product-filter.component';

const routes: Routes = [
  { path: 'catalog-disabled', loadComponent: () => import('./catalog/catalog-access').then(m => m.CatalogDisabledComponent) },
  { path: '', canMatch: [experimentalHomeGuard], loadChildren: () => import('./catalog/catalog.routes').then(m => m.EXPERIMENTAL_HOME_ROUTES) },
  { path: 'catalog', canMatch: [catalogEnabledGuard], loadChildren: () => import('./catalog/catalog.routes').then(m => m.CATALOG_ROUTES) },
  { path: '', redirectTo: '/home', pathMatch: 'full' }, // Redirecionamento da rota vazia para 'home'
  { path: 'home', component: HomeComponent },
  { path: 'Product', component: ProductMainComponent},
  { path: 'Product/:productName', component: ProductMainComponent },
  { path: 'Filter', component: ProductFilterComponent},
  { path: 'Filter/:filterName', component: ProductFilterComponent},
  {path: 'Filter/:filterName/:subsectionName', component: ProductFilterComponent},
  {path: 'Filter/:filterName/:subsectionName/:parentName', component: ProductFilterComponent}
  
];


@NgModule({
  imports: [RouterModule.forRoot(routes, { scrollPositionRestoration: 'enabled' })],
  exports: [RouterModule],
  providers: [{ provide: UrlSerializer, useClass: CatalogUrlSerializer }]
})
export class AppRoutingModule { }
