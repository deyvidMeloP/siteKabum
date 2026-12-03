# Catálogo Angular experimental

A nova implementação está em src/app/catalog. As rotas antigas continuam disponíveis; o corte de Navbar, BannerPair, Footer e ProductMain será separado. Não há redirecionamento por nomes ambíguos.

## Executar

Use o backend versionado com perfil local, Hibernate validate e KABUM_CATALOG_ENABLED=true, KABUM_CATALOG_EXPERIMENTAL=true e KABUM_ISOLATED_DATABASE=true. KABUM_TEST_DB_* deve apontar exclusivamente para o cluster experimental autorizado 127.0.0.1:5434/kabum_test. Credenciais são fornecidas fora do Git. Não reprovisione o cluster existente nem reutilize Neon/5432/5433.

Execute ng serve --configuration experimental. Abra /catalog. Um link na Home também abre o catálogo nesse modo. Development, production e test permanecem sem habilitação; a guarda apresenta /catalog-disabled e nenhum fallback de API é feito. A configuração experimental só é aceita com production=false e origem HTTP loopback. Não é uma autorização de deploy.

## Responsabilidades

- catalog-contracts.ts é uma cópia integral de contracts/catalog-contracts.ts do backend 65c3da090601b97f5fd34a45220f0304811493f8. Compare por SHA-256 antes de mudanças de contrato; evite edições independentes. DTOs entram como unknown e são verificados no limite HTTP.
- CatalogApiService usa API_ORIGIN e HttpParams. A pesquisa retorna página, total, limites e facetas em uma requisição com includeFacets=true. A árvore concluída é reutilizada durante a instância da aplicação; erros não são cacheados. Recarregar a página atualiza os metadados. Não há cache de resultados.
- catalog-query converte ParamMap em estado validado e parâmetros canônicos. CatalogFilterStore usa a URL como única fonte dos critérios, com switchMap, catchError interno e takeUntilDestroyed. Não há snapshots paralelos nem localStorage. A árvore só serve para apresentação/breadcrumbs, nunca para filtrar produtos.
- CatalogPage coordena estados e paginação real. Tree, Facet, Range e Card apresentam os DTOs. Range mantém apenas o rascunho do formulário; Aplicar confirma na URL e evita requisições por tecla ou arraste. Categorias e facetas não dependem de IDs especiais/profundidade fixa.
- CatalogProduct abre detalhe e relacionados por ID. Não substitui integralmente o ProductMain legado: zoom, banners e recursos comerciais permanecem nele. O detalhe novo é uma apresentação de leitura com galeria, estoque, atributos e relacionados.

## URL e filtros

Exemplo antes da codificação pelo Router: /catalog?categoryId=110&facets={"10":[102],"20":[201,202]}&minPrice=134.96&sort=price_asc&size=2.

A URL representa categoria, descendentes, fabricantes repetidos, facetas, intervalos, preço, disponibilidade, ordem, página e tamanho. Defaults são omitidos; IDs e chaves têm ordem estável. Parâmetros malformados são removidos com replaceUrl, sem criar um histórico extra. IDs válidos mas incompatíveis com o contexto são recusados pelo servidor e exibidos como erro, sem inferências no cliente. Alterar critérios retorna à página zero. Limpar tudo preserva categoria/ordem/tamanho e remove os critérios; limpar um grupo preserva os demais. Voltar/Avançar, recarga, cópia da URL e retorno dos detalhes reconstituem o mesmo estado.

A semântica OU no grupo/E entre grupos e a inclusão de descendentes são executadas pelo backend. Contagens zero continuam visíveis e selecionáveis. Valores advertisedPrice são strings decimais formatadas diretamente, sem Number, percentuais ou cálculo de desconto no Angular. Preço nulo é indisponível; não vira zero. Formulários aceitam vírgula como separador de entrada e serializam ponto. Limites são os recebidos, sem slider ou máximos artificiais.

## Ciclo de vida e visitas

