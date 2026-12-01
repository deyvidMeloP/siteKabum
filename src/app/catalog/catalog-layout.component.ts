import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
@Component({
    selector: 'app-catalog-layout', standalone: true, imports: [RouterLink, RouterOutlet], templateUrl: './catalog-layout.component.html', styleUrl: './catalog-layout.component.css'
})
export class CatalogLayoutComponent {
}
