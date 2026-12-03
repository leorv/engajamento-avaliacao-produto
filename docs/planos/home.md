# Plano de implementação · Home

[Spec da Home](../../specs/home.md)

## Resultado

A rota pública `/` exibe um catálogo paginado por rolagem. Cada produto tem imagem, título com link para `/products/[id]` e descrição quando disponível. A API também permite inserir produtos manualmente.

## Banco e API

1. Criar a migration `20261202100000_create_products.sql`, posterior à migration de contas. Definir `id text` como chave primária gerada com NanoID na API, `name text`, `description text` nullable, `created_at` e `updated_at` como `timestamptz` com default `now()`, `score boolean` com default `false`, `external_link text` e `image_url text`. A imagem ganha uma coluna própria para cumprir os requisitos de inserção e exibição. O booleano segue a spec e fica fora do cálculo das notas de Feedback. Habilitar RLS, limitar acesso de clientes ao backend e indexar `(created_at DESC, id DESC)`.
2. Implementar `GET /api/v1/products?limit=20&cursor=…` com Zod, procedimento tRPC e o cliente Supabase server-side existente. Usar ordem decrescente de criação com desempate pelo ID e cursor opaco baseado nos dois valores. Limitar o tamanho da página a 50 e buscar um item adicional para detectar a próxima página. Responder `200` com array JSON, inclusive `[]` quando vazio, e emitir `X-Next-Cursor` apenas quando houver outra página. Retornar `400` para parâmetros inválidos e `500` para falha interna.
3. Implementar `POST /api/v1/products` na mesma rota versionada, com JSON `{ name, externalLink, imageUrl, description? }`. Validar nome e URLs HTTPS. A imagem será uma URL informada pelo operador. Gerar NanoID e devolver `201` com o produto criado. Proteger a rota com um token de operação configurado no servidor. Retornar `400` para entrada inválida, `401` para token ausente ou inválido e `500` para falha interna. O acesso público ao catálogo é independente desse token.
4. Fixar a projeção pública `{ id, name, description, imageUrl, externalLink, createdAt }` e disponibilizar a consulta de produto por ID em módulo server-side de produtos. Feedback usa essa consulta diretamente para montar os detalhes.

## Interface

Trocar o redirecionamento atual pela rota `src/app/(platform)/page.tsx`, sob o layout de Sign-in. Reutilizar a consulta da API para carregar a primeira página no servidor. Buscar as demais com React Query e `IntersectionObserver`, limitar requisições concorrentes e deduplicar itens pelo ID. Oferecer “Carregar mais” quando houver outra página e “Tentar novamente” em caso de falha. Preservar as páginas carregadas quando uma próxima página falhar. Cobrir catálogo vazio, fim da lista e imagem indisponível.

O catálogo usa Bricolage Grotesque nos títulos e DM Sans no conteúdo. Branco `#FFFFFF` é a superfície, petróleo `#162425` é o texto, verde `#006057` identifica ações, verde-claro `#EBF3F0` preenche espaços de imagem e `#D9E7E2` separa os itens. Após revisar o esboço, a abertura fica com o título e a primeira fileira de produtos, para que o catálogo apareça já no primeiro enquadramento. Os títulos ficam alinhados à esquerda, as imagens têm proporção consistente e a grade passa de uma para duas ou três colunas conforme a largura. Reservar espaço para imagens, adiar o carregamento das que estão fora da primeira área visível e manter foco de teclado visível.

```text
[Engajamento de produto]                         [Entrar]
Produtos
[Imagem]              [Imagem]              [Imagem]
Nome do produto       Nome do produto       Nome do produto
Descrição             Descrição             Descrição
[Carregar mais]
```

## Execução em paralelo e verificação

- Home é dona da rota `/`, de `/api/v1/products`, do módulo de produtos e da migration de produtos. Sign-in fornece o layout `(platform)`. Feedback fornece o destino `/products/[id]`. Aprovar o caminho de detalhe, a projeção e a consulta por ID antes de iniciar os três agentes.
- Verificar com `npm run check` e `npm run build` na integração. Em Supabase de teste, validar o cadastro manual com token, entradas inválidas, leitura anônima e resposta vazia. Semear mais de uma página, incluindo empates em `created_at`, e conferir que a rolagem alcança todos os itens uma vez, que a falha de paginação pode ser recuperada e que o título abre os detalhes no desktop e no celular.

### Coordenação das três features

1. Após a aprovação dos três planos, fixar os contratos de consulta de produto, sessão e layout e subir um subagente por feature. Cada um implementa as rotas, módulos e migrations da sua área. A orquestração fica com as alterações em arquivos centrais, como o roteador tRPC, os tokens de CSS compartilhados e a configuração de ambiente. Os agentes podem validar seus módulos contra os contratos aprovados enquanto as dependências estão em desenvolvimento.
2. Usar arquivos de responsabilidade exclusiva no checkout compartilhado. O diretório `.git` está sem metadados acessíveis nesta sessão, então o plano de execução prescinde de worktrees. A orquestração reserva para si as verificações que geram arquivos globais, como `.next`.
3. Integrar os três módulos, aplicar as migrations em Supabase de teste na ordem contas, produtos, sessões e avaliações e verificar o fluxo completo. Um operador insere o produto, um visitante abre o detalhe público, uma pessoa entra com sua conta, abre o produto e publica a avaliação. A publicação deve ficar visível também para visitantes. Usar os scripts npm já documentados no projeto para as verificações, pois Bun consta nas specs e está ausente no ambiente atual.

## Decisões para aprovação

Campo `image_url` com URL HTTPS, descrição opcional e `score boolean` com default `false`. A escrita administrativa usa token de operação e fica em `POST /api/v1/products`, alinhada ao GET versionado. A paginação conserva o array previsto na spec e envia o cursor em cabeçalho. Os trechos sobre cadastro na spec foram tratados como texto reaproveitado, e o objetivo de performance foi aplicado ao carregamento do catálogo.
