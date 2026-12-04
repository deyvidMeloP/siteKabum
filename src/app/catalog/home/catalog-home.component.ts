import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, startWith, switchMap } from 'rxjs';
import { CatalogApiService } from '../catalog-api.service';
import { CatalogHeroComponent } from './catalog-hero.component';
import { CatalogShowcaseComponent } from './catalog-showcase.component';
import { CatalogManufacturersComponent } from './catalog-manufacturers.component';
import { CatalogCategoriesComponent } from './catalog-categories.component';
import { loadCatalog } from './catalog-load';

@Component({
    selector: 'app-catalog-home', standalone: true,
    imports: [AsyncPipe, CatalogHeroComponent, CatalogShowcaseComponent, CatalogManufacturersComponent, CatalogCategoriesComponent],
    templateUrl: './catalog-home.component.html', styleUrl: './catalog-home.component.css'
})
export class CatalogHomeComponent {
    private readonly api = inject(CatalogApiService);
    private readonly refresh = new Subject<void>();
    readonly categories$ = this.refresh.pipe(
        startWith(undefined), switchMap(() => loadCatalog(this.api.categories())), takeUntilDestroyed()
    );
    readonly banners = {
        pair: [
            'https://cdn2.newtail.com.br/retail_media/ads/2024/10/22/c967138c3f383b395b3c9270fe8aaba7.raw.png',
            'https://cdn2.newtail.com.br/retail_media/ads/2024/10/28/d933c5b7d9536cb278ba84c42691dade.raw.png'
        ],
        wide: 'https://themes.kabum.com.br/banners/21729793280.png',
        departments: [
            'https://themes.kabum.com.br/conteudo/imagens/kbar/1729792692.png',
            'https://themes.kabum.com.br/conteudo/imagens/kbar/1730231935.png',
            'https://themes.kabum.com.br/conteudo/imagens/kbar/1720702105.png'
        ],
        footer: [
            'https://themes.kabum.com.br/conteudo/banner_footer/1706621166.png',
            'https://themes.kabum.com.br/conteudo/banner_footer/1718990187.png',
            'https://themes.kabum.com.br/conteudo/banner_footer/1705943107.png'
        ]
    };

    retryCategories(): void {
        this.refresh.next();
    }
}
