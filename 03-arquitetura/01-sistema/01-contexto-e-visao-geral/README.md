---
id: ARQ-CONTEXTO
status: proposto
deriva_de: [AGENTS.md, 00-visao/proposta-de-valor, 01-requisitos-funcionais, 02-requisitos-nao-funcionais/01-sistema]
afeta: [landing-page, web-app, web-admin-app, app-android, app-ios, api-agente, servicos-cqrs]
atualizado: 2026-12-07
---

# Contexto e visão geral (arquitetura macro)

Visão do My Family Pal de fora (C4 nível 1 — contexto) e de dentro (C4 nível 2 — containers). Cada container tem sua arquitetura interna em `03-arquitetura/02-por-componente/<componente>/`.

Diagrama editável (diagrams.net / draw.io): [`diagramas/arquitetura-macro.drawio`](diagramas/arquitetura-macro.drawio), com três páginas:

1. **Contexto** — atores e sistemas externos.
2. **Containers / AWS por ambiente** — contas, edge com paths, serviços.
3. **Identidade e assistente** — usuário → Cognito/Google → token → `api-agente` → ferramentas → API CQRS com o token do usuário.

Os diagramas Mermaid abaixo são a versão textual e devem ser mantidos coerentes com o `.drawio`.

## 1. Contexto (C4 nível 1)

### Atores

| Ator | Descrição | Como usa o sistema |
|---|---|---|
| Visitante | Pessoa conhecendo o produto | Landing page em `my-family-pal.com` |
| Membro adulto da família | Usuário autenticado com conta Google | Apps Android/iOS, `web-app` em `/app`, assistente |
| Administrador da família | Membro adulto com permissão de gerir a família (convidar, gerenciar dependentes, promover) | Mesmos canais do membro |
| Dependente (perfil gerenciado) | Membro sem login próprio; gerido pelo responsável. Pode vincular conta Google depois | Indiretamente, pelo responsável; após vínculo, pelos apps |
| Convidado | Pessoa que recebeu um link de convite | Abre `my-family-pal.com/invite/{token}` → app ou web |
| Administrador do backoffice | Equipe que opera o produto | `web-admin-app` em `admin.my-family-pal.com` |

### Sistemas externos

| Sistema | Papel | Detalhe |
|---|---|---|
| Google (OAuth 2.0 / OIDC) | IdP federado no Cognito: login com conta Google | `03-arquitetura/01-sistema/06-integracoes` |
| Google Play e Apple App Store | Distribuição dos apps; verificação de App Links / Universal Links | `03-arquitetura/01-sistema/06-integracoes` |
| Mecanismo de share do OS | Envio do link de convite (WhatsApp, SMS, e-mail etc. escolhidos pelo usuário) | Sem integração de servidor |
| Firebase | Crashlytics, analytics e (futuro) push nos apps mobile | `03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles`, `03-arquitetura/01-sistema/06-integracoes` |
| Provedor de LLM (proposto: Amazon Bedrock) | Modelo de linguagem do assistente; inferência na região primária `us-east-1` (PQ-053) | ADR-0024 (proposto, **decisão adiada** para a implementação do `api-agente`) |
| Google Analytics 4 | Analytics de produto e funil nos frontends web (landing, web-app, web-admin-app), carregado só após consentimento | ADR-0012 (evolução decidida), `03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles` |
| Base de alimentos e código de barras | Composição nutricional e busca por código de barras | Catálogo dos EUA primeiro (PQ-147): USDA FoodData Central + Open Food Facts; TACO/TBCA para o Brasil (secundária) — [`06-integracoes`](../06-integracoes/README.md) |

