---
id: ARQ-MODULOS
status: proposto
deriva_de: [98-prompt/2026-12-07-003-apps-arch.md, ADR-0031, ADR-0032, ADR-0033, ADR-0034, ADR-0030, 01-requisitos-funcionais, 03-arquitetura/01-sistema/03-cqrs-e-eventos]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, servicos-cqrs, api-agente, codigo]
atualizado: 2026-12-24
---

# Módulos e camadas

**Casa única** do catálogo de módulos técnicos e de domínio, das camadas hexagonais, das regras de dependência e das versões de toolchain de todas as plataformas. Os documentos de componente (`03-arquitetura/02-por-componente/<c>`) linkam para cá e só repetem a parte que lhes cabe.

Decisões: [ADR-0031](../02-decisoes-adr/0031-apps-mobile-multi-modulares.md) (mobile), [ADR-0032](../02-decisoes-adr/0032-frontends-web-react-hexagonal-e-microfrontends.md) (web e microfrontends), [ADR-0033](../02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md) (serviços), [ADR-0034](../02-decisoes-adr/0034-monorepo-js-pnpm-node-26.md) (monorepo JS/TS). Todos `proposto`.

## 1. Módulos técnicos (`core`)

Compartilhados dentro de cada plataforma; **não conhecem nenhum domínio**.

