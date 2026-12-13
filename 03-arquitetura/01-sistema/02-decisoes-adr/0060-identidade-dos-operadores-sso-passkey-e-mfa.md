---
id: ADR-0060
status: aprovado
deriva_de: [01-requisitos-funcionais/05-backoffice (RF-BKO-ACESSO-001 a -008, RF-BKO-MCP-001, RF-BKO-API-001; BKO-P-16, BKO-P-17, BKO-P-20), 98-prompt/2026-12-13-007-backoffice-v1.md, ADR-0015, ADR-0003, 08-governanca/backlog/perguntas-em-aberto.md (PQ-063)]
afeta: [web-admin-app, mcp-backoffice, servicos-cqrs, codigo/infra]
atualizado: 2026-12-13
aprovado_em: 2026-12-13   # revisão holística (05-backoffice)
---

# ADR-0060 — Identidade dos operadores: pool do backoffice com SSO entre canais, passkey preferida e MFA obrigatório

## Contexto

- O responsável pediu (2026-12-13) que o backoffice use "SSO com MFA, preferencialmente passkey", com o Cognito, e que o servidor MCP também use "login via SSO e MFA".
- O ADR-0015 (aprovado) já separa o pool das famílias (Google federado) de um **pool do backoffice** com MFA, mas deixou em aberto quem são os operadores e qual IdP (PQ-063, adiada; `ADI-008`).
- Agora há três canais para o mesmo operador: o frontend (`web-admin-app`), a API de gestão (scripts e integrações) e o servidor MCP (clientes de IA). Sem um login único, cada canal teria a própria credencial, e uma credencial fixa (chave de API) não tem MFA nem dono.
- No Cognito (pesquisa de 2026-12-13): passkeys (WebAuthn) só funcionam no **managed login** e no fluxo `USER_AUTH` (escolha do primeiro fator); com `WebAuthnConfiguration.FactorConfiguration = MULTI_FACTOR_WITH_USER_VERIFICATION`, a passkey com verificação do usuário **satisfaz o MFA**; o usuário precisa de outro método de MFA cadastrado para não ficar trancado. Há relatos antigos de que MFA "obrigatório" no pool escondia a passkey e a documentação do Amplify ainda diz que MFA e passwordless não convivem no mesmo usuário: o comportamento precisa ser provado num pool de `dev` antes da implementação.
- Para usuários **federados** (Google Workspace, SAML), o MFA do pool não se aplica: quem garante o MFA é o IdP.

## Decisão

1. **Um pool do backoffice por ambiente** (`mfp-<env>-backoffice`), separado do pool das famílias (mantém o ADR-0015), plano Essentials, managed login em `auth.admin.my-family-pal.com` (dev: `auth.admin.dev.my-family-pal.com`).
2. **Usuários nativos do pool, sem cadastro aberto:** convite pelo administrador da plataforma (`AdminCreateUser` pela API de gestão), e-mail do domínio da equipe; os primeiros administradores de cada ambiente vêm do IaC. Federação com o Google Workspace fica para depois (BKO-P-16, `BL-BKO-03`).
3. **Fatores:** fluxo `USER_AUTH` com **passkey** como primeiro fator preferido, `UserVerification = required` e `FactorConfiguration = MULTI_FACTOR_WITH_USER_VERIFICATION`; **TOTP** como segundo método obrigatório (reserva e segundo fator quando o operador entra sem a passkey). SMS e código por e-mail desligados. A senha exigida pelo cadastro do Cognito é gerada aleatoriamente e nunca mostrada ao operador; o login por senha sozinho não é oferecido (a senha só aparece combinada com TOTP).
4. **SSO entre canais:** os três canais usam o mesmo managed login (cookie de sessão do domínio de autenticação). Cada canal tem o próprio **app client** (público, Authorization Code + PKCE, sem segredo):

   | App client | Canal | Token de acesso | Renovação |
   |---|---|---|---|
   | `web-admin-app` | Frontend | 15 min | até 8 h |
   | `admin-api-cli` | Scripts e integrações (porta de retorno em `localhost`) | 60 min | até 8 h |
   | `mcp-<cliente>` | Um por cliente MCP cadastrado (Claude Code, Claude Desktop/claude.ai), com os endereços de retorno do cliente | 60 min | até 8 h |

   Um único **resource server** do Cognito (`admin-api`) define os escopos; o servidor MCP tem audiência própria (ADR-0062). "Sair de todos os aparelhos e clientes" chama `GlobalSignOut`/`AdminUserGlobalSignOut`.
