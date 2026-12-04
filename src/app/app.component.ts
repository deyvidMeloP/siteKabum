import { Component, OnInit, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { distinctUntilChanged, filter, map, shareReplay, startWith } from 'rxjs';
import { EXPERIMENTAL_CATALOG } from './catalog/catalog-access';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  readonly experimentalCatalog = inject(EXPERIMENTAL_CATALOG);
  private readonly router = inject(Router);
  readonly legacyChrome$ = this.router.events.pipe(
    filter(event => event instanceof NavigationEnd), startWith(null),
    map(() => !this.experimentalCatalog || this.router.navigated && !/^\/(?:home|catalog)(?:\/|[?#]|$)/.test(this.router.url)),
    distinctUntilChanged(), shareReplay({ bufferSize: 1, refCount: true })
  );
  title = 'site_venda'; 
  ngOnInit(): void {
    
  }
  
}
