---
id: ARQ-SEGURANCA-AUTENTICACAO
status: proposto
deriva_de: [AGENTS.md, 01-requisitos-funcionais/01-identidade-e-familia, 01-requisitos-funcionais/04-assistente-ia, 02-requisitos-nao-funcionais/01-sistema/seguranca, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade, 02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente, 05-design/telas/identidade-e-familia.md]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, api-agente, web-app, app-android, app-ios, web-admin-app, landing-page]
atualizado: 2026-12-07
---

# Segurança e autenticação

Quem confia em quem: identidade com Amazon Cognito e Google, claims de família/papel, autorização nos serviços, backoffice separado, dependente sem conta e como o **assistente age com as capacidades do usuário que está no chat**.

| Documento | Conteúdo |
|---|---|
| `README.md` | Identidade, tokens, autorização, backoffice, dependente, fronteiras de confiança (este arquivo) |
| [`assistente-com-capacidades-do-usuario.md`](assistente-com-capacidades-do-usuario.md) | Como o `api-agente` incorpora as capacidades do usuário: validação, filtragem de ferramentas, delegação do token (opções comparadas), confirmação, prompt injection, auditoria |

ADRs: [ADR-0015](../02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (identidade), [ADR-0017](../02-decisoes-adr/0017-assistente-com-capacidades-do-usuario.md) (assistente). Rede, WAF e contas: `03-arquitetura/01-sistema/07-infraestrutura/`.

## 1. Identidade dos usuários finais (Cognito + Google)

| Item | Proposta |
|---|---|
| Provedor | **Amazon Cognito User Pool**, um por ambiente (`mfp-prod-users`, `mfp-dev-users`), na conta do ambiente |
| Login | **Google** como IdP federado (OIDC) e, atrás do toggle `auth.password-sign-in.enabled`, **e-mail e senha** no mesmo pool (autocadastro decidido pelo `PreSignUp`, código por e-mail, `USER_PASSWORD_AUTH`, vínculo do Google ao usuário nativo confirmado), em dev e prod: [ADR-0071](../02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md) (aprovado em 2026-12-14). Um cliente OAuth do Google por ambiente, com redirect `https://auth.<domínio-do-ambiente>/oauth2/idpresponse`. Managed login em aba do navegador aceito para o Google (PQ-060). Criar senha para usuário Google: backlog (PQ-059, [ADR-0015](../02-decisoes-adr/0015-identidade-cognito-com-google-federado.md#contas-nativas-e-vínculo-de-contas--direção-para-o-backlog-pq-059-não-implementado)) |
| Domínio | Login gerenciado do Cognito em domínio próprio: `auth.my-family-pal.com` (prod) e `auth.dev.my-family-pal.com` (dev). Certificado ACM em `us-east-1` |
| Fluxo | OAuth 2.0 **Authorization Code + PKCE** em todos os clientes (clientes públicos, sem client secret) |
| App clients | Um por plataforma: `android`, `ios`, `web-app`. Permite revogar, medir e ajustar callbacks por plataforma |
| Callbacks | Web: `https://my-family-pal.com/app/auth/callback`. iOS: `ASWebAuthenticationSession` com callback HTTPS do domínio associado. Android: Custom Tabs (Auth Tab quando disponível) com redirect HTTPS verificado por App Link. Esquema customizado só como contingência (ver `02-por-componente/app-*`) |
| Atributos | `email`, `name`, `picture` mapeados do Google. O `sub` do Cognito é a identidade técnica; o domínio usa `userId` próprio (ver `03-arquitetura/01-sistema/04-dados`) |
| Plano do Cognito | **Essentials** (aceito, PQ-061): necessário para personalizar o access token (pre-token generation v2). Custo por MAU em `02-requisitos-nao-funcionais/01-sistema/custos` |
| Acesso ao `dev` | Só contas Google convidadas (PQ-073): gatilho Pre sign-up + revalidação no pre-token contra uma allowlist de e-mails (SSM Parameter Store, fora do repositório), ligado por configuração só em `dev`; allowlist de IP no WAF opcional. Ver [ADR-0015, evolução](../02-decisoes-adr/0015-identidade-cognito-com-google-federado.md#dev-só-com-contas-google-convidadas-proposto) |
| Primeiro login | O cliente chama `CMD-RegisterUserAccount` (idempotente) logo após o primeiro token; sem família, segue para o fluxo de primeira família ou de aceite de convite |

### Tokens

| Token | Validade proposta | Uso |
|---|---|---|
| Access token (JWT) | 15 min | `Authorization: Bearer` em `/api` e `/agent` |
| ID token | 15 min | Só no cliente (nome, foto). Nunca enviado às APIs |
| Refresh token | 30 dias, com rotação e revogação habilitadas | Renovação silenciosa; nunca sai do cliente (nem para o `api-agente`) |

Armazenamento no cliente:
- **Android**: armazenamento cifrado com chave no Android Keystore.
- **iOS**: Keychain (`kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly`).
- **web-app**: access token só em memória. Refresh token em cookie `HttpOnly; Secure; SameSite=Strict; Path=/api/auth` emitido por um pequeno endpoint *token handler* em `/api/auth/*` (mesmo domínio, rotas sem autorizador JWT porque autenticam pelo cookie), nunca em `localStorage`. Adotado em 2026-12-14 (PQ-062, DEC-300): rotas `POST /api/auth/v1/{token,refresh,logout}`; a alternativa de refresh só em memória foi descartada.

### Escopos (resource servers do Cognito)

| Resource server | Escopos | Exigido em |
|---|---|---|
| `mfp-api` | `family.read`, `family.write`, `nutrition.read`, `nutrition.write`, `health.read`, `health.write` | Rotas `/api/<servico>/v1/queries/*` (`.read`) e `/commands/*` (`.write`) no autorizador JWT do API Gateway |
| `mfp-agent` | `chat` | `/agent/*` |

Os app clients de usuário final pedem todos os escopos acima. Escopos são uma barreira grossa (por domínio e leitura/escrita); a decisão fina é sempre do serviço.

### Claims de família e papel (pre-token generation)

Um gatilho Lambda de **pre-token generation (evento v2)**, mantido pelo `servico-identidade-familia` (lê só a tabela dele), acrescenta ao access token:

| Claim | Exemplo | Uso |
|---|---|---|
| `mfp:uid` | `01JF8X...` | `userId` interno |
| `mfp:memberships` | `01JF8Y...:admin` (lista curta, separada por espaço) | Famílias e papel em cada uma: `admin` (Administrador), `member` (Membro adulto) ou `dependent` (Dependente com conta vinculada; derivado do tipo, não é papel). Nomes conforme `00-visao/glossario` e `RN-IDF-MEMBRO-001` |
| `mfp:guardian_of` | `01JF8Z...` (lista de `memberId`) | Menores que o usuário gerencia (todo `admin` é responsável por todos os dependentes da família, PQ-025) |

Regras:
1. Claims são **dicas assinadas** para UI, roteamento e filtragem de ferramentas do assistente. **A autorização final usa os dados do próprio serviço** (projeção de membros), porque claims podem ficar desatualizadas por até a validade do token.
2. Após `EVT-MemberJoined`, `EVT-MemberRoleChanged`, `EVT-AccountLinkedToMember` ou remoção, o cliente força renovação do token (refresh) para obter claims novas.
3. Tamanho do token: a lista de famílias tem limite (proposta: 10). Acima disso, o token carrega só a família ativa.
4. Se o gatilho falhar, o login falha (fail closed) — alarme dedicado.

## 2. Autorização

```mermaid
flowchart LR
  req[Requisição com access token] --> waf{WAF / rate limit}
  waf --> gw{API Gateway<br/>autorizador JWT:<br/>assinatura, iss, client_id, exp, escopo}
  gw --> svc{Handler do serviço}
  svc --> m{É membro ativo da família<br/>do recurso? projeção local}
  m -->|não| deny[403]
  m -->|sim| r{Papel / responsável<br/>permite a ação?}
  r -->|não| deny
  r -->|sim| ok[Executa]
```

| Camada | Verifica | Não verifica |
|---|---|---|
| WAF (borda) | Taxa por IP, regras gerenciadas, bloqueio geográfico se definido | Identidade |
| API Gateway (autorizador JWT) | Token válido do User Pool certo, escopo da rota | Família, papel, propriedade |
| Serviço (handler) | Pertença à família do recurso, papel, relação de responsável, regras de negócio | — (é a decisão final) |

Matriz inicial de permissões (identidade-família): ver colunas "Quem pode" em [`catalogo-identidade-familia.md`](../03-cqrs-e-eventos/catalogo-identidade-familia.md). Para os dados dos membros (alimentação e saúde), decisão do responsável em 2026-12-07:

| Quem age | Dados de um adulto da família (inclusive saúde e medidas) | Dados de um dependente da família | Dados da família (cardápio, receitas) |
|---|---|---|---|
| Adulto ativo (`admin` ou `member`) | Vê e edita — os próprios e os de **qualquer outro adulto** (PQ-028, PQ-144; sem fluxo de consentimento entre adultos) | `admin`: vê e edita (é responsável, PQ-025). `member` não administrador: ver pergunta 7 | Conforme os RF de cada módulo |
| Dependente com conta vinculada (`dependent`) | Não vê dados de saúde de outros membros | Vê os próprios dados, registra o próprio progresso e altera as próprias metas, objetivos e treinos (PQ-026, revisto em 2026-12-08) | Vê o cardápio |
| Assistente | Exatamente as permissões de quem está no chat ([`assistente-com-capacidades-do-usuario.md`](assistente-com-capacidades-do-usuario.md)) | idem | idem |

Implementação: o serviço confere na projeção local de membros que quem age e o dono do dado são membros ativos da **mesma família** e aplica a linha da tabela pelo tipo (`kind`) e papel; claims só ajudam a UI e a filtragem de ferramentas. Nenhuma regra de "adulto não vê dados de outro adulto" deve existir nos serviços.

### Sair da família e excluir conta (PQ-030)

O perfil do usuário tem **"Sair da família"** (`CMD-LeaveFamily`: a conta continua) e **"Excluir conta"** (`CMD-DeleteUserAccount`, com reautenticação recente; não exposto ao assistente). Excluir a conta faz a saída da família, exclui os dados do usuário **inclusive os que estavam na família** em todos os serviços (`EVT-UserAccountDeleted`, consumo idempotente) e remove o usuário do Cognito (`AdminDeleteUser`). Passo a passo no [ADR-0015, evolução](../02-decisoes-adr/0015-identidade-cognito-com-google-federado.md#exclusão-de-conta-proposto).

Opção futura: centralizar políticas em **Amazon Verified Permissions** (Cedar) se a matriz crescer; até lá, políticas em código com testes por papel.

## 3. Backoffice (`web-admin-app`)

| Item | Proposta |
|---|---|
| Identidade | **User Pool separado** por ambiente (`mfp-<env>-backoffice`), sem cadastro aberto (usuários criados por administradores/IaC) |
| Login | Usuário do pool com **MFA obrigatório**; na v1 do backoffice (aprovado em 2026-12-13), **passkey com verificação do usuário** como fator principal e TOTP de reserva, só no login gerenciado ([ADR-0060](../02-decisoes-adr/0060-identidade-dos-operadores-sso-passkey-e-mfa.md), `BKO-P-16`). Federação com IdP corporativo (ex.: Google Workspace) pode substituir no futuro (pergunta 5) |
| Domínio | `auth.admin.my-family-pal.com` / `auth.admin.dev.my-family-pal.com` (hosts já previstos em `03-arquitetura/01-sistema/07-infraestrutura/dominio-e-roteamento.md`) |
| Papéis | Grupos do Cognito (`cognito:groups`) espelhando os papéis de operador de `01-requisitos-funcionais/05-backoffice` (v1, decidido em 2026-12-13, `BKO-P-18`): `platform-admin` (Administrador da plataforma), `support` (Suporte), `catalog-curator` (Curador de catálogo), `viewer` (Leitura). O papel `assistant-auditor` saiu com o monitoramento do assistente (`BL-BKO-01`) |
| API | **API Gateway HTTP API administrativa separada** em `admin.my-family-pal.com/api/*` (ADR-0003), que é a **API de gestão** da v1 ([ADR-0061](../02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md)), usada também pelo servidor MCP em `/mcp` ([ADR-0062](../02-decisoes-adr/0062-servidor-mcp-do-backoffice.md)), com autorizador JWT ligado ao issuer do pool do backoffice. Tokens de usuário final não passam na API administrativa e tokens de admin não passam na API pública |
| Sessão | Access token 15 min, refresh 8 h, reautenticação para ações destrutivas |
| Auditoria | Toda ação de operador gera registro com `actor.type=operator` (ADR-0061; antes `admin`, trocado para não confundir com o papel `admin` da família), o canal (web, api ou mcp) e o motivo; acesso a dados de família exige justificativa |
| Assistente | O backoffice não usa o `api-agente` (pergunta 6); o servidor MCP do backoffice é um componente separado, sem relação de confiança com o assistente da família (ADR-0062) |

## 4. Dependente sem conta (perfil gerenciado) e vínculo posterior

```mermaid
sequenceDiagram
  autonumber
  participant R as Responsável (admin)
  participant S as servico-identidade-familia
  participant M as Dependente
  participant C as Cognito + Google

  R->>S: CMD-AddDependent (nome)
  S-->>R: Member(kind=dependent, status=active, sem userId)
  Note over R,S: Responsável opera o perfil com o próprio token (guardian_of)
  R->>S: CMD-CreateAccountLinkInvite (memberId)
  S-->>R: link /invite/{token} (type=link)
  R-->>M: share nativo do OS
  M->>C: login Google (após abrir o link)
  C-->>M: tokens (novo usuário Cognito)
  M->>S: CMD-AcceptInvite (token)
  S-->>M: EVT-AccountLinkedToMember (userId vinculado, continua dependent e gerenciado)
```

- O dependente **não existe no Cognito** até vincular uma conta. Não há credencial, sessão ou token para ele; quem age sobre o perfil é sempre um responsável, com o próprio token.
- Após o vínculo, o dependente autentica com Google como qualquer usuário; a claim `mfp:memberships` traz `<familyId>:dependent` (valor derivado de `kind=dependent`; dependente não tem papel administrativo, `RN-IDF-MEMBRO-001`). O que ele pode fazer sozinho foi decidido (PQ-026, `RN-IDF-MEMBRO-007`): vê os próprios dados e o cardápio, registra o próprio progresso, inclusive pelo assistente; não altera metas, não convida, não sai da família.
- A autonomia total do responsável é implementada por `Guardianship` + `mfp:guardian_of`, verificada no serviço.

## 5. Fronteiras de confiança

| # | Fronteira | Do lado de fora (não confiável) | Controle na fronteira |
|---|---|---|---|
| TB1 | Internet → edge | Dispositivos, navegadores, bots | TLS, CloudFront, WAF, rate limit, S3 privado via OAC |
| TB2 | Edge → API Gateway / `api-agente` | Requisições com tokens possivelmente forjados | Validação JWT (assinatura, `iss`, `client_id`, `exp`, escopo) |
| TB3 | `api-agente` ↔ LLM | **Saída do modelo** (pode ser manipulada por prompt injection) | Executor determinístico: ferramentas filtradas, schema, parâmetros de contexto fixados pelo agente, confirmação, sem ferramenta HTTP genérica |
| TB4 | `api-agente` → serviços CQRS | O agente é tratado como mais um cliente | Mesmo token do usuário; serviço reautoriza tudo |
| TB5 | Serviço → dados | — | IAM por função (cada Lambda só acessa a própria tabela), chave por família, KMS |
| TB6 | Contas AWS | Outros ambientes | Contas separadas (prod, dev, security), SCPs (ver `03-arquitetura/01-sistema/07-infraestrutura`) |
| TB7 | Backoffice → serviços | Operadores | Pool separado, MFA, rotas separadas, auditoria |
| TB8 | Sistemas externos → sistema | Dados de Google, base de alimentos, conteúdo digitado por outros membros | Validação de entrada; conteúdo tratado como dado (nunca como instrução) no assistente |

Diagrama: página 3 de [`../01-contexto-e-visao-geral/diagramas/arquitetura-macro.drawio`](../01-contexto-e-visao-geral/diagramas/arquitetura-macro.drawio).

## 6. Outros controles transversais

- **Segredos**: client secret do Google no Cognito; demais segredos no Secrets Manager/SSM. Nada no repositório.
- **Convites**: token de ≥ 128 bits, guardado como hash (chave de busca) e cifrado com a chave KMS do serviço só para compartilhar de novo o mesmo link (ADR-0041), uso único, expiração; página `/invite/{token}` com `Referrer-Policy: no-referrer` e sem scripts de terceiros (evita vazamento do token). A página é um HTML estático sem token; o navegador busca a prévia na mesma origem por `QRY-GetInvitePreview` (única query sem login, limite de taxa no WAF, mesma resposta para token inválido, expirado ou usado) e a telemetria só registra a rota normalizada `/invite/:token` (ADR-0023). Pendente: na fundação o token vai na query string de `GetInvitePreview` e pode aparecer em logs de acesso; e o formato aceito pelo cliente (16 a 128 caracteres `[A-Za-z0-9_-]`) precisa refletir o mínimo de 128 bits (≥ 22 caracteres em base64url).
- **Cabeçalhos** nas distribuições: HSTS, CSP restrita por app, `X-Content-Type-Options`, `frame-ancestors 'none'`.
- **Logs**: nunca tokens, nunca dados sensíveis; IDs em vez de nomes.
- **Dados sensíveis**: ver classificação em [`03-arquitetura/01-sistema/04-dados`](../04-dados/README.md).

## Perguntas em aberto

1. ~~Plano do Cognito (Essentials) e custo por MAU estão aceitos?~~ **Respondida (PQ-061, 2026-12-07):** Essentials aceito.
2. (PQ-062) web-app: adotar o *token handler* (cookie `HttpOnly` para o refresh token) já no MVP ou aceitar novo login a cada recarga de página? **Respondida (PQ-062, 2026-12-14, DEC-300 a DEC-304):** token handler já, em `/api/auth/v1/*`; motivo: com a sessão só em memória, abrir qualquer endereço do `/app` (deep link, aba nova, F5) manda o usuário já autenticado para o login.
3. ~~O que um dependente com conta vinculada pode fazer sozinho? Pode usar o assistente?~~ **Respondida (PQ-026, 2026-12-07):** sim, com as mesmas restrições da interface (seção 2).
4. ~~Dados de saúde de um adulto são visíveis para os outros adultos da família?~~ **Respondida (PQ-028/PQ-144, 2026-12-07):** sim, todos os adultos veem e editam os dados uns dos outros, inclusive medidas (seção 2).
5. (PQ-063, adiada pelo responsável em 2026-12-07) Quem são os usuários do backoffice e como entram (usuários no pool com MFA ou federação com IdP corporativo)?
6. O backoffice terá assistente próprio no futuro? Se sim, exige outro ADR (outro perfil de confiança).
7. Um adulto com papel `member` (não administrador) vê e edita os dados de saúde dos **dependentes** da família? PQ-028 diz "dependentes com os responsáveis" e PQ-025 faz de todo `admin` responsável; para `member` a proposta é: vê o que o cardápio da família precisa (metas de macros), sem editar. (Pergunta nova.)
8. Na exclusão de conta, o conteúdo **compartilhado** criado pelo usuário (ex.: receitas da família) também é excluído, ou permanece anonimizado como na saída da família (`RN-IDF-FAMILIA-011`)? A leitura literal de PQ-030 é excluir. (Pergunta nova.)
9. `dev` com allowlist: quem mantém a lista de e-mails e a allowlist de IP no WAF entra já ou só se houver abuso? (Proposta: lista mantida pelo responsável; WAF só sob demanda.)
