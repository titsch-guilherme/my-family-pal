---
id: MEM-RESUMO
status: ativo
deriva_de: [09-memoria-multi-sessao/logs, 08-governanca/atas-e-decisoes/2026-12-07-iteracao-06.md]
afeta: []
atualizado: 2026-12-07
---

# Resumo do estado do projeto

Leitura obrigatória no início de cada sessão (ver `09-memoria-multi-sessao/README.md`). Este resumo aponta para as fontes; em caso de conflito, valem os documentos de `00`–`08`.

## Onde estamos

- **Fase:** documentação e desenho, com a **fundação de código criada** (iteração 06), antes da Fase 0 (fundação de nuvem) do roadmap (`00-visao/roadmap`). Em `codigo/` existem o workspace pnpm, `@mfp/contracts` mínimo, `@mfp/service-kit` e o template de microsserviço, os pacotes web, e a fundação de `app-android`, `app-ios`, `web-app` (microfrontends), `web-admin-app` e `landing-page`. Nada foi implantado na AWS; sem serviço de negócio, sem Cognito real.
- **Documentos:** visão, RF (identidade/família e assistente detalhados; alimentação, saúde e backoffice em primeiro rascunho), RNF, arquitetura de sistema e por componente, design system com componentes e protótipo 1 com tokens.
- **Status:** tudo em `rascunho` ou `proposto`. Nenhum ADR aprovado. Código validado: 194 testes JS em 22 pacotes, 24 testes Android + `verifyArchitecture`, testes Swift e `xcodebuild` Dev/Prod (ver log da iteração 06).

## Decisões vigentes do responsável

| Tema | Decisão | Desde |
|---|---|---|
| Produto | Hub centralizador das atividades administrativas da casa; AI Native | it. 01, ampliado na 05 |
| Clientes | Android Kotlin (minSdk 30), iOS Swift (iOS 26), web-app React, backoffice React, landing React | it. 02 e 05 |
| Back-end | Microsserviços CQRS + `api-agente` isolada, que age com as capacidades do usuário | it. 02 e 05 |
| Entrada | Login Google (via Cognito); convite por link no share nativo do OS; menor como perfil gerenciado | it. 04 e 05 |
| Domínio | `my-family-pal.com`: `/` landing, `/app`, `/api`, `/agent`, `admin.`; dev em `dev.my-family-pal.com` | it. 05 |
| Nuvem | AWS multi-conta, serverless, custo ~0 sem uso | it. 05 |
| Repositório | Docs em `00`–`09`; código em `codigo/` | it. 05 |
| Mobile | Multi-modular em dois eixos: módulos técnicos `core` e módulos de domínio `feature`. Android: Kotlin 2.5, Jetpack Compose, Coroutines. iOS: Swift 6.4.3, SwiftUI, Swift Concurrency | it. 06 |
| Frontends web | Node v26.14.0, React 19.3.1, arquitetura hexagonal; `web-app` em microfrontends (webpack + Module Federation) com quebra similar à do mobile | it. 06 |
| Microsserviços | Node v26.14.0 + Fastify 5.12.8, hexagonais, com template de serviço | it. 06 |
| Fundação de código | Criada para cada app frontend (Android, iOS, `web-app`, `web-admin-app`, `landing-page`) | it. 06 |

## Propostas aguardando aprovação

ADRs 0001–0034 (índice em `03-arquitetura/01-sistema/02-decisoes-adr/README.md`). Principais: Lambda + HTTP API (0006), AgentCore com PoC (0007), CDK TypeScript (0008), `sa-east-1` (0002), Cognito por ambiente com pool separado para o backoffice (0015), assistente com o token do usuário (0017), DynamoDB por serviço (0020), Bedrock (0024), paleta sem cor dinâmica (0027), código em `codigo/` (0030). Da iteração 06: apps mobile multi-modulares (0031), frontends web hexagonais com microfrontends no `web-app` (0032), microsserviços Fastify hexagonais com template (0033), monorepo pnpm com Node 26 fixado (0034). Além deles, 20 escolhas técnicas dos agentes aguardam aprovação (ata da iteração 06, seção 2; as que contrariam documentos: nome do design system Android, chave de idempotência, prévia de convite sem `Authorization`). Próximo número livre: **ADR-0035**.

## Pendências abertas

- **Perguntas ao responsável:** `08-governanca/backlog/perguntas-em-aberto.md`: 197 perguntas (PQ-001 a PQ-197; a iteração 06 acrescentou PQ-148 a PQ-197), as 10 mais urgentes no topo (PQ-148, `nodejs26.x` em `sa-east-1`, bloqueia o primeiro deploy); as `encaminhadas` já têm resposta proposta em RNF/ADR e fecham quando ela for aprovada.
- **Contratos:** catálogo CQRS completo só para identidade e família; faltam os de alimentação, saúde e da API do backoffice.
- **Riscos:** `08-governanca/riscos/README.md` (26 riscos; críticos: Diretriz 4.8 da App Store; convite sem app instalado; novos da iteração 06: RISCO-021 a RISCO-026, como `nodejs26.x` no Lambda e microfrontends com dois bundlers).
- **Código (iteração 06):** geradores de contratos e de tokens (DTOs e tokens ainda manuais), fontes DM Sans/Fraunces não empacotadas, Cognito real, ids das lojas e `.well-known`, página pública de exclusão de conta, shell do `web-app` acima de 200 KB gzip, núcleo comum do check de arquitetura web (3 cópias).
- **Pesquisas:** PoC do AgentCore, base de alimentos, validação de hipóteses (`08-governanca/pesquisas`).
- **Design:** visão do menor com conta vinculada; telas de alimentação e saúde com o novo design system; protótipo do backoffice.
- **Diagrama draw.io:** conferir layout no diagrams.net.

## Índice de iterações

| # | Data | Tema | Log | Status |
|---|---|---|---|---|
| 01 | 2026-12-06 | Ideia do produto e protótipo inicial | [log](logs/2026-12-06-01-ideia-e-prototipo-inicial.md) | ativo |
| 02 | 2026-12-06 | Estrutura de pastas, AGENTS.md, visão inicial | [log](logs/2026-12-06-02-estrutura-de-pastas.md) | ativo |
| 03 | 2026-12-07 | Design system: paleta sálvia/rosé | [log](logs/2026-12-07-03-design-system-paleta.md) | ativo |
| 04 | 2026-12-07 | Protótipo de autenticação, convite e aceite | [log](logs/2026-12-07-04-auth-e-convite.md) | ativo |
| 05 | 2026-12-07 | Revisão geral: visão, domínio, AWS, design system, estrutura | [log](logs/2026-12-07-05-revisao-geral-visao-infra-design.md) | ativo |
| 06 | 2026-12-07 | Arquitetura modular dos apps, frontends, microsserviços e fundação de código | [log](logs/2026-12-07-06-arquitetura-apps-e-fundacao.md) | ativo |
