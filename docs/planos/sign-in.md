# Plano de implementação · Sign-in

[Spec de Sign-in](../../specs/sign-in.md)

## Resultado

Pessoas com conta ativa entram em `/auth/sign-in` com e-mail e senha. Após sucesso, seguem para `/`, onde o cabeçalho apresenta avatar, nome completo e e-mail. Visitantes veem “Entrar” e continuam com acesso público à plataforma.

## Autenticação e sessão

1. Criar um schema Zod compartilhado pelo formulário e pelo procedimento tRPC. Normalizar o e-mail da mesma forma que o cadastro. Validar a senha como obrigatória dentro dos limites aceitos pelo cadastro, sem alterar o valor recebido.
2. Criar a migration `20261202101000_create_account_sessions.sql`. Conceder ao `service_role` somente a leitura das colunas de contas necessárias à autenticação e à montagem do perfil, preservando o INSERT do cadastro e a RLS. Criar `account_sessions` com hash do token como chave, FK para `accounts.id`, criação e expiração. Restringir leitura e criação de sessões ao backend.
3. Implementar `POST /api/v1/sign-in` com JSON `{ email, password }`. Consultar `accounts` pelo e-mail e comparar a senha com o hash armazenado usando `bcryptjs.compare`. Contas inativas, e-mails desconhecidos e senhas incorretas retornam o mesmo `401` e mensagem “E-mail ou senha inválidos.”, com comparação de custo equivalente também quando a conta não existe. JSON ou campos inválidos retornam `400`. Falhas operacionais retornam `500` com mensagem genérica.
4. No sucesso, gerar token aleatório opaco, gravar apenas seu hash no banco e responder `200` com `{ ok: true }` e cookie de sessão definido pelo Next.js. Usar `HttpOnly`, `SameSite=Lax`, `Secure` em produção, `Path=/` e expiração de sete dias alinhada ao banco. Restringir o POST à origem da aplicação quando o navegador enviar `Origin` e evitar cache da resposta de autenticação.
5. Expor `getCurrentAccount()` em `src/server/session.ts`. A função retorna `{ id, firstName, lastName, email }` ou `null` para sessão ausente, inválida, expirada ou de conta inativa. Falhas operacionais devem subir como erro. O cabeçalho e Feedback usam esse mesmo contrato server-side.

## Interface

Criar página com e-mail, senha, botão “Entrar” e link para `/auth/sign-up`. Usar React Hook Form, Zod e os componentes existentes de campo e botão. Mostrar erros de preenchimento junto aos campos e usar um alerta vermelho com `role="alert"` para falhas da API. Bloquear reenvio enquanto a requisição está em curso. Navegar para `/` e atualizar os dados do servidor para que o cabeçalho reflita a sessão recém-criada.

Criar `src/app/(platform)/layout.tsx` com marca ligada à Home e cabeçalho que lê a sessão no servidor. Para pessoas autenticadas, usar avatar local com iniciais, a partir do nome, junto ao nome completo e ao e-mail. O grupo compartilhado envolve catálogo e detalhes. As telas de autenticação usam o espaço definido pelo próprio fluxo.

Reutilizar Bricolage Grotesque para o título e DM Sans para campos e mensagens. A base usa branco `#FFFFFF`, petróleo `#162425`, verde `#006057`, verde-claro `#EBF3F0` e vermelho `#AC2432` para erros. Após revisar o esboço, a composição fica com uma coluna de formulário alinhada à esquerda, marca do cadastro e espaço para mensagens abaixo dos campos. Prever foco de teclado visível, labels associados e preenchimento automático de credenciais.

```text
[Engajamento de produto]

Entre na sua conta
E-mail  [________________________]
Senha   [________________________]
[Alerta, quando necessário]
[Entrar]
Criar conta
```

## Execução em paralelo e verificação

- Sign-in é dona de `/auth/sign-in`, `/api/v1/sign-in`, da sessão, da migration de autenticação e do layout `(platform)`. Home é dona do conteúdo de `/`. O título e a estrutura da home previstos nesta spec são entregues pelo layout e pelo catálogo integrados. Feedback consome `getCurrentAccount()` e controla sua própria escrita.
- Em Supabase de teste, entrar com uma conta criada pelo cadastro, distinguir `400` de `401`, conferir o mesmo `401` para credenciais incorretas e conta inativa, testar erro operacional, cookie e expiração e confirmar o perfil após recarregar `/`. Validar formulário, alerta vermelho, navegação, cabeçalho anônimo e regressão do cadastro. Rodar `npm run check` e `npm run build` na integração.

[Coordenação das três features](home.md#coordenação-das-três-features)

## Decisões para aprovação

Sessão opaca persistida em tabela própria, com validade de sete dias, e avatar local com iniciais. A referência a criar conta no critério de `/auth/sign-in` foi interpretada como acessar uma conta existente. A versão integrada de `/` já inclui o catálogo de Home.
