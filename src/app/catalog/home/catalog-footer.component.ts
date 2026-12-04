import { AsyncPipe, NgTemplateOutlet } from '@angular/common';
import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Subject, startWith, switchMap } from 'rxjs';
import { CatalogApiService } from '../catalog-api.service';
import { loadCatalog } from './catalog-load';

@Component({
    selector: 'app-catalog-footer', standalone: true, imports: [AsyncPipe, NgTemplateOutlet, RouterLink],
    templateUrl: './catalog-footer.component.html', styleUrl: './catalog-footer.component.css'
})
export class CatalogFooterComponent {
    private readonly api = inject(CatalogApiService);
    private readonly refresh = new Subject<void>();
    readonly categories$ = this.refresh.pipe(
        startWith(undefined), switchMap(() => loadCatalog(this.api.categories())), takeUntilDestroyed()
    );
    readonly groups = [
        { title: 'Novidades e Promoções', items: ['Seja Prime', 'Black Friday', 'Mega Maio', 'Julho Gamer', 'Pix', 'Oferta do dia', 'Gift Card KaBuM!', 'Super Máquina', 'Seleção Ninja', 'Tecnologia 5G', 'Venda no KaBuM!', 'Monte seu PC Gamer', 'Mulheres no Game', 'Cupons', 'Regulamentos'] },
        { title: 'Institucional', items: ['Sobre o KaBuM!', 'Políticas do Site e Marketplace', 'Políticas de Cookies', 'Políticas de Privacidade', 'Trabalhe Conosco', 'Código de Defesa do Consumidor', 'Exerça seus Direitos de Privacidade', 'Código de Conduta e Ética', 'Canal Confidencial', 'Segurança & Privacidade', 'Relatórios', 'FAQ - Orientações', 'Compra segura', 'Garantia Estendida e Roubo + Quebra Acidental'] },
        { title: 'Acessibilidade e Minha Conta', items: ['Acessibilidade', 'Meus Pedidos', 'Cadastrar ou Remover Newsletter', 'Baixe os aplicativos'] }
    ];
    readonly social = [
        { name: 'Facebook', url: 'https://www.facebook.com/kabum.com.br/' },
        { name: 'Instagram', url: 'https://www.instagram.com/kabum' },
        { name: 'Twitter', url: 'https://twitter.com/kabumcombr' },
        { name: 'YouTube', url: 'https://www.youtube.com/kabum' },
        { name: 'LinkedIn', url: 'https://www.linkedin.com/company/3060887/' },
        { name: 'TikTok', url: 'https://www.tiktok.com/@kabum' }
    ];

    retry(): void {
        this.refresh.next();
    }
}
