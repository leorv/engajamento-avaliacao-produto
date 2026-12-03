# Criação de conta

## Escopo
Front-End, Back-End e banco de dados.

## Contexto
Precisamos implementar o fluxo para criação de contas na plataforma, as pessoas precisarão fornecer:
- Primeiro nome;
- Sobrenome;
- Email;
- Senha;
- Confirmação de senha;

## Requisitos funcionais
1. Precisamos adicionar validação no formulário na camada de cliente.
    1. Caso o formulário esteja válido, podemos enviar a requisição para a API.
2. Os campos de nome e sobrenome devem ser separados.
3. Precisamos criar uma nova conta no banco de dados na tabela de `accounts`
    1. `id`: nanoid (gerado com `nanoid` na camada da API)
    2. `first_name`: text
    3. `last_name`: text
    4. `created_at`: timestamp
    5. `updated_at`: timestamp
    6. `active`: boolean
    7. `email`: text
    8. `password`: text (hashed)
    9. `salt`: text (hashed)

4. A requisição deve ser um `POST` para `/api/v1/sign-up` e receber os dados como JSON no `body`.
5. Caso tudo dê certo retornar `201` ou erros de acordo com a validação:
    1. `400`: Má formatação de dados.

## Requisitos não funcionais
- Segurança: Precisamos salvar as senhas de forma segura no banco de dados.
    - Precisamos receber os dados do cliente de forma segura usando HTTPS (para prevenir network sniff)
- UI/UX: Boa experiência de uso através de uma interface bonita, elegante e moderna.
- Performance: O processo de criação de conta deve ser rápido.

## Você deve
- Criar a base do projeto com um endpoint inicial para criação de conta.
- Criar a base do projeto com uma página inicial para a interface de criação de conta
- Configurar as bibliotecas base

## Você não deve
- Implementação qualquer funcionalidade que não esteja relacionada com sign-up (criação de contas).
- Não vamos realizar nenhum envio de e-mail no momento. Apenas processar requisição, enviar ao banco de dados e retornar com sucesso.

## Tecnologias (Stack)
React.js, Next.js, React-Hook-Form, Shadcn, Tailwind, Supabase, TRCP.

## Critérios de aceitação
- Temos uma página para criar uma nova conta em `/auth/sign-up`.
- A página contém um formulário com validação.
- A plataforma consegue se comunicar com a API para enviar os dados e receber uma resposta.
- Estamos informando possíveis erros.
    - Mostrar um alert em vermelho no formulário.
- Estamos informando o sucesso de criação da conta.
    - Navegar para `/auth/sign-up/success`

## Resultado
Pessoas conseguem criar uma nova conta na plataforma.