Uma mudança de URL cancela a consulta anterior. Erros são capturados dentro do switchMap, preservando a escuta; Tentar novamente repete somente a consulta atual. Categorias e resultados possuem estados de erro independentes. Um catálogo vazio não é erro. Páginas além do fim mantêm total e oferecem retorno à primeira.

Cards são links nativos por ID e não enviam POST. Após detalhe válido, renderizado e conectado, ocorre uma tentativa de POST incremental /api/products/{id}/visits. Mudanças de ID, destruição e navegação pendente cancelam renders anteriores. Mudanças apenas de query ou atualização de relacionados não criam nova abertura. Recarga/recriação/retorno por histórico a outro ID contam nova abertura válida. Uma tentativa já enviada termina independentemente da view; não modifica DOM, não tem retry nem fallback. Falha de visita preserva a leitura; não se promete entrega exatamente uma vez em falhas de rede.

## Corte posterior

Após migrar os consumidores e aprovar produção, retirar os algoritmos e arquivos legados de ProductFilter, category-relations e ProductFilterStateService, além dos resolvedores textuais que ficarem sem consumidor. Ainda não foram apagados: as rotas antigas dependem deles. Migrar menus e destaques para IDs/árvore e configuração editorial própria; migrar galeria/zoom completos sem reintroduzir coleções inteiras. Não achatar a taxonomia para três níveis.

As duas limitações históricas de arraste por mouse em Mais Procurados, leitores de tela/dispositivos físicos, migração monetária física e regras Prime/cartão continuam independentes. O novo catálogo não usa Swiper para filtros/cards. As evidências de testes e limites pertencem ao relatório externo da execução; não significam validação do Neon ou catálogo comercial.

## Navegação de departamentos

O cabeçalho de /catalog utiliza CatalogNavbarComponent e CatalogCategoryMenuComponent. Desktop e mobile compartilham o mesmo caminho de CategoryNode, sem níveis fixos, Swiper, temporizadores ou aquisição de produtos para montar menus. Links abrem /catalog?categoryId=ID e reiniciam critérios como os links da árvore lateral; pais incluem descendentes por padrão. Explorar filhos e abrir o catálogo são ações distintas, disponíveis também nos nós intermediários.

O diálogo nativo mantém o conteúdo de fundo inerte, gerencia Escape e limita o foco. A estratégia de bloqueio de rolagem do CDK já instalado preserva a posição e é liberada ao fechar, redimensionar ou destruir. Não foram acrescentados estilos globais. A árvore é a mesma instância compartilhada pelo CatalogApiService; abrir menus não faz novos GETs. Erros têm retry explícito. Metadados concluídos são atualizados por recarga da aplicação, conforme o contrato de cache existente.

O campo do novo cabeçalho busca categorias em metadados já carregados. Ele não simula busca textual de produtos. A busca funcional antiga permanece na Home, acessível por link explícito. A Home experimental conserva temporariamente sua Navbar legada por essa dependência e pelos consumidores antigos de comandos de visibilidade/cor. Builds normais continuam utilizando a Navbar antiga e não acessam endpoints experimentais. Conta, carrinho e atalhos comerciais não implementados não são apresentados como operações disponíveis no novo cabeçalho.

Busca de produtos tipada e paginada exige uma proposta própria: parâmetro textual no contrato/URL canônica, validação no parser Spring, predicado SQL parametrizado integrado a página/totais/facetas e testes de codificação, cancelamento e paginação. Não foi acrescentada busca de produtos que baixe coleções inteiras nem fallback silencioso. Depois desse contrato e da migração dos consumidores, avaliar o corte da Navbar legada na Home e sua retirada definitiva.

## Pesquisa de produtos

A Navbar experimental agora consulta sugestões limitadas no servidor e envia q à página. Busca de categorias permanece no diálogo. Ver [BUSCA-CATALOGO.md](BUSCA-CATALOGO.md) para limites, semântica, URL, facetas e navegação. A Home permanece legada.
