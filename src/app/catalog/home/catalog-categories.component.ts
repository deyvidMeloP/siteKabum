import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CategoryNode } from '../catalog-contracts';
import { CatalogCarouselComponent } from '../shared/catalog-carousel.component';

@Component({
    selector: 'app-catalog-categories', standalone: true, imports: [RouterLink, CatalogCarouselComponent],
    template: `
        <section class="departments" aria-label="Departamentos">
            <header><h2><span aria-hidden="true">◆</span> DEPARTAMENTOS</h2><a routerLink="/catalog">EXPLORAR TODOS ›</a></header>
            @if (!nodes.length) { <p>Nenhuma categoria disponível.</p> }
            <ng-template #category let-node>
                <a class="category" routerLink="/catalog" [queryParams]="{categoryId: node.id}" [attr.data-category-id]="node.id">
                    @if (node.imageUrl && !failedImages.has(node.id)) { <img [src]="node.imageUrl" alt="" width="120" height="110" loading="lazy" (error)="failedImages.add(node.id)"> }
                    @else { <span class="category-symbol" aria-hidden="true">▦</span> }
                    <strong>{{ node.name }}</strong>
                </a>
            </ng-template>
            <app-catalog-carousel variant="categories" [items]="nodes" [itemTemplate]="category" label="Departamentos"></app-catalog-carousel>
        </section>`,
    styles: [`
        :host { display: block; min-width: 0; }
        .departments { padding: 24px; background: white; }
        header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
        h2 { margin: 0; font-size: 22px; font-weight: 800; color: #42464d; }
        h2 > span { color: #ff6500; margin-right: 12px; }
        header a { color: #d24f00; text-decoration: none; font-size: 12px; font-weight: 700; }
        .category { display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 18px 8px; text-align: center; text-decoration: none; color: #42464d; font-size: 13px; }
        img { max-width: 100%; object-fit: contain; }
        .category-symbol { display: grid; place-items: center; width: 110px; height: 110px; border-radius: 50%; background: #eef4fa; color: #0060b1; font-size: 60px; }
        a:focus-visible { outline: 3px solid #ff6500; }
        @media (max-width: 768px) { .departments { padding-inline: 10px; } h2 { font-size: 18px; } }
    `]
})
export class CatalogCategoriesComponent {
    @Input() nodes: CategoryNode[] = [];
    readonly failedImages = new Set<number>();
}
