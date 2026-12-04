import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { CatalogNavbarComponent } from './catalog-navbar.component';
import { CatalogFooterComponent } from './home/catalog-footer.component';
@Component({
    selector: 'app-catalog-layout', standalone: true, imports: [RouterLink, RouterOutlet, CatalogNavbarComponent, CatalogFooterComponent], templateUrl: './catalog-layout.component.html', styleUrl: './catalog-layout.component.css'
})
export class CatalogLayoutComponent {
}
