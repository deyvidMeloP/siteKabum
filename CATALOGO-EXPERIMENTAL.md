# Catálogo Angular local

A aplicação local possui uma única arquitetura em src/app/catalog. Home, Navbar, Footer, busca, filtros e detalhe usam contratos por ID. Os componentes e serviços antigos foram retirados desta proposta. Endereços /Filter e /Product apresentam indisponibilidade explícita; não há resolução por nomes nem aquisição de coleções antigas.

## Executar

Use o backend versionado com perfil local, Hibernate validate e KABUM_CATALOG_ENABLED=true, KABUM_CATALOG_EXPERIMENTAL=true e KABUM_ISOLATED_DATABASE=true. KABUM_TEST_DB_* deve apontar exclusivamente para o cluster experimental autorizado 127.0.0.1:5434/kabum_test. Credenciais são fornecidas fora do Git. Não reprovisione o cluster existente nem reutilize Neon/5432/5433.

Execute ng serve --configuration development; experimental permanece como configuração equivalente para o laboratório. Abra /home, /catalog ou /catalog/products/ID. As duas configurações locais exigem production=false, catalogEnabled=true e origem HTTP(S) loopback válida. Production permanece bloqueada em /catalog-disabled, sem montar layout, iniciar HTTP ou retornar ao legado. A origem publicada armazenada não foi alterada e não é consultada. Não é autorização de deploy.

## Responsabilidades

- catalog-contracts.ts é uma cópia integral de contracts/catalog-contracts.ts do backend, incluindo o contrato Showcase da proposta da Home. Compare por SHA-256 normalizando BOM e LF antes de mudanças de contrato; evite edições independentes. DTOs entram como unknown e são verificados no limite HTTP.
- CatalogApiService usa API_ORIGIN e HttpParams. A pesquisa retorna página, total, limites e facetas em uma requisição com includeFacets=true. A árvore concluída é reutilizada durante a instância da aplicação; erros não são cacheados. Recarregar a página atualiza os metadados. Não há cache de resultados.
- catalog-query converte ParamMap em estado validado e parâmetros canônicos. CatalogFilterStore usa a URL como única fonte dos critérios, com switchMap, catchError interno e takeUntilDestroyed. Não há snapshots paralelos nem localStorage. A árvore só serve para apresentação/breadcrumbs, nunca para filtrar produtos.
- CatalogPage coordena estados e paginação real. Tree, Facet, Range e Card apresentam os DTOs. Range mantém apenas o rascunho do formulário; Aplicar confirma na URL e evita requisições por tecla ou arraste. Categorias e facetas não dependem de IDs especiais/profundidade fixa.
- CatalogProduct coordena o detalhe completo por ID, com galeria/zoom, preço/estoque, atributos/descrição, breadcrumbs e relacionados compartilhados. Ver DETALHES-CATALOGO.md. Os controles comerciais indisponíveis são explícitos; ProductMain antigo foi removido da proposta.

## URL e filtros

Exemplo antes da codificação pelo Router: /catalog?categoryId=110&facets={"10":[102],"20":[201,202]}&minPrice=134.96&sort=price_asc&size=2.

A URL representa categoria, descendentes, fabricantes repetidos, facetas, intervalos, preço, disponibilidade, ordem, página e tamanho. Defaults são omitidos; IDs e chaves têm ordem estável. Parâmetros malformados são removidos com replaceUrl, sem criar um histórico extra. IDs válidos mas incompatíveis com o contexto são recusados pelo servidor e exibidos como erro, sem inferências no cliente. Alterar critérios retorna à página zero. Limpar tudo preserva categoria/ordem/tamanho e remove os critérios; limpar um grupo preserva os demais. Voltar/Avançar, recarga, cópia da URL e retorno dos detalhes reconstituem o mesmo estado.

A semântica OU no grupo/E entre grupos e a inclusão de descendentes são executadas pelo backend. Contagens zero continuam visíveis e selecionáveis. Valores advertisedPrice são strings decimais formatadas diretamente, sem Number, percentuais ou cálculo de desconto no Angular. Preço nulo é indisponível; não vira zero. Formulários aceitam vírgula como separador de entrada e serializam ponto. Limites são os recebidos, sem slider ou máximos artificiais.

## Ciclo de vida e visitas

Uma mudança de URL cancela a consulta anterior. Erros são capturados dentro do switchMap, preservando a escuta; Tentar novamente repete somente a consulta atual. Categorias e resultados possuem estados de erro independentes. Um catálogo vazio não é erro. Páginas além do fim mantêm total e oferecem retorno à primeira.

