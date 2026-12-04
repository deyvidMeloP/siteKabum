import { Component, InjectionToken, inject } from '@angular/core';
import { CanMatchFn, Router, RouterLink } from '@angular/router';
import { environment } from '../../environments/environment';
export const EXPERIMENTAL_CATALOG = new InjectionToken<boolean>('EXPERIMENTAL_CATALOG', {
    providedIn: 'root',
    factory: () => {
        const config: {
            name: string;
            production: boolean;
            apiOrigin: string;
            catalogEnabled?: boolean;
        } = environment;
        try {
            return !config.production && config.name === 'experimental' && config.catalogEnabled === true && ['localhost', '127.0.0.1', '[::1]'].includes(new URL(config.apiOrigin).hostname);
        }
        catch {
            return false;
        }
    }
});
export const catalogEnabledGuard: CanMatchFn = () => inject(EXPERIMENTAL_CATALOG) || inject(Router).createUrlTree(['/catalog-disabled']);
export const experimentalHomeGuard: CanMatchFn = () => inject(EXPERIMENTAL_CATALOG);
@Component({
    standalone: true, imports: [RouterLink], template: '<main style="padding:32px"><h1>Catálogo experimental desativado</h1><p>Utilize a configuração experimental e a API local para acessar o novo catálogo.</p><a routerLink="/home">Voltar à Home</a></main>'
})
export class CatalogDisabledComponent {
}
