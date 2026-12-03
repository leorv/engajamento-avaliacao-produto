# Módulo de engajamento e avaliação de produto

## Executar localmente

1. Instale as dependências com `bun install`. Se os scripts forem executados com Node.js, use a versão 22.13 ou superior.
2. Aplique as [migrações](supabase/migrations) pendentes no Supabase em ordem de nome, pelo SQL Editor ou pela CLI em um projeto vinculado.
3. Copie `.env.example` para `.env.local`. Configure `SUPABASE_URL` com a URL do projeto, `SUPABASE_SECRET_KEY` com a chave de servidor e `PRODUCT_WRITE_TOKEN` com um segredo aleatório separado para o cadastro manual de produtos. Mantenha a chave e o token nas variáveis de ambiente do servidor.
4. Execute `bun run dev` e abra [o catálogo](http://localhost:3000). O cadastro de contas fica em `/auth/sign-up` e o login, em `/auth/sign-in`.

Use `bun run check` para verificar a formatação e os tipos e `bun run build` para compilar a aplicação. Na Vercel, configure as mesmas variáveis no projeto e sirva a aplicação pelo domínio HTTPS.

## Contratos HTTP

| Rota                                  | Entrada e resposta                                                                                                                                                                                                                                                                            |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/v1/sign-in`                | JSON com `email` e `password`. Retorna `200` com `{ "ok": true }` e define o cookie de sessão, `400` para formato inválido ou `401` para falha de credenciais. A sessão vale sete dias.                                                                                                       |
| `GET /api/v1/products`                | Leitura pública com `limit` opcional (padrão 20, máximo 50). Retorna `200` com um array. Quando a resposta inclui `X-Next-Cursor`, envie esse valor em `cursor` na próxima chamada. Parâmetros inválidos retornam `400`.                                                                      |
| `POST /api/v1/products`               | Envie `Authorization: Bearer <PRODUCT_WRITE_TOKEN>` e JSON com `name`, `externalLink`, `imageUrl` e `description` opcional. Os links usam HTTPS. Retorna `201` com o produto, `400` para dados inválidos ou `401` para token ausente ou inválido.                                             |
| `POST /api/v1/products/[id]/feedback` | Envie o cookie de sessão e JSON com `score` inteiro de 1 a 5 e `comment` de até 2.000 caracteres. Retorna `201` com a avaliação, `400` para dados inválidos, `401` para sessão ausente ou inválida ou `404` para produto inexistente. A leitura das avaliações é pública em `/products/[id]`. |

Os endpoints de login e avaliação retornam `403` quando a origem informada pelo navegador é diferente da origem da aplicação.

Use o token de operação disponível no terminal para inserir um produto.

```bash
curl http://localhost:3000/api/v1/products \
  -H "Authorization: Bearer $PRODUCT_WRITE_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Meu produto","externalLink":"https://example.com","imageUrl":"https://example.com/produto.webp","description":"Descrição do produto"}'
```

### Cadastro de contas

`POST /api/v1/sign-up` recebe JSON com `firstName`, `lastName`, `email`, `password` e `confirmPassword`, todos como strings. A senha deve ter pelo menos 8 caracteres e ocupar até 72 bytes em UTF-8. O e-mail é gravado em minúsculas, sem espaços nas extremidades.

| Status | Resposta                                                              |
| ------ | --------------------------------------------------------------------- |
| `201`  | Objeto com o `id` da conta. A interface abre `/auth/sign-up/success`. |
| `400`  | JSON inválido ou dados que não passaram pela validação.               |
| `409`  | E-mail já cadastrado.                                                 |
| `500`  | Falha interna ao criar a conta.                                       |

Respostas de erro incluem uma propriedade `message`. O cadastro cria a conta ativa com um ID NanoID. A coluna `password` recebe o hash bcrypt e a coluna `salt` recebe o salt codificado usado para calcular esse hash. A tabela usa RLS. O papel `service_role` pode inserir contas e ler as colunas necessárias para autenticar e apresentar o perfil.
