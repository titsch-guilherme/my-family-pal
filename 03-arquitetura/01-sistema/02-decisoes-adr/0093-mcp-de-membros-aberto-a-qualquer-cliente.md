---
id: ADR-0093
status: aprovado
deriva_de: [DEC-2459, DEC-2461, ADR-0084, ADR-0015, 01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp (RF-IA-MCP-002, RF-IA-MCP-010; RN-IA-MCP-003, RN-IA-MCP-013)]
afeta: [mcp-membros, servico-identidade-familia, codigo/contratos/family, codigo/infra, app-android, app-ios, web-app]
atualizado: 2026-12-28
---

# ADR-0093 — MCP para membros aberto a qualquer cliente de IA, com permissão por cliente

## Contexto

- O ADR-0084 (item 4) aceitava só uma lista fechada de clientes de IA. Em 2026-12-28 o responsável mudou a decisão: "o acesso aos dados segue a autenticação do membro [...] não vamos limitar qual client de IA ele pode usar" (`DEC-2459`).
- O Cognito aceita o cadastro automático de clientes (DCR, RFC 7591) e documentos de identificação (CIMD). Um cliente cadastrado por DCR informa o próprio nome e o próprio endereço de retorno, sem prova de quem é.
- **O CIMD não abre a qualquer endereço:** o Cognito recusa um padrão que seja só o curinga, como `https://*`. E, com uma política CIMD no pool, os metadados do login anunciam o CIMD, e um cliente que o prefira seria recusado se não estivesse na lista, mesmo com o DCR ligado.
- **Risco que a lista fechada cobria:** quem já tem o login aberto no navegador não vê tela nenhuma ao abrir um link de autorização. Com cadastro livre, um link malicioso ganharia, com um clique, um token que alcança os dados da pessoa, da família e dos dependentes. O responsável escolheu uma permissão no app, uma vez por cliente, e um período de acesso liberado antes dela, para a primeira conexão não travar.
- Um cliente cadastrado por DCR nasce com todos os provedores de login do pool e pode pedir `openid`, `email` e `profile`, mesmo fora da lista de escopos.

## Decisão

1. **Só cadastro automático (DCR).** O pool das famílias liga `DcrConfiguration` com registro sem token inicial, só para `authorization_code`, e com o escopo do servidor MCP como único escopo próprio. O registro de máquina (`client_credentials`) fica desligado. A política CIMD, o app client `mcp-members` e o documento do Muse (`DEC-2458`) saem. O Cognito exige PKCE dos clientes públicos cadastrados assim. **Quem já estava conectado pelo CIMD (Claude e Muse) conecta de novo, uma vez.**
2. **Permissão por cliente.** O `servico-identidade-familia` guarda, com a liberação da pessoa, os clientes que ela permitiu, pelo `client_id`. A primeira chamada de um cliente não permitido cria um pedido. Ele funciona por um período único de 24 horas, contado do login (`auth_time`), e não da chamada: senão um clique só autorizaria vários clientes, usados um por dia. Passado o período, toda chamada responde `client_approval_required`. O pedido entra no topo da pilha de avisos do Início. "Permitir" e "Recusar" são comandos feitos só pela interface.
3. **O que identifica o cliente na tela.** O nome é o que o cliente informou, e a tela diz isso. O site são os domínios de todos os endereços de retorno registrados, que é para onde o código do login pode ir. Só endereço no próprio aparelho aparece como "um app no seu computador". Cliente com retorno para um endereço numérico, ou com domínios demais para mostrar, é recusado. O servidor lê o cadastro no Cognito (`DescribeUserPoolClient`), e nunca busca um endereço que o cliente informou.
4. **Só os três apps recebem dados no token.** O gatilho de emissão trata como cliente de IA todo app client que não seja o do web, do Android ou do iPhone. Esse token não leva dado pessoal nem os escopos `openid`, `email`, `phone`, `profile` e `aws.cognito.signin.user.admin`. Conta que só tem senha é recusada por ele. O gatilho lê os ids dos três apps num parâmetro e, se não conseguir ler, recusa o login.
5. **O que não muda.** A liberação individual no backoffice, o aviso e o aceite, a conferência em toda chamada, a audiência e o escopo do token, o token derivado, os limites, a prévia de confirmação e a lista de conexões do ADR-0084. `/api` e `/agent` continuam aceitando só os app clients dos apps.

## Alternativas consideradas

| Opção | Motivo |
|---|---|
| Manter a lista fechada | Rejeitada pelo responsável (`DEC-2459`): cada cliente novo dependeria de um deploy |
| CIMD com lista e DCR juntos | Rejeitada: um cliente fora da lista que prefira o CIMD seria recusado, e o Cognito não exige PKCE dele |
| Só o login, sem permissão no app | Não escolhida pelo responsável: deixa o clique único em link malicioso |
| Tela de consentimento própria no meio do login | Rejeitada: o login gerenciado do Cognito não tem esse passo, e um servidor de autorização próprio seria muito mais código de segurança para manter |

## Consequências

- (+) A pessoa usa o cliente que quiser, sem esperar a equipe.
- (+) Um cliente desconhecido perde o acesso em 24 horas sem um toque consciente no app, e a pessoa vê o pedido no Início.
- (−) **Dentro das 24 horas o risco do clique único continua:** um link malicioso ainda alcança os dados nesse tempo. É o preço da primeira conexão sem atrito.
- (−) O cliente que se cadastra de novo pede de novo.
- (−) O endpoint de cadastro é público, e o pool passa a ter o teto de 10.000 clientes. Com o teto cheio, nenhum cliente novo conecta e nenhum app client novo pode ser criado; quem já está conectado e o login dos apps continuam. Antes de `prod`: limite de taxa em `/oauth2/register` com o AWS WAF (cerca de US$ 7 por mês, aprovado) e limpeza periódica dos clientes sem uso.
- (−) O Cognito só exige PKCE dos clientes públicos. Um cliente cadastrado com segredo pode conectar sem ele.
- (−) O Cognito dá aos clientes cadastrados sozinhos todas as formas de entrar do pool, então a página de login mostra também e-mail e senha. Conta só com senha é recusada depois de digitar; conta com o Google ligado também consegue entrar com a senha dela (`DIV-2452`).
- (−) O nome mostrado pode mentir. O site e o texto da tela reduzem o engano, mas quem decide é a pessoa.

## Relação com outras decisões

- **Substitui** a parte do item 4 do ADR-0084 que limita os clientes e a alternativa rejeitada "Aceitar qualquer cliente MCP". O resto do ADR-0084 vale.
- **Complementa** o ADR-0015 (pool das famílias e gatilho de emissão).

## A conferir em `dev`

1. Um cliente que se cadastra sozinho conecta com a conta Google, renova o token e é recusado sem PKCE.
2. O Muse, que pediu um client ID quando só havia a lista, se cadastra sozinho. Se não, ele ganha um app client fixo por ambiente.

## Fontes

- [Documentos de identificação de clientes (CIMD) no Amazon Cognito](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-client-id-metadata.html)
- [Cadastro dinâmico de clientes no Amazon Cognito](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-dynamic-client-registration.html)
- [`AWS::Cognito::UserPool DcrConfiguration`](https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-properties-cognito-userpool-dcrconfiguration.html)
- [MCP: Authorization (2025-11-25)](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization)