```mermaid
flowchart LR
  visitante([Visitante])
  membro([Membro adulto /<br/>administrador da família])
  dependente([Dependente - perfil gerenciado<br/>sem login])
  convidado([Convidado])
  backoffice([Administrador do backoffice])

  mfp[["My Family Pal<br/>hub da família, AI Native<br/>(landing, apps, web, API, assistente)"]]

  google[(Google<br/>OAuth/OIDC)]
  lojas[(Google Play /<br/>App Store)]
  share[(Share nativo do OS)]
  firebase[(Firebase)]
  llm[(Provedor LLM<br/>Amazon Bedrock - proposto, adiado)]
  alimentos[(Base de alimentos /<br/>código de barras<br/>USDA FDC, Open Food Facts)]
  ga4[(Google Analytics 4<br/>web, após consentimento)]

  visitante -->|conhece o produto| mfp
  membro -->|usa apps, web e assistente| mfp
  membro -. gerencia .-> dependente
  convidado -->|abre link de convite| mfp
  backoffice -->|opera e modera| mfp
  membro -->|compartilha convite| share
  share -->|entrega link| convidado

  mfp -->|login federado| google
  mfp -->|distribuição, verificação de links| lojas
  mfp -->|crash, analytics, push| firebase
  mfp -->|inferência| llm
  mfp -->|consulta nutricional| alimentos
  mfp -.->|eventos de produto web| ga4
```

## 2. Containers (C4 nível 2)

### Clientes e edge

| Container | Tecnologia | Endereço (prod) | Responsabilidade | Arquitetura |
|---|---|---|---|---|
| `landing-page` | React 19 + Vite com pré-renderização, S3 + CloudFront (ADR-0021) | `my-family-pal.com` | Página comercial (SEO); fallback dos links de convite | [`03-arquitetura/02-por-componente/landing-page`](../../02-por-componente/landing-page/README.md) |
| `web-app` | React 19 (SPA) em microfrontends: shell + remotes por domínio com webpack 5 + Module Federation 2, S3 + CloudFront (ADR-0032) | `my-family-pal.com/app` | Funcionalidades equivalentes aos apps; aceite de convite pela web | [`03-arquitetura/02-por-componente/web-app`](../../02-por-componente/web-app/README.md) |
| `web-admin-app` | React 19 + Vite (SPA), S3 + CloudFront (ADR-0021) | `admin.my-family-pal.com` | Backoffice | [`03-arquitetura/02-por-componente/web-admin-app`](../../02-por-componente/web-admin-app/README.md) |
| `mcp-backoffice` (proposto) | Node 26 + Fastify em Lambda, MCP Streamable HTTP (ADR-0062) | `admin.my-family-pal.com/mcp` | Servidor MCP do backoffice: todas as operações da API de gestão para clientes de IA dos operadores | [`03-arquitetura/02-por-componente/mcp-backoffice`](../../02-por-componente/mcp-backoffice/README.md) |
| `mcp-membros` (sem código) | Node 26 + Fastify em Lambda, MCP Streamable HTTP (ADR-0084) | `my-family-pal.com/mcp` | Servidor MCP para membros liberados um a um: as ferramentas do assistente no cliente de IA da pessoa | [`03-arquitetura/02-por-componente/mcp-membros`](../../02-por-componente/mcp-membros/README.md) |
| `app-android` | Kotlin 2.5 + Jetpack Compose, multi-módulo (`core` + `feature`), minSdk 30 (ADR-0022, ADR-0031) | Google Play | App nativo (telefone, foldable, tablet) | [`03-arquitetura/02-por-componente/app-android`](../../02-por-componente/app-android/README.md) |
| `app-ios` | Swift 6.4.3 + SwiftUI, pacotes SwiftPM `core` + `feature`, iOS 26+ (ADR-0022, ADR-0031) | App Store | App nativo (iPhone, iPad) | [`03-arquitetura/02-por-componente/app-ios`](../../02-por-componente/app-ios/README.md) |
| Edge | CloudFront + AWS WAF + ACM | apex e `admin.` | TLS, cache, roteamento por path, proteção | `03-arquitetura/01-sistema/07-infraestrutura` |

### Identidade

| Container | Tecnologia | Responsabilidade |
|---|---|---|
| User Pool de clientes | Amazon Cognito (`auth.my-family-pal.com`), Google federado, Authorization Code + PKCE | Emite tokens dos usuários finais; claims de família/papel via gatilho de pre-token generation |
| User Pool do backoffice | Amazon Cognito separado, MFA obrigatório, sem cadastro aberto | Emite tokens dos administradores do backoffice |

Detalhes: [`03-arquitetura/01-sistema/05-seguranca-e-autenticacao`](../05-seguranca-e-autenticacao/README.md), ADR-0015.

### Back-end

