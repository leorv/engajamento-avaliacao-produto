# Plano de implementação · Feedback

[Spec de Feedback](../../specs/feedback.md)

## Resultado

`/products/[id]` exibe os dados do produto e suas avaliações para qualquer visitante. Quem tem sessão válida pode publicar uma nota inteira de 1 a 5 e um comentário. Visitantes veem um bloco com o link “Entrar para avaliar” no lugar do formulário.

## Banco e API

1. Criar a migration `20261202102000_create_products_feedbacks.sql`, ordenada após a criação de produtos. Definir `id text` como chave primária gerada com NanoID na API, `score integer` com `CHECK` de 1 a 5, `comment text`, `created_at timestamptz` com default `now()`, `created_by text` referenciando `accounts.id` e `product_id text` referenciando `products.id`. Tornar todos os campos obrigatórios, restringir comentário vazio ou maior que 2.000 caracteres e indexar `(product_id, created_at DESC, id DESC)`. Habilitar RLS e restringir leitura e inserção ao papel de servidor.
2. Implementar leitura server-side via tRPC e Supabase, com ordem decrescente por data e ID. Ler em lotes quando necessário para listar todos os comentários do produto sem truncar no limite de linhas da consulta. A projeção pública contém `id`, `score`, `comment` e `createdAt`.
3. Implementar `POST /api/v1/products/[id]/feedback` com JSON `{ score, comment }`. Reusar Zod entre a API e o formulário, aplicar trim ao comentário e obter `created_by` pela sessão de Sign-in. Retornar `201` com a avaliação criada, `400` para dados inválidos, `401` para ausência de sessão válida, `404` para produto inexistente e `500` para falhas internas. Validar a origem das requisições do navegador e manter a FK como garantia de integridade mesmo se o produto desaparecer entre consulta e gravação.
4. Após sucesso, limpar o formulário, atualizar a lista e anunciar a publicação de forma acessível. Manter a entrada preenchida em caso de falha e bloquear duplicações por clique enquanto o envio está pendente. Se a sessão expirar durante o uso, mostrar o caminho de entrada ao receber `401`.

## Interface

Criar `src/app/(platform)/products/[id]/page.tsx` dentro do layout compartilhado. Consultar o produto com o módulo de Home e renderizar a página de ausência do Next.js se o ID não corresponder a um produto. Exibir imagem, título, descrição e link externo. Abaixo vêm as avaliações em uma coluna, seguidas do formulário ou do bloco de entrada. Mostrar um estado vazio e notas em texto acessível, como “4 de 5”.

Usar Bricolage Grotesque nos títulos e DM Sans nos comentários e campos. Branco `#FFFFFF` sustenta a leitura, petróleo `#162425` é o texto, verde `#006057` identifica ações e nota selecionada, verde-claro `#EBF3F0` destaca o convite para entrar e `#D9E7E2` separa avaliações. Após revisar o esboço, as avaliações passam a uma lista com nota e data acima do comentário. Essa organização mantém as notas comparáveis e oferece espaço para textos longos em telas estreitas. Usar um grupo de opções de nota com navegação por teclado, labels e foco visível.

```text
[Engajamento de produto]                 [Entrar ou perfil]
[Imagem]    Nome do produto
            Descrição / Acessar produto

Avaliações
4 de 5 · Data
Comentário

Sua avaliação [1] [2] [3] [4] [5]
[Comentário________________________________]
[Publicar avaliação]
```

Para visitantes, o bloco “Entrar para avaliar” ocupa o espaço abaixo da lista e leva a `/auth/sign-in`. O sucesso do login segue o destino `/` da spec de Sign-in.

## Execução em paralelo e verificação

- Feedback é dona dos detalhes, da rota de escrita e da migration de avaliações. Depende da projeção e da consulta de produto por ID de Home, e do layout e de `getCurrentAccount()` de Sign-in. Desenvolver em paralelo contra esses contratos e integrar com as migrations ordenadas antes dos testes com dados.
- Em Supabase de teste, validar rota inexistente, detalhes públicos com zero e várias avaliações, lista acima de um lote, tentativa de POST sem sessão, faixas de nota, comentário vazio e autoria associada à sessão. Publicar como pessoa autenticada, conferir a atualização da lista e confirmar que a avaliação segue visível em navegação anônima. Verificar teclado e celular, além de `npm run check` e `npm run build` na integração.

[Coordenação das três features](home.md#coordenação-das-três-features)

## Decisões para aprovação

Endpoint aninhado sob o produto, comentário obrigatório de até 2.000 caracteres e avaliações em ordem decrescente de publicação. A mesma conta pode publicar mais de uma avaliação, conforme a spec não estabelece unicidade. Os trechos sobre cadastro foram tratados como texto reaproveitado, e o objetivo de performance foi aplicado à leitura e à publicação de avaliações.
