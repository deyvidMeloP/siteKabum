import { NgModule } from '@angular/core';
import { RouterModule, Routes, UrlSerializer } from '@angular/router';
import { catalogEnabledGuard } from './catalog/catalog-access';
import { CatalogUrlSerializer } from './routing/catalog-route';

export const APP_ROUTES: Routes = [
  { path: 'catalog-disabled', loadComponent: () => import('./catalog/catalog-access').then(m => m.CatalogDisabledComponent) },
  { path: '', canMatch: [catalogEnabledGuard], loadChildren: () => import('./catalog/catalog.routes').then(m => m.CATALOG_ROUTES) }
];

@NgModule({
  imports: [RouterModule.forRoot(APP_ROUTES, { scrollPositionRestoration: 'enabled' })],
  exports: [RouterModule],
  providers: [{ provide: UrlSerializer, useClass: CatalogUrlSerializer }]
})
export class AppRoutingModule {}