| Container | Tecnologia (linha de base) | Endereço | Responsabilidade |
|---|---|---|---|
| API Gateway (HTTP API) pública | Autorizador JWT do User Pool de clientes | `/api/*` | Porta de entrada dos commands e queries |
| API Gateway (HTTP API) administrativa | Autorizador JWT do User Pool do backoffice | `admin.my-family-pal.com/api/*` | Rotas administrativas dos serviços (ADR-0003) |
| `servico-identidade-familia` | Lambda command-side + query-side (Fastify hexagonal, Node 26), DynamoDB | `/api/family/*` | Usuários, famílias, membros, dependentes, convites, vínculo de conta; gatilho de pre-token generation |
| `servico-alimentacao` | Lambda command-side + query-side (Fastify hexagonal, Node 26), DynamoDB | `/api/nutrition/*` | Alimentos, receitas, metas de macros, cardápio semanal |
| `servico-saude` | Lambda command-side + query-side (Fastify hexagonal, Node 26), DynamoDB | `/api/health/*` | Treinos, objetivos, progresso (dado sensível) |
| `api-agente` | Alvo: Amazon Bedrock AgentCore Runtime (sessão isolada por conversa); plano B: Lambda com response streaming (ADR-0007, sujeito a PoC). Servidor Fastify hexagonal em Node 26 (ADR-0033). DynamoDB próprio | `/agent/*` | Conversa, orquestração de ferramentas, confirmação de ações sensíveis, auditoria |
| Barramento de eventos | Amazon EventBridge (um barramento por ambiente) + EventBridge Pipes (outbox) | interno | Publica eventos de domínio |
| Filas | Amazon SQS (uma fila por consumidor + DLQ) | interno | Entrega com retentativa para projeções e reações |
| Armazenamento de arquivos | Amazon S3 privado | interno | Arquivos do usuário quando houver (ex.: imagens) |
| LLM | Amazon Bedrock (+ Guardrails) — proposto, decisão adiada (ADR-0024) | interno | Inferência do assistente, em `us-east-1` |
| Observabilidade | CloudWatch (logs, métricas, alarmes), X-Ray/OpenTelemetry, CloudTrail | interno | Ver `03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles` |

Onde roda cada serviço é analisado em [`03-arquitetura/01-sistema/07-infraestrutura/analise-compute-microsservicos.md`](../07-infraestrutura/analise-compute-microsservicos.md) (ADR-0006: serviços CQRS em Lambda arm64 + API Gateway HTTP API; ADR-0007: `api-agente` em AgentCore Runtime com plano B Lambda streaming). Este documento não repete a análise. Stack interna, módulos e versões de toolchain de cada container: [`09-modulos-e-camadas`](../09-modulos-e-camadas/README.md) (ADR-0031 a ADR-0034). Região: **`us-east-1`** para tudo — workload, dados, identidade, LLM e edge (ADR-0002, aprovado; PQ-067).

