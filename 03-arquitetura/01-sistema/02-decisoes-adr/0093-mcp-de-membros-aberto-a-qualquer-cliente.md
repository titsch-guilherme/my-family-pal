---
id: ADR-0093
status: proposto
deriva_de: [DEC-2459, ADR-0084, ADR-0015, 01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp (RF-IA-MCP-002, RF-IA-MCP-010; RN-IA-MCP-003, RN-IA-MCP-013)]
afeta: [mcp-membros, servico-identidade-familia, codigo/contratos/family, codigo/infra, app-android, app-ios, web-app]
atualizado: 2026-12-28
---

# ADR-0093 — MCP para membros aberto a qualquer cliente de IA, com permissão por cliente

## Contexto

- O ADR-0084 (item 4) aceitava só uma lista fechada de clientes de IA. Em 2026-12-28 o responsável mudou a decisão: "o acesso aos dados segue a autenticação do membro [...] não vamos limitar qual client de IA ele pode usar" (`DEC-2459`).
- O Cognito aceita o cadastro automático de clientes (DCR, RFC 7591) e documentos de identificação (CIMD). Um cliente cadastrado por DCR informa o próprio nome e o próprio endereço de retorno, sem prova de quem é.
- **Risco que a lista fechada cobria:** quem já tem o login aberto no navegador não vê tela nenhuma ao abrir um link de autorização. Com cadastro livre, um link malicioso ganharia, com um clique, um token que alcança os dados da pessoa, da família e dos dependentes. O responsável escolheu uma permissão no app, uma vez por cliente, e um período curto de acesso liberado antes dela, para a primeira conexão não travar.
- Um cliente cadastrado por DCR nasce com todos os provedores de login do pool e pode pedir `openid`, `email` e `profile`, mesmo fora da lista de escopos.

## Decisão (proposta)

1. **Cadastro aberto.** O pool das famílias liga `DcrConfiguration` com registro sem token inicial, só para `authorization_code`, e com o escopo do servidor MCP como único escopo próprio. A política CIMD passa a aceitar qualquer endereço `https`. O registro de máquina (`client_credentials`) fica desligado.
2. **Permissão por cliente.** O `servico-identidade-familia` guarda, com a liberação da pessoa, os clientes que ela permitiu, pelo `client_id`. A primeira chamada de um cliente não permitido cria um pedido e abre um período único de 15 minutos em que ele funciona. Passado o período, toda chamada responde `client_approval_required`. O pedido entra no topo da pilha de avisos do Início. "Permitir" e "Recusar" são comandos feitos só pela interface.
3. **O que identifica o cliente na tela.** O nome é o que o cliente informou, e a tela diz isso. O site é o domínio do endereço de retorno registrado, que é para onde o código do login vai de verdade. Endereço no próprio aparelho aparece como "um app no seu computador".
4. **Só os três apps recebem dados no token.** O gatilho de emissão passa a tratar como cliente de IA todo app client que não seja o do web, do Android ou do iPhone. Esse token não leva dado pessoal nem os escopos `openid`, `email` e `profile`, e login com senha por ele é recusado. O gatilho lê os ids dos três apps num parâmetro e, se não conseguir ler, recusa.
5. **O que não muda.** A liberação individual no backoffice, o aviso e o aceite, a conferência em toda chamada, a audiência e o escopo do token, o token derivado, os limites, a prévia de confirmação e a lista de conexões do ADR-0084. `/api` e `/agent` continuam aceitando só os app clients dos apps.

## Alternativas consideradas

| Opção | Motivo |
|---|---|
| Manter a lista fechada | Rejeitada pelo responsável (`DEC-2459`): cada cliente novo dependeria de um deploy |
| Só o login, sem permissão no app | Não escolhida pelo responsável: deixa o clique único em link malicioso |
| Tela de consentimento própria no meio do login | Rejeitada: o login gerenciado do Cognito não tem esse passo, e um servidor de autorização próprio seria muito mais código de segurança para manter |

## Consequências

- (+) A pessoa usa o cliente que quiser, sem esperar a equipe.
- (+) Um cliente desconhecido perde o acesso em 15 minutos sem um toque consciente no app, e a pessoa vê o pedido no Início.
- (−) **Dentro dos 15 minutos o risco do clique único continua:** um link malicioso ainda alcança os dados nesse tempo. É o preço da primeira conexão sem atrito.
- (−) O cliente que se cadastra de novo pede de novo.
- (−) O endpoint de cadastro é público, e o pool passa a ter o teto de 10.000 clientes. Clientes sem uso precisam de limpeza periódica.
- (−) O nome mostrado pode mentir. O site e o texto da tela reduzem o engano, mas quem decide é a pessoa.

## Relação com outras decisões

- **Substitui** a parte do item 4 do ADR-0084 que limita os clientes e a alternativa rejeitada "Aceitar qualquer cliente MCP". O resto do ADR-0084 vale.
- **Complementa** o ADR-0015 (pool das famílias e gatilho de emissão).

## Perguntas em aberto

1. **PKCE.** O Cognito exige PKCE dos clientes públicos cadastrados por DCR, mas a revisão do PR 1024 viu, em dev, um pedido de cliente CIMD sem `code_challenge` seguir adiante. Antes de abrir a política CIMD a qualquer endereço, conferir se há como exigir. Se não houver, a abertura fica só pelo cadastro automático, e o CIMD continua com a lista conhecida.

## Fontes

- [Cadastro dinâmico de clientes no Amazon Cognito](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-dynamic-client-registration.html)
- [`AWS::Cognito::UserPool DcrConfiguration`](https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-properties-cognito-userpool-dcrconfiguration.html)
- [MCP: Authorization (2025-11-25)](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization)