5. **Papéis = grupos do Cognito** (`platform-admin`, `support`, `catalog-curator`, `viewer`), levados em `cognito:groups`; a API de gestão reverifica em toda chamada (ADR-0061).
6. **Reautenticação:** ações irreversíveis exigem `auth_time` de até 5 minutos; quando o token é mais antigo, a API responde `reauth_required` e o cliente abre o managed login com `prompt=login` (o frontend direto; API e MCP por um link no navegador).
7. **Proteções do pool:** proteção contra ameaças (plano Essentials ou Plus, a decidir pelo custo) com bloqueio depois de 5 falhas; logs de autenticação do Cognito para a conta de segurança (RNF-OBS-007); WAF no domínio de autenticação.
8. **Primeira tarefa da implementação:** um teste de aceitação num pool de `dev` que prova a combinação "passkey satisfaz MFA + TOTP obrigatório como reserva" no managed login. Se o Cognito não aceitar, o plano B é MFA **opcional** no pool com a regra "todo operador tem passkey e TOTP" aplicada pelo convite e verificada todo dia por um job que desativa quem estiver sem os dois métodos (registrado como pergunta 1).

## Alternativas consideradas

- **Federação com o Google Workspace já na v1:** SSO "corporativo" de verdade, mas o MFA e a passkey ficam no Workspace (fora do Cognito e do que o pedido chama de "vamos usar o Cognito para isso"), e a equipe ainda não tem Workspace confirmado. Fica como evolução.
- **IAM Identity Center como IdP do backoffice:** já é usado para as contas AWS, mas mistura o acesso à console da AWS com o acesso aos dados das famílias e exigiria SAML no pool. Rejeitado na v1.
- **Chave de API para integrações:** sem MFA, sem dono e difícil de girar. Rejeitado (BKO-P-17).
- **Um app client para todos os canais:** um token vazado de um script daria acesso de frontend e de MCP; a revogação seria tudo ou nada. Rejeitado.

## Consequências

- (+) Um login forte e resistente a phishing para tudo o que o operador faz; nenhuma credencial fixa.
- (+) Revogar um cliente (um app client ou um token de renovação) não derruba os outros.
- (−) Passkey só no managed login: o frontend não pode ter tela de login própria.
- (−) Cada cliente MCP novo exige cadastro de um app client (sem cadastro dinâmico; ver ADR-0062).
- (−) Dependência de um comportamento do Cognito ainda não provado (passkey como MFA com MFA obrigatório).

## Perguntas em aberto

1. Se o teste do item 8 falhar, aceitar o plano B (MFA opcional no pool + verificação diária dos dois métodos)?
2. Proteção contra ameaças: plano Essentials (só bloqueio de credenciais) ou Plus (adaptativa, custo por usuário ativo)?
3. Restringir o managed login do backoffice por IP ou país no WAF (RNF-ADMIN-SEG-003)?

## Fontes

- [Authentication flows — Amazon Cognito](https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-authentication-flow-methods.html)
- [WebAuthnConfigurationType — Amazon Cognito API](https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_WebAuthnConfigurationType.html)
- [Clarification on supporting passkeys with MFA in AWS Cognito — re:Post](https://repost.aws/questions/QUjnTblFVMTzqCLO6zrzbMOw/clarification-on-supporting-passkeys-with-mfa-in-aws-cognito)
- [Passwordless — Amplify docs](https://docs.amplify.aws/vue/build-a-backend/auth/concepts/passwordless/)