```mermaid
flowchart TB
  subgraph clientes[Clientes]
    landing[landing-page<br/>React pré-renderizado]
    webapp[web-app<br/>React SPA /app]
    android[app-android<br/>Kotlin/Compose]
    ios[app-ios<br/>Swift/SwiftUI]
    admin[web-admin-app<br/>React SPA admin.]
  end

  subgraph borda[Edge - por ambiente]
    cf[CloudFront + WAF<br/>my-family-pal.com]
    cfadm[CloudFront + WAF<br/>admin.my-family-pal.com]
  end

  subgraph idp[Identidade]
    cog[Cognito User Pool clientes<br/>auth.my-family-pal.com]
    cogadm[Cognito User Pool backoffice]
  end

  subgraph estaticos[S3 privado via OAC]
    s3l[(landing)]
    s3w[(web-app)]
    s3a[(web-admin)]
  end

  apigw[API Gateway HTTP API<br/>/api - autorizador JWT]

  subgraph cqrs[Serviços CQRS]
    idf[servico-identidade-familia<br/>command + query]
    ali[servico-alimentacao<br/>command + query]
    sau[servico-saude<br/>command + query]
  end

  agente[api-agente<br/>/agent]
  mcpbko[mcp-backoffice<br/>admin./mcp - proposto]
  mcpmem[mcp-membros<br/>/mcp - proposto]
  bedrock[Amazon Bedrock<br/>+ Guardrails]
  eb[[EventBridge<br/>barramento do ambiente]]
  sqs[[SQS por consumidor + DLQ]]
  ddb[(DynamoDB on-demand<br/>tabelas por serviço)]
  obs[CloudWatch / X-Ray / CloudTrail]
  google[(Google)]

  landing & webapp & android & ios --> cf
  admin --> cfadm
  android & ios & webapp -->|Auth Code + PKCE| cog
  admin -->|PKCE + MFA| cogadm
  cog -->|federação| google
  cf -->|/| s3l
  cf -->|/app| s3w
  cf -->|/api| apigw
  cf -->|/agent| agente
  cf -->|/mcp| mcpmem
  mcpmem -->|token derivado| apigw
  cfadm --> s3a
  apigwadm[API Gateway HTTP API<br/>administrativa]
  cfadm -->|/api| apigwadm
  cfadm -->|/mcp| mcpbko
  mcpbko -->|token do operador| apigwadm
  apigwadm --> idf & ali & sau
  apigw --> idf & ali & sau
  agente -->|token do usuário| apigw
  agente --> bedrock
  idf & ali & sau --> ddb
  idf & ali & sau -->|outbox| eb
  eb --> sqs
  sqs -->|projeções e reações| idf & ali & sau
  cqrs -.-> obs
  agente -.-> obs
```

## 3. Visão por ambiente

| Item | `prod` | `dev` |
|---|---|---|
| Conta AWS | `mfp-prod` | `mfp-dev` |
| Domínio | `my-family-pal.com` | `dev.my-family-pal.com` |
| Backoffice | `admin.my-family-pal.com` | `admin.dev.my-family-pal.com` |
| Cognito | User Pools próprios, domínio `auth.my-family-pal.com` | User Pools próprios, domínio `auth.dev.my-family-pal.com` |
| Apps mobile | Build de produção | Build variante `dev` apontando para `dev.` |
| Região | `us-east-1` | `us-east-1` |
| Acesso | Aberto | Só contas Google convidadas (allowlist no Cognito; WAF/allowlist de IP opcional) — PQ-073, ADR-0015 |
| Orçamento (AWS Budgets) | US$ 50/mês | US$ 20/mês (PQ-068) |
| Local | — | Ambiente local completo para desenvolvimento transversal, sem depender de `dev` ([ADR-0035](../02-decisoes-adr/0035-ambiente-local-completo.md)) |

Contas compartilhadas (`mfp-management`, `mfp-security`, `mfp-shared`), rede, região e como adicionar `test.`/`performance-test.` estão em [`03-arquitetura/01-sistema/07-infraestrutura`](../07-infraestrutura/README.md).

## 4. Fluxos principais (resumo)

| Fluxo | Caminho | Detalhe |
|---|---|---|
| Login | App → Cognito (`auth.`) → Google → Cognito emite tokens com claims de família/papel → app | `03-arquitetura/01-sistema/05-seguranca-e-autenticacao` |
| Command | Cliente → CloudFront `/api` → API Gateway (JWT) → Lambda command → DynamoDB (estado + outbox) → EventBridge → SQS → projeções | `03-arquitetura/01-sistema/03-cqrs-e-eventos` |
| Query | Cliente → `/api` → Lambda query → tabela de leitura | `03-arquitetura/01-sistema/03-cqrs-e-eventos` |
| Assistente | Cliente → `/agent` (JWT) → `api-agente` → Bedrock → ferramenta → `/api` com o token do usuário → serviço autoriza | `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`, ADR-0017 |
| Convite | App cria convite → share nativo → convidado abre `/invite/{token}` → app (App/Universal Link) ou web → aceite | `03-arquitetura/01-sistema/06-integracoes`, ADR-0023 |

## Perguntas em aberto

1. ~~Região primária e inferência do LLM~~ — respondidas: `us-east-1` (PQ-067, ADR-0002) e inferência na região primária por enquanto (PQ-053); o provedor de LLM foi adiado (ADR-0024).
2. Notificações push e e-mail transacional entram no MVP? Se sim, adicionam FCM/APNs e Amazon SES ao contexto.
