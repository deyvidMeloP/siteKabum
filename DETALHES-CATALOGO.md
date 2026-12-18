# Página experimental de produto

A rota /catalog/products/ID utiliza CatalogProduct como coordenador de aquisição, estados, retorno aos resultados e visita. CatalogGallery controla seleção e ampliação. CatalogProductOffer apresenta preço/estoque e quantidade exclusivamente local. CatalogProductInformation apresenta atributos e descrição. Cards, carrossel, API, árvore, categoryPath, Navbar e Footer são compartilhados. Não há serviço global novo nem reconstrução de relações comerciais no cliente.

## Galeria e ampliação

A lista ordenada ProductImage é a única fonte. URLs vazias/repetidas são removidas conservando a primeira ocorrência; não se consulta /api/images integral nem se faz associação por nome. A seleção é única nos dois layouts. Miniaturas, setas, Home/End e setas do teclado, indicador e gestos horizontais usam o mesmo índice. Uma imagem quebrada usa um estado textual sem trocar URLs repetidamente; o estado e callbacks de imagens antigas são isolados por objetos da abertura.

A galeria tem semântica de seleção de imagem, diferente da vitrine, e não força Swiper. A visualização ampliada usa dialog nativo, fundo inerte, Escape, fechamento, navegação e foco restaurado no acionador lógico atual. O CDK já instalado bloqueia/restaura scroll; o zoom 2× rola dentro do diálogo, também por toque. Não há ng-magnizoom, seletores globais, timers de inicialização, observers ou estilos arbitrários no caminho novo. O carrossel compartilhado continua adequado aos relacionados.

## Conteúdo e navegação

Nome completo, ID, fabricante e logo opcional vêm do DTO. Breadcrumbs usam o caminho da categoria principal na árvore compartilhada, sem GET por nível; classificações secundárias são identificadas separadamente. O retorno aos resultados conserva os critérios canônicos na URL. A barra sticky navega por referências locais, dá foco às seções e fica limitada ao artigo, sem bloquear o rodapé.

Valores monetários são strings do backend. advertisedPrice usa CatalogMoneyPipe e não recalcula descontos. Nulo é indisponível; desconto inválido/zero não cria chamada promocional. O preço base e medidas são formatados sem Number, preservando precisão. Estoque zero é indisponível e desconhecido é explicitamente não informado. A quantidade fica entre um e o estoque positivo conhecido; sem estoque conhecido/positivo fica em zero. Ela não persiste, não reserva e reinicia no próximo produto.

O carrinho de visitante permite adicionar e editar quantidades, conforme CARRINHO.md. Pix e cartão seguem PRECOS-CONDICOES.md. Checkout, favoritos, Prime, CEP, frete e ofertas alternativas continuam indisponíveis. Não há escrita comercial nem simulação de sucesso, avaliações inventadas ou vendedor inferido de delivery.

Atributos enum múltiplo, número/unidade e texto são dinâmicos, sem grupos inventados por nome. Não há metadado de grupo suficiente para agrupar. Descrição é texto puro independente, interpolado com segurança e quebras preservadas; ausência tem mensagem própria. O backend exige 09 já consolidada no laboratório aprovado, juntamente com 05/07/08. Confirme identidade e presença antes de iniciar; não reaplique scripts ou fixtures.

## Estado e visitas

Produto, relacionado e imagens têm estados independentes. ID inválido, inexistente/oculto, erro de protocolo e erro HTTP são distintos. switchMap cancela aquisição anterior; respostas antigas não publicam produto atual. O relacionado tem loading, vazio, erro e retry, com stream compartilhado encerrado pela destruição.

A visita preserva scheduleVisit: uma tentativa após detalhe válido renderizado e conectado, sem retry. Cards, imagens, zoom, navegação interna, quantidade, resize, query params e retry de relacionados não incrementam. Troca de ID, histórico e recarga são novas aberturas. Destruição cancela render pendente e aquisições; tentativa de POST já enviada termina sem tocar DOM. Não se promete entrega exatamente uma vez sob falha de rede.

## Coexistência e retirada futura

Development e experimental utilizam apenas o detalhe por ID. ProductMain, ProductPage/ProductPrincipal, resolvedores, métodos legados e scripts de Swiper foram retirados desta proposta após auditoria. Production mostra indisponibilidade sem fallback. Galeria e carrossel mantêm mecanismos distintos, e o carrossel está em catalog/shared. A limpeza de dependências é um patch separado; a data versionada da campanha não mudou.

Leitores de tela, dispositivos físicos, imagens/conteúdo comercial, políticas de compra e migração monetária física continuam pendentes. Evidências e resultados efetivamente executados ficam no relatório externo, sem certificação WCAG ou produção.

## Comentários adicionados

Nenhum comentário adicionado.
