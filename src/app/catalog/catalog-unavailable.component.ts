import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
    standalone: true, imports: [RouterLink],
    template: '<section style="padding:32px" role="status"><h1>{{ legacy ? "Link antigo indisponível" : "Página não encontrada" }}</h1><p>{{ legacy ? "Este endereço usava nomes do catálogo anterior. Encontre o produto ou a categoria pela busca atual." : "O endereço solicitado não existe." }}</p><a routerLink="/catalog">Abrir catálogo</a></section>'
})
export class CatalogUnavailableComponent {
    readonly legacy = inject(ActivatedRoute).snapshot.data['legacy'] === true;
}
