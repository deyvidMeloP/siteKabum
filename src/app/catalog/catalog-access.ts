import { Component, InjectionToken, inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { createApiBaseUrl } from '../services/api-configuration';

export function localCatalogEnabled(config: { name: string; production: boolean; apiOrigin: string; catalogEnabled?: boolean }): boolean {
    try {
        createApiBaseUrl(config.apiOrigin);
        return !config.production && ['development', 'experimental'].includes(config.name)
            && config.catalogEnabled === true
            && ['localhost', '127.0.0.1', '[::1]'].includes(new URL(config.apiOrigin.trim()).hostname);
    } catch {
        return false;
    }
}

export const CATALOG_ENABLED = new InjectionToken<boolean>('CATALOG_ENABLED', {
    providedIn: 'root', factory: () => localCatalogEnabled(environment)
});
export const catalogEnabledGuard: CanMatchFn = () => inject(CATALOG_ENABLED) || inject(Router).createUrlTree(['/catalog-disabled']);

@Component({
    standalone: true,
    template: '<main style="padding:32px"><h1>Catálogo indisponível</h1><p>Esta distribuição não tem acesso ao catálogo. O catálogo está disponível somente na aplicação local configurada.</p></main>'
})
export class CatalogDisabledComponent {}
