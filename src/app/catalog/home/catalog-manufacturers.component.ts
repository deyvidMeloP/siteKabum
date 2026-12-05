import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Subject, startWith, switchMap } from 'rxjs';
import { CatalogApiService } from '../catalog-api.service';
import { CatalogCarouselComponent } from '../shared/catalog-carousel.component';
import { loadCatalog } from './catalog-load';

@Component({
    selector: 'app-catalog-manufacturers', standalone: true,
    imports: [AsyncPipe, RouterLink, CatalogCarouselComponent],
    template: `
        <section aria-label="Fabricantes" class="manufacturers">
            <h2><span aria-hidden="true">◆</span> ENCONTRE SUA MARCA</h2>
            @if (view$ | async; as view) {
                @if (view.status === 'loading') { <p role="status">Carregando fabricantes…</p> }
                @if (view.status === 'error') { <p>{{ view.error }}</p><button type="button" (click)="retry()">Tentar carregar fabricantes novamente</button> }
                @if (view.data; as manufacturers) {
                    @if (!manufacturers.length) { <p>Nenhum fabricante disponível.</p> }
                    <ng-template #manufacturer let-maker>
                        <a routerLink="/catalog" [queryParams]="{manufacturerId: maker.id}" [attr.data-manufacturer-id]="maker.id">
                            @if (maker.logoUrl && !failedLogos.has(maker.id)) { <img [src]="maker.logoUrl" alt="" width="140" height="70" loading="lazy" (error)="failedLogos.add(maker.id)"> }
                            <strong>{{ maker.name }}</strong><span>VER PRODUTOS ›</span>
                        </a>
                    </ng-template>
                    <app-catalog-carousel variant="manufacturers" [items]="manufacturers" [itemTemplate]="manufacturer" label="Fabricantes"></app-catalog-carousel>
                }
            }
        </section>`,
    styles: [`
        :host { display: block; min-width: 0; }
        .manufacturers { padding: 26px 24px; }
        h2 { font-size: 22px; font-weight: 800; color: #42464d; margin: 0 0 20px; }
        h2 > span { color: #ff6500; margin-right: 12px; }
        a { display: flex; min-height: 155px; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 16px; background: white; border: 1px solid #e1e5ea; border-radius: 5px; text-decoration: none; color: #42464d; text-align: center; }
        img { max-width: 100%; object-fit: contain; }
        a span { font-size: 11px; color: #d24f00; font-weight: 700; }
        a:focus-visible { outline: 3px solid #0060b1; }
        button { background: #0060b1; color: white; border: 0; border-radius: 5px; padding: 12px; cursor: pointer; }
        @media (max-width: 768px) { .manufacturers { padding-inline: 10px; } h2 { font-size: 18px; } }
    `]
})
export class CatalogManufacturersComponent {
    private readonly api = inject(CatalogApiService);
    private readonly refresh = new Subject<void>();
    readonly failedLogos = new Set<number>();
    readonly view$ = this.refresh.pipe(
        startWith(undefined),
        switchMap(() => loadCatalog(this.api.manufacturers())),
        takeUntilDestroyed()
    );

    retry(): void {
        this.failedLogos.clear();
        this.refresh.next();
    }
}
