# Home experimental

Execute a configuração experimental e abra `/home`, com o backend local e o laboratório 5434 autorizados em CATALOGO-EXPERIMENTAL.md. Development e experimental usam somente o layout novo; production mostra indisponibilidade sem HTTP. Não há fallback entre APIs nem autorização de deploy.

Home, catálogo e detalhe compartilham CatalogLayout, CatalogNavbar e um único Footer. O Router controla o histórico e a restauração de scroll. Modal e busca continuam nos componentes existentes; a Home não emite comandos globais de visibilidade ou cor.

## Apresentação e dados

- CatalogHero mantém os onze arquivos locais e cores, seleção, pausa, teclado, gesto horizontal e avanço a cada sete segundos. O timer RxJS é encerrado na destruição. Banners não prometem destinos comerciais inexistentes.
- CatalogShowcase separa as coleções editoriais #SEGUE A CALL/DESTAQUE NINJA do ranking MAIS VISITADOS. O backend seleciona por ID, publicação, visibilidade e ordem; o cliente não adquire nem refiltra a coleção integral. Cada vitrine tem loading, erro/retry, vazio e cancelamento independentes.
- CatalogCategories apresenta os nós raiz da árvore compartilhada. Footer e menu oferecem os demais níveis por ID. CatalogManufacturers recebe uma lista limitada da entidade relacional, sem extrair marcas dos produtos.
- CatalogCarousel usa referências locais, afterNextRender cancelável, uma instância por view e destruição explícita. Setas e seleção são botões/links nativos. Mouse e toque ficam habilitados também nas categorias; teclado reposiciona itens focados. Não há seletor global, timeout de inicialização ou listener manual.
- CatalogCard reutiliza o DTO, a formatação decimal e os links por ID, com uma variante visual da Home. Nulo é preço indisponível; imagens ausentes/quebradas têm fallback. Não são calculadas regras Prime, cartão, parcelamento ou frete.
- CatalogCampaignClock usa CampaignClockService, extraído do primeiro contador compartilhado. Prazo expirado mostra Campanha encerrada. Nenhuma data foi alterada e não há intervalo por produto. O serviço não possui transporte HTTP, estado de filtros, comandos ou datas dos antigos relógios 2/3.

A primeira Home realiza cinco GETs: uma árvore compartilhada, três vitrines com limite 12 e fabricantes com limite 12. Selecionar categoria refaz somente sua vitrine; explorar menu não consulta produtos. Nenhuma vitrine calcula totais ou facetas. Navegar ao catálogo faz sua consulta paginada; a árvore concluída continua compartilhada. Resultados não têm cache.

As duas coleções editoriais precisam de dados explícitos; as fixtures backend são demonstração aprovada, sem campanha comercial nova. MAIS VISITADOS usa visits_desc e desempate determinístico. O link Explorar catálogo abre a pesquisa geral/categoria, e não promete uma página da coleção editorial.

Cards não enviam POST. Somente o detalhe válido renderizado mantém a tentativa incremental existente, sem retry automático ou garantia de entrega exatamente uma vez sob falha de rede. Footer conserva textos institucionais e links sociais reais; newsletter/chat indisponíveis são apresentados como indisponíveis, sem simular envio.

## Coexistência e corte posterior

HomeComponent, NavigationComponent, ApiKabum, BannerPair, Banner, Footer, Navbar, ProductFilter, ProductMain e placeholders antigos foram removidos da proposta local após auditoria. Seus testes específicos constam no inventário de retirada externo; os equivalentes úteis continuam nas suítes novas. Development e experimental montam somente o layout compartilhado; production permanece indisponível.

Leitores de tela, dispositivos físicos, catálogo/volume comercial, imagens externas, atualização viva da árvore, Prime/cartão e migração monetária física continuam pendentes. As provas de mouse da Home reconstruída são separadas das limitações históricas do BannerPair legado.
