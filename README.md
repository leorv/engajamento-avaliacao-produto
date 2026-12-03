# Módulo de engajamento e avaliação de produto

## Executar localmente

1. Instale as dependências com `bun install`. Se os scripts forem executados com Node.js, use a versão 22.13 ou superior.
2. Aplique as [migrações](supabase/migrations) pendentes no Supabase em ordem de nome, pelo SQL Editor ou pela CLI em um projeto vinculado.
3. Copie `.env.example` para `.env.local`. Configure `SUPABASE_URL` com a URL do projeto e `SUPABASE_SECRET_KEY` com a chave de servidor. Mantenha a chave nas variáveis de ambiente do servidor.
4. Execute `bun run dev` e abra [o catálogo](http://localhost:3000). O cadastro de contas fica em `/auth/sign-up` e o login, em `/auth/sign-in`.

Use `bun run check` para verificar a formatação e os tipos e `bun run build` para compilar a aplicação. Na Vercel, configure as mesmas variáveis no projeto e sirva a aplicação pelo domínio HTTPS.

## Contratos HTTP

| Rota                                  | Entrada e resposta                                                                                                                                                                                                                                                                            |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/v1/sign-in`                | JSON com `email` e `password`. Retorna `200` com `{ "ok": true }` e define o cookie de sessão, `400` para formato inválido ou `401` para falha de credenciais. A sessão vale sete dias.                                                                                                       |
| `GET /api/v1/products`                | Leitura pública com `limit` opcional (padrão 20, máximo 50). Retorna `200` com um array. Quando a resposta inclui `X-Next-Cursor`, envie esse valor em `cursor` na próxima chamada. Parâmetros inválidos retornam `400`.                                                                      |
| `POST /api/v1/products`               | Criação pública com JSON contendo `name`, `price`, `image` e `url`. Retorna `201` com o produto, `400` para dados inválidos ou `500` para falha interna.                                                                                                                                      |
| `POST /api/v1/products/[id]/feedback` | Envie o cookie de sessão e JSON com `score` inteiro de 1 a 5 e `comment` de até 2.000 caracteres. Retorna `201` com a avaliação, `400` para dados inválidos, `401` para sessão ausente ou inválida ou `404` para produto inexistente. A leitura das avaliações é pública em `/products/[id]`. |

Os endpoints de login e avaliação retornam `403` quando a origem informada pelo navegador é diferente da origem da aplicação.

No n8n, use um nó **HTTP Request** com método `POST`, autenticação `None` e corpo JSON. Envie `name` com até 500 caracteres e use URLs HTTPS em `image` e `url`. `price` aceita um número ou texto decimal com ponto ou vírgula, de zero a `9999999999.99`, com até duas casas decimais. A API devolve `price` como número para produtos com preço e `null` para registros anteriores à migração.

```bash
curl http://localhost:3000/api/v1/products \
  -H 'Content-Type: application/json' \
  -d '{"name":"Meu produto","price":99.90,"image":"https://example.com/produto.webp","url":"https://example.com/produto"}'
```

### Resumo de avaliações por IA

Configure `OPENAI_API_KEY` no ambiente do servidor para ativar o resumo nas páginas de produto. O agente Mastra usa `gpt-6-luna` por padrão. Defina `OPENAI_REVIEW_SUMMARY_MODEL` para usar outro modelo disponível na API Responses, como `gpt-5.6-luna` ou `gpt-6.1-terra`.

Na primeira visita com avaliações publicadas, o agente recebe as notas e os comentários públicos do produto, processados em lotes quando necessário. O resumo é reutilizado pelo cache do Next.js e recalculado quando o conteúdo das avaliações ou o modelo muda. Produtos sem avaliações dispensam a chamada à OpenAI. A chave fica no servidor.

### Cadastro de contas

`POST /api/v1/sign-up` recebe JSON com `firstName`, `lastName`, `email`, `password` e `confirmPassword`, todos como strings. A senha deve ter pelo menos 8 caracteres e ocupar até 72 bytes em UTF-8. O e-mail é gravado em minúsculas, sem espaços nas extremidades.

| Status | Resposta                                                              |
| ------ | --------------------------------------------------------------------- |
| `201`  | Objeto com o `id` da conta. A interface abre `/auth/sign-up/success`. |
| `400`  | JSON inválido ou dados que não passaram pela validação.               |
| `409`  | E-mail já cadastrado.                                                 |
| `500`  | Falha interna ao criar a conta.                                       |

Respostas de erro incluem uma propriedade `message`. O cadastro cria a conta ativa com um ID NanoID. A coluna `password` recebe o hash bcrypt e a coluna `salt` recebe o salt codificado usado para calcular esse hash. A tabela usa RLS. O papel `service_role` pode inserir contas e ler as colunas necessárias para autenticar e apresentar o perfil.