Cards são links nativos por ID e não enviam POST. Após detalhe válido, renderizado e conectado, ocorre uma tentativa de POST incremental /api/products/{id}/visits. Mudanças de ID, destruição e navegação pendente cancelam renders anteriores. Mudanças apenas de query ou atualização de relacionados não criam nova abertura. Recarga/recriação/retorno por histórico a outro ID contam nova abertura válida. Uma tentativa já enviada termina independentemente da view; não modifica DOM, não tem retry nem fallback. Falha de visita preserva a leitura; não se promete entrega exatamente uma vez em falhas de rede.

## Corte posterior

ProductFilter, ProductFilterStateService, resolvedores textuais e comandos de cores/visibilidade foram removidos após migrar seus consumidores. A taxonomia continua com profundidade variável. O relatório externo registra cada teste retirado ou adaptado e os conflitos com alterações locais preservadas.

As duas limitações históricas de arraste por mouse em Mais Procurados pertencem ao BannerPair legado. A Home experimental usa carrosséis locais com mouse/toque habilitados; as provas específicas estão no relatório externo. A página de filtros mantém sua grade de cards. Leitores de tela/dispositivos físicos, migração monetária física e regras Prime/cartão continuam pendentes. As evidências de testes e limites pertencem ao relatório externo da execução; não significam validação do Neon ou catálogo comercial.

## Navegação de departamentos

O cabeçalho de /catalog utiliza CatalogNavbarComponent e CatalogCategoryMenuComponent. Desktop e mobile compartilham o mesmo caminho de CategoryNode, sem níveis fixos, Swiper, temporizadores ou aquisição de produtos para montar menus. Links abrem /catalog?categoryId=ID e reiniciam critérios como os links da árvore lateral; pais incluem descendentes por padrão. Explorar filhos e abrir o catálogo são ações distintas, disponíveis também nos nós intermediários.

O diálogo nativo mantém o conteúdo de fundo inerte, gerencia Escape e limita o foco. A estratégia de bloqueio de rolagem do CDK já instalado preserva a posição e é liberada ao fechar, redimensionar ou destruir. Não foram acrescentados estilos globais. A árvore é a mesma instância compartilhada pelo CatalogApiService; abrir menus não faz novos GETs. Erros têm retry explícito. Metadados concluídos são atualizados por recarga da aplicação, conforme o contrato de cache existente.

A Navbar compartilha busca textual de produtos e diálogo de categorias entre Home, catálogo e detalhe. Development e experimental usam exclusivamente esses consumidores. Ver HOME-EXPERIMENTAL.md para vitrines, contratos e dependências remanescentes.

## Pesquisa de produtos

A Navbar experimental agora consulta sugestões limitadas no servidor e envia q à página. Busca de categorias permanece no diálogo. Ver [BUSCA-CATALOGO.md](BUSCA-CATALOGO.md) para limites, semântica, URL, facetas e navegação. A Home usa a mesma busca em development e experimental; não há Home legada nesta proposta.

## Recursos compartilhados e dependências

CampaignClockService mantém somente a campanha consumida pela Home, com prazo versionado 2025-01-06T09:59:47, emissão imediata, um intervalo compartilhado, suspensão no último consumidor, retomada pelo mesmo prazo e encerramento. Os antigos relógios 2/3 não têm consumidores. A política mensal local do usuário não foi sobrescrita; sua adaptação fica separada da proposta canônica.

CatalogCarousel está em catalog/shared e registra os elementos Swiper pelo pacote npm. Não há Swiper de CDN, scripts globais antigos, Material no bootstrap ou schema global. CDK continua necessário para foco, breakpoint e scroll de modais. A limpeza de package.json/package-lock.json é separada, sem atualizar versões retidas. Lodash permanece transitivo de ferramentas; animations permanece peer opcional do platform-browser, sem import da aplicação.

Builds escrevem por padrão em dist/site_venda; docs não é alvo de build. Nenhuma exclusão local de docs integra a proposta. Testes incluem todas as suítes restantes em tsconfig.ui.spec.json. A saída externa contém evidências reais e limites; não há ativação de produção.

Condições globais demonstrativas de Pix/cartão e parcelas: [PRECOS-CONDICOES.md](PRECOS-CONDICOES.md). Os valores são calculados pelo backend; o anunciado continua o preço principal e dos filtros.

Carrinho de visitante: consulta limitada POST /api/catalog/cart/quote, persistência somente de IDs/quantidades e totais atuais calculados no backend. Ver CARRINHO.md. Não há checkout ou pedido.