| Conceito | Android (Gradle) | iOS (target SwiftPM) | Web (pacote pnpm) | Responsabilidade |
|---|---|---|---|---|
| Design system | `:core:designsystem` | `MFPDesignSystem` | `@mfp/ui` (`codigo/pacotes/ui-web`; `@mfp/design-tokens` quando o gerador existir) | Tema, tokens, componentes `Mfp*` (ADR-0025 a 0029). Hoje os tokens são transcritos de `tokens.json` (Android/iOS) ou importados de `tokens.css` (web); o gerador Style Dictionary está pendente ([`plataformas.md`](../../../05-design/design-system/plataformas.md#0-consumo-dos-tokens-no-código-estado-atual)) |
| Networking | `:core:networking` | `MFPNetworking` | `@mfp/web-networking` | Cliente HTTP; cabeçalhos `Authorization`, `Idempotency-Key` (commands), `X-Correlation-Id`, `traceparent`; erros RFC 9457 → erro tipado |
| Navigation | `:core:navigation` | `MFPNavigation` | `@mfp/web-navigation` | Contratos de rota/destino entre módulos, deep links (`/invite/*`), sem conhecer as telas. Na web, também o contrato shell ↔ remote |
| Authentication | `:core:auth` | `MFPAuth` | `@mfp/web-auth` | Sessão, tokens (Keystore / Keychain / memória), PKCE, refresh; expõe a porta de sessão (`SessionProvider`) |
| Contracts | `:core:contracts` | `MFPContracts` | `@mfp/contracts` (`codigo/contratos`) | Tipos de command/query/evento, `ProblemDetails`, paths `/api/<slug>/v<major>/...` |
| Storage | `:core:storage` | `MFPStorage` | — (sem dados sensíveis em storage no MVP web) | Cache local (Room + DataStore / SwiftData), limpeza no logout |
| Telemetry | `:core:telemetry` | `MFPTelemetry` | `@mfp/web-telemetry` | Porta de telemetria; Firebase (mobile) / CloudWatch RUM + Google Analytics 4 (web; GA4 só após consentimento, nunca em sessão de dependente) atrás de adaptadores; sem dados pessoais (ADR-0012, ADR-0014) |
| Localização e unidades (a criar) | `:core:locale` | `MFPLocale` | `@mfp/web-i18n` | Idioma (`en-US`, `pt-BR`), formatação de data/número pelo `locale` e conversão SI ↔ unidade de exibição pelo `unitSystem` do usuário; só usado pela camada de apresentação (`adapters` de entrada/UI). Os textos traduzidos ficam nos recursos de cada módulo (PQ-147; modelo em [`04-dados` §6](../04-dados/README.md#6-unidades-idioma-e-locale)) |
| Config & flags | `:core:config` | `MFPConfig` | `@mfp/web-config` | Config por ambiente em runtime, feature flags (ADR-0013) |
| Common | `:core:common` | `MFPCommon` | (cada pacote usa o próprio) | Result/erros de domínio, dispatchers, relógio e UUID abstraídos |
| Testing | `:core:testing` | `MFPTesting` | (Vitest + utilitários locais) | Fakes das portas `core`, regras de teste de coroutines/concorrência |
| Runtime (composição) | — (`:app`) | — (target do app) | `@mfp/web-runtime` | Só web: cria sessão, clientes HTTP (`api`, `agent`), telemetria e `QueryClient` a partir do `config.json` e monta os providers React na ordem certa (`startWebApp`). Usado pelo shell, pelos remotes standalone e pelo `web-admin-app`; a `landing-page` não usa (sem sessão) |

Back-end: o equivalente técnico é o `@mfp/service-kit` (`codigo/pacotes/service-kit`): factory do app Fastify, contexto de correlação e de autenticação, idempotência, erros RFC 9457 e logger (ADR-0033). Os serviços também usam `@mfp/contracts`. As operações de gestão (`Admin*`, ADR-0061) usam ainda o [`@mfp/admin-kit`](../../../codigo/pacotes/admin-kit/README.md).

## 2. Módulos de domínio (`feature`)

### 2.1 Produto (Android, iOS e `web-app`)

| Id | Nome | Android | iOS | `web-app` (remote MF) |
|---|---|---|---|---|
| `account` | Autenticação e perfil (onboarding, login Google, perfil, conta) | `:feature:account` | `MFPFeatureAccount` | `modules/account` (`@mfp/web-app-account`) |
| `family` | Família, membros, dependentes, convites | `:feature:family` | `MFPFeatureFamily` | `modules/family` (`@mfp/web-app-family`) |
| `home` | Início (painel do dia) | `:feature:home` | `MFPFeatureHome` | `modules/home` (`@mfp/web-app-home`) |
| `foods` | Alimentos e macros por membro | `:feature:foods` | `MFPFeatureFoods` | `modules/foods` (`@mfp/web-app-foods`) |
| `recipes` | Receitas | `:feature:recipes` | `MFPFeatureRecipes` | `modules/recipes` (`@mfp/web-app-recipes`) |
| `menu` | Cardápio semanal | `:feature:menu` | `MFPFeatureMenu` | `modules/menu` (`@mfp/web-app-menu`) |
| `workouts` | Exercícios / treinos | `:feature:workouts` | `MFPFeatureWorkouts` | `modules/workouts` (`@mfp/web-app-workouts`) |
| `goals` | Objetivos e progresso | `:feature:goals` | `MFPFeatureGoals` | `modules/goals` (`@mfp/web-app-goals`) |
| `tasks` | Tarefas: quadro, rotinas, tarefas domésticas, caixa, hábitos, cronômetro, estrelas e recompensas | `:feature:tasks` (a fazer) | `MFPFeatureTasks` (a fazer) | `modules/tasks` (`@mfp/web-app-tasks`) |
| `calendar` | Calendário da família, agendas conectadas e lembretes | `:feature:calendar` (a fazer) | `MFPFeatureCalendar` (a fazer) | `modules/calendar` (`@mfp/web-app-calendar`) (a fazer) |
| `assistant` | Assistente (chat, confirmações) | `:feature:assistant` | `MFPFeatureAssistant` | `modules/assistant` (`@mfp/web-app-assistant`) |
| `onboarding` | Apresentação dos módulos, por cima do Início | `:feature:onboarding` (a fazer) | `MFPFeatureOnboarding` (a fazer) | `modules/onboarding` (`@mfp/web-app-onboarding`), com as regras em `@mfp/web-onboarding` |

Composição: `:app` (Android), target do app (iOS) e shell `@mfp/web-app-shell` (`codigo/apps/web-app/shell`). Só eles conhecem todos os módulos.

Empacotamento por plataforma: Android = um módulo Gradle por linha (`core/<x>`, `feature/<x>`); iOS = um pacote SwiftPM `Packages/Core` com os 10 targets técnicos e **um pacote por domínio** em `Packages/Features/<Nome>` (diretório em PascalCase, target `MFPFeature<Nome>`); `web-app` = um pacote pnpm por remote. Um módulo pode ter mais de uma montagem de rota: `family` atende também `invite` (aceite de convite `/invite/:token`, ADR-0023).

### 2.2 `web-admin-app` (backoffice)

Módulos internos da SPA (sem microfrontends; Vite, ADR-0021), na v1 do backoffice (2026-12-13): `operator-access` (login com passkey e gestão de operadores), `users-families` (visão do usuário e da família e ações de um clique), `catalog` (gestão do catálogo base e lotes), `assistant-usage` (teto e limites do assistente, consumo por família) e `audit` (trilha de auditoria). Todos consomem só a API de gestão (ADR-0061), a mesma que o servidor MCP [`mcp-backoffice`](../../02-por-componente/mcp-backoffice/README.md) usa (ADR-0062). O painel completo de monitoramento do assistente saiu da v1 (`BL-BKO-01`). Mesmas camadas e regras do §3.

### 2.3 `landing-page`

Sem módulos de domínio de produto: `marketing` (páginas comerciais pré-renderizadas, en-US e pt-BR), `consent` (aviso e preferências de cookies sobre `@mfp/web-consent`), `waitlist` (inscrição, confirmação e saída da lista de espera, ADR-0037) e `invite-fallback` (página de convite sem app instalado, ADR-0023).

## 3. Camadas hexagonais e regras de dependência

### 3.1 Clientes (mobile e web)

```
<feature>/
├── domain/        entidades, value objects, regras puras; PORTAS de saída (interfaces): <X>Repository, <X>Gateway
├── application/   casos de uso (um por intenção do usuário: CreateInvite, ListRecipes...), dependem só de domain
├── adapters/
│   ├── outbound/  implementações das portas: http (core networking + contracts), cache (core storage)
│   └── inbound/   UI: ViewModel/estado + telas (Compose / SwiftUI / componentes React + hooks)
└── di/            composição do módulo (módulo Hilt / factory Swift / provider React)
```

As camadas são pacotes/pastas dentro do módulo (cada plataforma usa a sua convenção de nomes). Apresentação em UDF/MVVM: estado imutável (`UiState`) exposto pelo ViewModel (`StateFlow`) ou model `@Observable` (`@MainActor`) ou hook React; eventos do usuário viram chamadas a casos de uso.

### 3.2 Serviços (`command-side` e `query-side`) e `api-agente`

```
src/
├── domain/        agregados, regras RN-*, eventos de domínio
├── application/   handlers de command/query (casos de uso)
├── ports/         interfaces de saída (repositório, outbox, idempotência, relógio, LLM, ferramentas)
├── adapters/      inbound: http (Fastify), sqs; outbound: dynamodb, outbox, clientes externos
└── main/          composition root: container.ts, lambda.ts, server.ts
```

### 3.3 Regras (obrigatórias e verificáveis)

| # | Regra |
|---|---|
| R1 | `domain` não importa framework de UI, HTTP, persistência nem SDK de plataforma (nem Fastify, AWS SDK ou pino nos serviços) |
| R2 | `application` depende só de `domain` (+ `core:common`; nos serviços, + `ports`) |
| R3 | Módulo de domínio depende só de módulos `core`; **nunca de outro módulo de domínio**. Navegação entre domínios passa por `core:navigation` (rotas/destinos declarados como contrato) |
| R4 | Só o módulo de composição (app / shell / `main/`) conhece todos os módulos e as implementações concretas |
| R5 | Módulos `core` não dependem de módulos de domínio |
| R6 | Commands geram `Idempotency-Key` por tentativa de ação do usuário; queries respeitam a consistência eventual ([`03-cqrs-e-eventos`](../03-cqrs-e-eventos/README.md)) |
| R7 (proposta, PQ-147) | `domain`, `application`, contratos e eventos trabalham **só com valores em SI** (unidade canônica no nome do campo); conversão de unidade e formatação por idioma acontecem só na apresentação, via módulo de localização. Nenhum texto de interface fixo no código (sempre recurso traduzível) |

## 4. Como cada plataforma verifica as regras

Todas as verificações rodam no portão G1 (PR) de [`06-qualidade/estrategia-de-testes`](../../../06-qualidade/estrategia-de-testes/README.md); requisito em RNF-MANUT-010 ([`manutenibilidade`](../../../02-requisitos-nao-funcionais/01-sistema/manutenibilidade/README.md)). Ferramentas e comandos reais da fundação (iteração 06):

| Plataforma | Comando | Ferramenta | O que verifica |
|---|---|---|---|
| Android | `./gradlew verifyArchitecture` (em `codigo/apps/app-android`; também roda em `check`) | Task Gradle própria do `build-logic` (plugin `mfp.architecture`); sem Konsist, que na versão estável (0.18) não suporta Kotlin 2.5 | R3–R5 no grafo de projetos Gradle (`:feature` → `:feature`, `:core` → `:feature`, qualquer → `:app`); R1–R2 por varredura de `import` nos pacotes `domain`/`application`; `adapters.inbound` não importa `adapters.outbound` |
| iOS | `scripts/verify.sh` (em `codigo/apps/app-ios`; depois roda `swift build`/`swift test` em todos os pacotes) | Script shell sobre os manifests e os fontes | R3–R5: o `Package.swift` de cada feature só declara `../../Core`, e `Core` não referencia features; R1–R2: `Domain/` e `Application/` sem `SwiftUI`, `UIKit`, `SwiftData`, `MFPNetworking`, `MFPStorage`, `MFPDesignSystem`, `URLSession` |
| `web-app` | `pnpm --filter @mfp/web-app-shell lint` (em `codigo/`) | Teste Vitest `shell/tests/architecture.test.ts` sobre `tooling/check-architecture.ts` | R1–R5 por varredura de imports (módulo não importa outro módulo nem `@mfp/web-app-*`; `domain` sem fetch/DOM/storage; `application` só `domain`; saída não importa UI/`di`; shell não importa remotes estaticamente; pacotes `web-*`/`ui-web` não importam módulos) + `package.json` sem `@mfp/web-app-*` + pastas, `MODULE_IDS` e portas de dev coincidentes |
| `web-admin-app` | `pnpm --filter @mfp/web-admin-app lint` | Teste Vitest `tests/architecture.test.ts` sobre `tooling/check-architecture.ts` | Mesmas regras com o layout `src/modules/<id>/`; `src/app` só importa módulos pelo `index.ts` |
| `landing-page` | `pnpm --filter @mfp/landing-page lint` | Teste Vitest `tests/architecture.test.ts` sobre `scripts/check-architecture.ts` | Regras L1–L8: as mesmas camadas, `marketing` sem rede, sem `@mfp/web-auth`/`@mfp/web-runtime`, **nenhum script de terceiros antes do consentimento**: o GA4 (gtag) só é carregado depois do consentimento de cookies, e nenhum outro script de terceiros (ADR-0012, evolução de 2026-12-07). O GA4 entra só por `@mfp/web-consent`; o index.html continua sem `<script src>` de outra origem e nenhum pacote de analytics é importado |
| Serviços (`_template-servico` e serviços gerados) | `pnpm test` no lado (`command-side`/`query-side`) | Teste Vitest `tests/architecture.test.ts` | `domain`/`application` sem `fastify`, `@aws-sdk/*`, `pino`; AWS SDK só em `adapters/outbound`; implementações concretas só em `main/` |
| `api-agente` | `pnpm test` em `codigo/servicos/api-agente` | Teste Vitest `tests/architecture.test.ts` | As regras dos serviços, mais: adaptadores não importam `main`, entrada não importa saída, e nenhum pacote ou código de serviço CQRS |
| Todos os JS/TS | `pnpm install` (lockfile congelado no CI) | `node_modules` estrito do pnpm | Import de pacote não declarado falha na resolução |

Por que testes Vitest e não ESLint/dependency-cruiser nos projetos JS/TS: o TypeScript 7 nativo (ADR-0034) ainda não expõe a API JS usada pelo typescript-eslint. As três checagens web são cópias com a mesma lógica (dívida: extrair um núcleo comum). Em todas as plataformas, R6 (Idempotency-Key por tentativa de ação) é coberto por teste unitário do cliente HTTP (`:core:networking`, `MFPNetworking`, `@mfp/web-networking`) e, nos serviços, pelos testes de idempotência do `@mfp/service-kit`.

## 5. Mapeamento módulo → RF → serviço → rota

| Módulo | Capacidades de origem (`01-requisitos-funcionais/...`) | Serviço | Rota base | Contratos (exemplos) |
|---|---|---|---|---|
| `account` | [`autenticacao-google`](../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/README.md) (`RF-IDF-AUTH-*`); perfil em [`cadastro-de-membros`](../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/README.md) | `servico-identidade-familia` | `/api/family` | `CMD-RegisterUserAccount`, `QRY-GetMyContext`, `QRY-GetMemberProfile`, `CMD-UpdateMemberProfile`, `CMD-DeleteUserAccount` |
| `family` | [`gestao-de-familia`](../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/README.md) (`RF-IDF-FAMILIA-*`), [`cadastro-de-membros`](../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/README.md) (`RF-IDF-MEMBRO-*`), [`convites`](../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/README.md) (`RF-IDF-CONVITE-*`) | `servico-identidade-familia` | `/api/family` | `CMD-CreateFamily`, `QRY-ListFamilyMembers`, `CMD-AddDependent`, `CMD-CreateInvite`, `CMD-AcceptInvite`, `QRY-GetInvitePreview` ([catálogo](../03-cqrs-e-eventos/catalogo-identidade-familia.md)) |
| `home` | Composição (protótipo `Main` em `05-design`) | vários (lê via portas próprias) | — | Queries dos outros serviços, por portas do próprio módulo |
| `foods` | [`catalogo-de-alimentos`](../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/README.md) (`RF-ALI-ALIMENTO-*`), [`macros-por-membro`](../../../01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/README.md) (`RF-ALI-MACRO-*`) | `servico-alimentacao` | `/api/nutrition` | A publicar no catálogo |
| `recipes` | [`catalogo-de-receitas`](../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/README.md) (`RF-ALI-RECEITA-*`) | `servico-alimentacao` | `/api/nutrition` | A publicar |
| `menu` | [`cardapio-semanal`](../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/README.md) (`RF-ALI-CARDAPIO-*`) | `servico-alimentacao` | `/api/nutrition` | A publicar |
| `workouts` | [`treinos`](../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/README.md) (`RF-SAU-TREINO-*`) | `servico-saude` | `/api/health` | A publicar |
| `goals` | [`objetivos`](../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/README.md) (`RF-SAU-OBJETIVO-*`), [`progresso`](../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/README.md) (`RF-SAU-PROGRESSO-*`) | `servico-saude` | `/api/health` | A publicar |
| `tasks` | [`quadro-de-tarefas`](../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/README.md) (`RF-TAR-QUADRO-*`), [`rotinas`](../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/rotinas/README.md) (`RF-TAR-ROTINA-*`), [`tarefas-domesticas`](../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/tarefas-domesticas/README.md) (`RF-TAR-CHORE-*`), [`caixa-de-tarefas`](../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/caixa-de-tarefas/README.md) (`RF-TAR-MODELO-*`), [`habitos-e-cronometro`](../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/habitos-e-cronometro/README.md) (`RF-TAR-HABITO-*`), [`estrelas-e-recompensas`](../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas/README.md) (`RF-TAR-ESTRELA-*`) | `servico-tarefas-e-calendario` | `/api/planner` | `CMD-CreateChore`, `CMD-CompleteTaskOccurrence`, `QRY-GetTaskBoard` |
| `calendar` | [`calendario-da-familia`](../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia/README.md) (`RF-TAR-CALENDARIO-*`), [`agendas-externas`](../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas/README.md) (`RF-TAR-AGENDA-*`), [`lembretes`](../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/README.md) (`RF-TAR-LEMBRETE-*`) | `servico-tarefas-e-calendario`; `servico-notificacoes` nos lembretes | `/api/planner`, `/api/notifications` | `CMD-CreateEvent`, `QRY-ListCalendarEntries`, `QRY-GetReminderPreferences` |
| `assistant` | [`conversacao`](../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/README.md), [`confirmacoes-e-limites`](../../../01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/README.md), [`catalogo-de-ferramentas`](../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md) (`RF-IA-*`) | `api-agente` | `/agent` | Contrato do agente (`02-por-componente/api-agente`); `QRY-ListMyAssistantActions` em `/api/family` |
| `onboarding` | [`09-onboarding`](../../../01-requisitos-funcionais/09-onboarding/README.md) (`RF-ONB-*`) | nenhum: o conteúdo vai no app e o registro fica no aparelho ([ADR-0091](../02-decisoes-adr/0091-apresentacao-empacotada-e-registro-no-aparelho.md)) | — | — |
| `operator-access` (admin) | [`acesso-de-operadores`](../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/README.md) (`RF-BKO-ACESSO-*`) | Cognito do backoffice (ADR-0060) e API de gestão | `admin.my-family-pal.com/api` | A publicar (API de gestão, ADR-0061) |
| `users-families` (admin) | [`visao-do-usuario-e-da-familia`](../../../01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/README.md) (`RF-BKO-VISAO-*`), [`acoes-de-familia`](../../../01-requisitos-funcionais/05-backoffice/capacidades/acoes-de-familia/README.md) (`RF-BKO-ACAO-*`), [`api-de-gestao`](../../../01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/README.md) (`RF-BKO-API-*`) | `servico-identidade-familia`, `servico-alimentacao`, `servico-saude` (espelho administrativo) | `admin.my-family-pal.com/api` | A publicar (API de gestão, ADR-0061) |
| `catalog` (admin) | [`gestao-de-catalogo-base`](../../../01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base/README.md) (`RF-BKO-CATBASE-*`) | `servico-alimentacao` (rotas administrativas) | `admin.my-family-pal.com/api` | A publicar (lotes, ADR-0061) |
| `assistant-usage` (admin) | [`uso-do-assistente`](../../../01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente/README.md) (`RF-BKO-USOIA-*`) | `api-agente` (rotas administrativas) | `admin.my-family-pal.com/api` | A publicar (ADR-0061 §8) |
| `audit` (admin) | [`trilha-de-auditoria`](../../../01-requisitos-funcionais/05-backoffice/capacidades/trilha-de-auditoria/README.md) (`RF-BKO-AUDIT-*`) | API de gestão | `admin.my-family-pal.com/api` | A publicar |
| (servidor MCP) | [`servidor-mcp`](../../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/README.md) (`RF-BKO-MCP-*`) | `mcp-backoffice` | `admin.my-family-pal.com/mcp` | Ferramentas geradas dos contratos da API de gestão |

Rastreabilidade RF → teste: [`06-qualidade/rastreabilidade`](../../../06-qualidade/rastreabilidade/README.md).

## 6. Receita: criar um novo módulo de domínio

Pré-requisito: capacidade escrita em `01-requisitos-funcionais` (com "uso via assistente") e contratos no catálogo de [`03-cqrs-e-eventos`](../03-cqrs-e-eventos/README.md) e em `codigo/contratos/` (receita "Nova funcionalidade" do `AGENTS.md`).

1. **Escolha o id** (inglês, minúsculas, kebab-case se composto) e acrescente a linha nas tabelas do §2 e do §5 **deste documento** antes de criar código.
2. **Android:** crie `feature/<id>` aplicando o convention plugin `mfp.android.feature` (`build-logic/`), pacote `com.myfamilypal.feature.<id>` com as camadas do §3.1; inclua no `settings.gradle.kts`; declare as rotas públicas (`MfpRoute`) em `:core:navigation` e contribua um `NavEntryInstaller` pelo módulo Hilt do `di`; registre o módulo em `:app`. Verifique com `./gradlew verifyArchitecture`.
3. **iOS:** crie o pacote `Packages/Features/<Nome>` (copie um placeholder) com o target `MFPFeature<Nome>`, cujo `Package.swift` só depende de `../../Core`; pastas `Domain/`, `Application/`, `Adapters/{Outbound,Inbound}/`, `DI/`; destinos em `MFPNavigation`; registre o pacote em `project.yml` e no `AppDependencies` do app target; rode `scripts/generate-project.sh` e `scripts/verify.sh`.
4. **`web-app`:** crie `codigo/apps/web-app/modules/<id>` (`@mfp/web-app-<id>`) copiando um remote placeholder; acrescente `<id>` em `MODULE_IDS`/`MODULE_MOUNTS`/`routes` de `@mfp/web-navigation`, em `REMOTE_DEV_PORTS` de `apps/web-app/tooling/web-app.mjs`, nos rótulos do shell e no `config.json` (local e de cada ambiente, via IaC); crie o job de CI por caminho ([`07-devops`](../../../07-devops/README.md)). A checagem de arquitetura (`pnpm --filter @mfp/web-app-shell lint`) falha se as listas divergirem.
5. **`web-admin-app`** (se for capacidade de backoffice): crie `src/modules/<id>/` com as mesmas camadas e registre o `FeatureModule` em `src/app/admin-modules.ts` (montagem explícita); contratos com o prefixo `Admin` ([`03-cqrs-e-eventos`, seção 2.2](../03-cqrs-e-eventos/README.md#22-rotas-administrativas-backoffice)).
6. **Back-end:** se o domínio cabe num serviço existente, acrescente handlers ao `command-side`/`query-side` dele; se for serviço novo, rode `node scripts/new-service.ts <servico-nome> <slug>` em `codigo/servicos/servicos-cqrs` (copia o `_template-servico`, ADR-0033) e siga a receita "Novo microsserviço" do `AGENTS.md`.
7. **Testes:** unidade de `domain`/`application`, adaptador HTTP contra o contrato, teste de arquitetura verde (§4), teste de contrato do remote (`assertFeatureModule`, web).
8. **Assistente:** ferramentas no catálogo de `01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas`.
9. **Documentação:** arquitetura do componente (`03-arquitetura/02-por-componente/<c>`) se mudar algo além da tabela; rastreabilidade em `06-qualidade`.

Nenhum passo altera outro módulo de domínio: se precisar, é sinal de que falta um contrato em `core` (navegação, sessão) ou um contrato CQRS.

## 7. Versões de toolchain por plataforma

Versões exatas em uso na fundação (2026-12-07; política de atualização em RNF-MANUT-012). **Casa única desses números:** os demais documentos linkam para cá. Nenhum componente usa versão diferente sem registrar aqui e no ADR correspondente; a fonte executável é o arquivo da coluna "Onde fica fixada".

### 7.1 Android (`codigo/apps/app-android`)

| Item | Versão | Onde fica fixada |
|---|---|---|
| Kotlin | 2.5.0 | `gradle/libs.versions.toml` |
| Android Gradle Plugin | 9.5.3 | idem |
| Gradle | 9.9.3 | wrapper (`gradle/wrapper/gradle-wrapper.properties`) |
| KSP (KSP2, versionamento próprio) | 2.3.15 | version catalog |
| JDK | toolchain 17+ (bytecode Java 17; local: JDK 18) | `build-logic/` (convention plugins) |
| SDK | `minSdk 30`; `compileSdk` 37.1 (API 37, minor 1 — exigido pelos AARs atuais do AndroidX); `targetSdk` 37 | `build-logic/convention/.../ProjectExtensions.kt` |
| Compose BOM | 2026.12.00 (Material 3 1.5.0 + `material3-adaptive`) | version catalog |
| Navigation 3 | `androidx.navigation3` 1.2.2 | idem |
| Hilt | 2.61 (com KSP; **contorno:** força `kotlin-metadata-jvm` 2.5.0, ver ADR-0031 item 7); `hilt-navigation-compose` 1.4.0 | idem + `mfp.android.hilt` |
| Lifecycle / Activity Compose / Core KTX / Splashscreen | 2.11.1 / 1.13.0 / 1.19.1 / 1.2.0 | idem |
| WorkManager (`work-runtime-ktx`) | 2.12.0 (worker em primeiro plano tipo `health` da sessão de treino, ADR-0039; só em `:feature:workouts`) | idem |
| AboutLibraries (plugin `com.mikepenz.aboutlibraries.plugin.android` e `aboutlibraries-core`) | 15.3.0 (lista de licenças do "Sobre o app" gerada no build, offline e em modo estrito, ADR-0068; só a leitura do JSON em `:feature:family`, sem a interface pronta) | idem |
| Ktor Client (engine OkHttp) | 3.6.2 | idem |
| kotlinx.serialization / kotlinx.coroutines | 1.13.0 / 1.11.0 | idem |
| Room / DataStore | 2.8.5 / 1.3.0 | idem |
| JUnit / Turbine | 4.13.2 / 1.2.1 | idem |
| Firebase BoM / plugin google-services / plugin Crashlytics | 35.3.0 / 4.6.0 / 3.0.8 (só nas variantes dev e prod, ADR-0057) | `gradle/libs.versions.toml` |

### 7.2 iOS (`codigo/apps/app-ios`)

| Item | Versão | Onde fica fixada |
|---|---|---|
| Swift (toolchain do projeto) | 6.4.3 | `.swift-version` |
| `swift-tools-version` dos manifests | 6.2 (mínimo; local: Xcode 26.0.1 / Swift 6.2) | `Package.swift` |
| Language mode | Swift 6, concorrência estrita | `Package.swift` |
| Deployment target | iOS/iPadOS 26 (`.macOS(.v26)` só para `swift build/test` local) | `Package.swift` / `project.yml` |
| XcodeGen | 2.49+ (binário oficial de releases; `.xcodeproj` não versionado) | `scripts/generate-project.sh` |
| Firebase iOS SDK (FirebaseCrashlytics) | 13.3.0 (só o target `MyFamilyPal`, ADR-0057) | `project.yml` (`exactVersion`) |
| Testes | Swift Testing (do toolchain) | — |

### 7.3 JS/TS — web, serviços, contratos e pacotes (`codigo/`, workspace pnpm)

| Item | Versão | Onde fica fixada |
|---|---|---|
| Node | 26.14.0 | `codigo/.nvmrc`, `codigo/.node-version`, `engines` (`engine-strict`) |
| pnpm | 12.26.0 | `packageManager` de `codigo/package.json` |
| TypeScript | 7.0.2 | `package.json` de cada pacote + `codigo/pnpm-lock.yaml` |
| React / react-dom | 19.3.1 | idem |
| React Router | 8.5.3 | idem |
| TanStack Query | 5.108.6 | idem |
| Vitest | 5.1.2 | idem |
| Testing Library (`react` / `dom` / `user-event`) / jsdom | 16.3.3 / 10.4.2 / 14.6.14 / 31.0.1 | idem |
| `@types/node` / `@types/react` / `@types/react-dom` | 26.6.11 / 19.3.3 / 19.3.0 | idem |
| zod | 4.6.7 (reservada; nenhum pacote usa ainda) | — |
| webpack / webpack-cli / webpack-dev-server (`web-app`) | 5.113.0 / 7.3.2 / 6.2.0 | idem (`webpack-cli` e `webpack-dev-server` em `minimumReleaseAgeExclude`) |
| `@module-federation/enhanced` (`web-app`) | 2.9.7 | idem |
| `swc-loader` / `@swc/core` (`web-app`) | 0.2.7 / 1.16.30 | idem |
| `css-loader` / `style-loader` / `html-webpack-plugin` (`web-app`) | 7.1.5 / 4.0.0 / 5.6.8 | idem |
| Vite / `@vitejs/plugin-react` (`web-admin-app`, `landing-page`) | 8.4.1 / 6.3.1 | idem |

### 7.4 Serviços CQRS, `api-agente` e `mcp-backoffice`

| Item | Versão | Onde fica fixada |
|---|---|---|
| Node | 26.14.0 no CI; produção `nodejs26.x` (patch gerenciado pela AWS) ou imagem de container com 26.14.0 (ADR-0033 §8) | `codigo/.nvmrc`, IaC |
| Fastify | 5.12.8 | `package.json` + lockfile |
| `@fastify/aws-lambda` | 6.4.2 | idem |
| AWS SDK v3 (`client-dynamodb`, `lib-dynamodb`; `client-bedrock-runtime`, `client-s3`, `client-sts` e `s3-request-presigner` só no `api-agente`) | 3.1185.0 | idem |
| `@anthropic-ai/sdk` (só `api-agente`: modelo pela API da Anthropic, ADR-0095) | 1.25.0 | idem |
| esbuild (bundle por função) | 0.28.2 | idem |
| `aws-jwt-verify` (`api-agente` e `mcp-backoffice`: validação do token do Cognito) | 5.2.1 | idem |
| `@modelcontextprotocol/server` (`mcp-backoffice`; `client`, na mesma versão, só nos testes) | 2.6.0 | idem |
| `ajv` / `ajv-formats` (só `api-agente`: argumentos das ferramentas contra os contratos) | 8.20.0 / 3.0.1 | idem |
| `@types/aws-lambda` | 8.10.164 | idem |
| Powertools for TypeScript (Metrics, Tracer) | 2.37.0 (planejado; ainda não é dependência) | — |
| TypeScript / Vitest | 7.0.2 / 5.1.2 | idem |

## 8. Onde fica o código

| Plataforma | Caminho | Documento do componente |
|---|---|---|
| Android | `codigo/apps/app-android` | [`02-por-componente/app-android`](../../02-por-componente/app-android/README.md) |
| iOS | `codigo/apps/app-ios` | [`02-por-componente/app-ios`](../../02-por-componente/app-ios/README.md) |
| `web-app` | `codigo/apps/web-app/shell`, `codigo/apps/web-app/modules/<id>` | [`02-por-componente/web-app`](../../02-por-componente/web-app/README.md) |
| `web-admin-app` | `codigo/apps/web-admin-app` | [`02-por-componente/web-admin-app`](../../02-por-componente/web-admin-app/README.md) |
| `landing-page` | `codigo/apps/landing-page` | [`02-por-componente/landing-page`](../../02-por-componente/landing-page/README.md) |
| Pacotes web | `codigo/pacotes/web-{networking,auth,navigation,telemetry,config,runtime}`, `codigo/pacotes/ui-web` (`@mfp/ui`); `codigo/pacotes/design-tokens` reservado para o gerador | [`codigo/pacotes`](../../../codigo/pacotes/README.md), ADR-0032, ADR-0025, ADR-0026 |
| Config de build do `web-app` | `codigo/apps/web-app/tooling` (não é pacote: config única de webpack/MF e checagem de arquitetura) | [`02-por-componente/web-app`](../../02-por-componente/web-app/README.md) |
| Serviços | `codigo/servicos/servicos-cqrs/<servico>/{command-side,query-side}`, `codigo/pacotes/service-kit` | [`02-por-componente/servicos-cqrs`](../../02-por-componente/servicos-cqrs/README.md) |
| `api-agente` | `codigo/servicos/api-agente` | [`02-por-componente/api-agente`](../../02-por-componente/api-agente/README.md) |
| `mcp-backoffice` | `codigo/servicos/mcp-backoffice` | [`02-por-componente/mcp-backoffice`](../../02-por-componente/mcp-backoffice/README.md) |
| Contratos | `codigo/contratos` (`@mfp/contracts`) | [`03-cqrs-e-eventos`](../03-cqrs-e-eventos/README.md) |

## Perguntas em aberto

1. Granularidade dos remotes do `web-app`: 1 por domínio (proposto, espelha o mobile) ou agrupados por serviço? (ADR-0032)
2. Versionamento do contrato shell ↔ remote: "atual + anterior" ou caminhos versionados por remote? (ADR-0032)
3. `home` lê dados de vários serviços: portas próprias com queries de cada serviço (proposto) ou uma query de composição no back-end (ex.: `QRY-GetTodayDashboard`)?
4. `assistant-monitoring` do backoffice: qual API (rota administrativa do `api-agente` ou serviço próprio de auditoria)?
5. Swift tools-version 6.2 × toolchain 6.4.3 no CI (ADR-0031).
6. Os módulos de localização e unidades (`:core:locale`, `MFPLocale`, `@mfp/web-i18n`) são novos (PQ-147): biblioteca de i18n na web (ex.: `Intl` nativo + mensagens próprias × biblioteca como FormatJS/i18next) a decidir na implementação, com versão registrada em §7.
