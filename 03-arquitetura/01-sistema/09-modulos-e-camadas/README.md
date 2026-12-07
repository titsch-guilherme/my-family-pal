---
id: ARQ-MODULOS
status: proposto
deriva_de: [ADR-0031, ADR-0032, ADR-0033, ADR-0034, ADR-0030, 01-requisitos-funcionais, 03-arquitetura/01-sistema/03-cqrs-e-eventos]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, servicos-cqrs, api-agente, codigo]
atualizado: 2026-12-07
---

# Módulos e camadas

**Casa única** do catálogo de módulos técnicos e de domínio, das camadas hexagonais, das regras de dependência e das versões de toolchain de todas as plataformas. Os documentos de componente (`03-arquitetura/02-por-componente/<c>`) linkam para cá e só repetem a parte que lhes cabe.

Decisões: [ADR-0031](../02-decisoes-adr/0031-apps-mobile-multi-modulares.md) (mobile), [ADR-0032](../02-decisoes-adr/0032-frontends-web-react-hexagonal-e-microfrontends.md) (web e microfrontends), [ADR-0033](../02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md) (serviços), [ADR-0034](../02-decisoes-adr/0034-monorepo-js-pnpm-node-26.md) (monorepo JS/TS). Todos `proposto`.

## 1. Módulos técnicos (`core`)

Compartilhados dentro de cada plataforma; **não conhecem nenhum domínio**.

| Conceito | Android (Gradle) | iOS (target SwiftPM) | Web (pacote pnpm) | Responsabilidade |
|---|---|---|---|---|
| Design system | `:core:designsystem` | `MFPDesignSystem` | `@mfp/ui` (+ `@mfp/design-tokens`) | Tema, tokens gerados, componentes `Mfp*` (ADR-0025 a 0029) |
| Networking | `:core:networking` | `MFPNetworking` | `@mfp/web-networking` | Cliente HTTP; cabeçalhos `Authorization`, `Idempotency-Key` (commands), `X-Correlation-Id`, `traceparent`; erros RFC 9457 → erro tipado |
| Navigation | `:core:navigation` | `MFPNavigation` | `@mfp/web-navigation` | Contratos de rota/destino entre módulos, deep links (`/invite/*`), sem conhecer as telas. Na web, também o contrato shell ↔ remote |
| Authentication | `:core:auth` | `MFPAuth` | `@mfp/web-auth` | Sessão, tokens (Keystore / Keychain / memória), PKCE, refresh; expõe a porta de sessão (`SessionProvider`) |
| Contracts | `:core:contracts` | `MFPContracts` | `@mfp/contracts` (`codigo/contratos`) | Tipos de command/query/evento, `ProblemDetails`, paths `/api/<slug>/v<major>/...` |
| Storage | `:core:storage` | `MFPStorage` | — (sem dados sensíveis em storage no MVP web) | Cache local (Room + DataStore / SwiftData), limpeza no logout |
| Telemetry | `:core:telemetry` | `MFPTelemetry` | `@mfp/web-telemetry` | Porta de telemetria; Firebase (mobile) / RUM (web) atrás de adaptador; sem dados pessoais (ADR-0014) |
| Config & flags | `:core:config` | `MFPConfig` | `@mfp/web-config` | Config por ambiente em runtime, feature flags (ADR-0013) |
| Common | `:core:common` | `MFPCommon` | (cada pacote usa o próprio) | Result/erros de domínio, dispatchers, relógio e UUID abstraídos |
| Testing | `:core:testing` | `MFPTesting` | (Vitest + utilitários locais) | Fakes das portas `core`, regras de teste de coroutines/concorrência |

Back-end: o equivalente técnico é o `@mfp/service-kit` (`codigo/pacotes/service-kit`): factory do app Fastify, contexto de correlação e de autenticação, idempotência, erros RFC 9457 e logger (ADR-0033). Os serviços também usam `@mfp/contracts`.

## 2. Módulos de domínio (`feature`)

### 2.1 Produto (Android, iOS e `web-app`)

| Id | Nome | Android | iOS | `web-app` (remote MF) |
|---|---|---|---|---|
| `account` | Autenticação e perfil (onboarding, login Google, perfil, conta) | `:feature:account` | `MFPFeatureAccount` | `modules/account` (`@mfp/web-app-account`) |
| `family` | Família, membros, menores, convites | `:feature:family` | `MFPFeatureFamily` | `modules/family` (`@mfp/web-app-family`) |
| `home` | Início (painel do dia) | `:feature:home` | `MFPFeatureHome` | `modules/home` (`@mfp/web-app-home`) |
| `foods` | Alimentos e macros por membro | `:feature:foods` | `MFPFeatureFoods` | `modules/foods` (`@mfp/web-app-foods`) |
| `recipes` | Receitas | `:feature:recipes` | `MFPFeatureRecipes` | `modules/recipes` (`@mfp/web-app-recipes`) |
| `menu` | Cardápio semanal | `:feature:menu` | `MFPFeatureMenu` | `modules/menu` (`@mfp/web-app-menu`) |
| `workouts` | Exercícios / treinos | `:feature:workouts` | `MFPFeatureWorkouts` | `modules/workouts` (`@mfp/web-app-workouts`) |
| `goals` | Objetivos e progresso | `:feature:goals` | `MFPFeatureGoals` | `modules/goals` (`@mfp/web-app-goals`) |
| `assistant` | Assistente (chat, confirmações) | `:feature:assistant` | `MFPFeatureAssistant` | `modules/assistant` (`@mfp/web-app-assistant`) |

Composição: `:app` (Android), target do app (iOS) e shell `@mfp/web-app-shell` (`codigo/apps/web-app/shell`). Só eles conhecem todos os módulos.

### 2.2 `web-admin-app` (backoffice)

Módulos internos da SPA (sem microfrontends; Vite, ADR-0021): `users-families` (gestão de usuários e famílias), `catalog` (gestão do catálogo base), `assistant-monitoring` (monitoramento do assistente). Mesmas camadas e regras do §3.

### 2.3 `landing-page`

Sem módulos de domínio de produto: `marketing` (páginas comerciais pré-renderizadas) e `invite-fallback` (página de convite sem app instalado, ADR-0023).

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

## 4. Como cada plataforma verifica as regras

Todas as verificações rodam no portão G1 (PR) de [`06-qualidade/estrategia-de-testes`](../../../06-qualidade/estrategia-de-testes/README.md); requisito em RNF-MANUT-010 ([`manutenibilidade`](../../../02-requisitos-nao-funcionais/01-sistema/manutenibilidade/README.md)). A ferramenta concreta de cada plataforma é registrada no documento do componente.

| Regra | Android | iOS | Web (`web-app`, `web-admin-app`, `landing-page`) | Serviços e `api-agente` |
|---|---|---|---|---|
| R3, R4, R5 (entre módulos) | Convention plugins em `build-logic/` restringem dependências; teste de arquitetura falha com `:feature:*` → `:feature:*` ou `:core:*` → `:feature:*` | Grafo de targets do `Package.swift` verificado no CI (`swift package describe --type json`) | `node_modules` estrito do pnpm + verificação dos `package.json`: `@mfp/web-app-<id>` não declara outro `@mfp/web-app-*`; pacotes `@mfp/web-*` não declaram módulos de domínio | Serviços não declaram pacotes de outros serviços; `api-agente` não declara nenhum serviço |
| R1, R2 (dentro do módulo) | Teste de arquitetura (Konsist ou equivalente) sobre os pacotes `domain`/`application` | Verificação dos `import` por pasta (`domain`/`application` sem `SwiftUI`, `SwiftData`, rede) | Regra de lint de imports restritos por pasta (`domain`/`application` sem `react`, `@mfp/web-networking`, `fetch`) | Regra de lint de imports restritos (`domain`/`application` sem `fastify`, `@aws-sdk/*`, `pino`) |
| R6 | Teste unitário do adaptador HTTP de command | Idem | Idem | Teste do plugin de idempotência no `@mfp/service-kit` |

## 5. Mapeamento módulo → RF → serviço → rota

| Módulo | Capacidades de origem (`01-requisitos-funcionais/...`) | Serviço | Rota base | Contratos (exemplos) |
|---|---|---|---|---|
| `account` | [`autenticacao-google`](../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/README.md) (`RF-IDF-AUTH-*`); perfil em [`cadastro-de-membros`](../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/README.md) | `servico-identidade-familia` | `/api/family` | `CMD-RegisterUserAccount`, `QRY-GetMyContext`, `QRY-GetMemberProfile`, `CMD-UpdateMemberProfile`, `CMD-DeleteUserAccount` |
| `family` | [`gestao-de-familia`](../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/README.md) (`RF-IDF-FAMILIA-*`), [`cadastro-de-membros`](../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/README.md) (`RF-IDF-MEMBRO-*`), [`convites`](../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/README.md) (`RF-IDF-CONVITE-*`) | `servico-identidade-familia` | `/api/family` | `CMD-CreateFamily`, `QRY-ListFamilyMembers`, `CMD-AddManagedMinor`, `CMD-CreateInvite`, `CMD-AcceptInvite`, `QRY-GetInvitePreview` ([catálogo](../03-cqrs-e-eventos/catalogo-identidade-familia.md)) |
| `home` | Composição (protótipo `Main` em `05-design`) | vários (lê via portas próprias) | — | Queries dos outros serviços, por portas do próprio módulo |
| `foods` | [`catalogo-de-alimentos`](../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/README.md) (`RF-ALI-ALIMENTO-*`), [`macros-por-membro`](../../../01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/README.md) (`RF-ALI-MACRO-*`) | `servico-alimentacao` | `/api/nutrition` | A publicar no catálogo |
| `recipes` | [`catalogo-de-receitas`](../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/README.md) (`RF-ALI-RECEITA-*`) | `servico-alimentacao` | `/api/nutrition` | A publicar |
| `menu` | [`cardapio-semanal`](../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/README.md) (`RF-ALI-CARDAPIO-*`) | `servico-alimentacao` | `/api/nutrition` | A publicar |
| `workouts` | [`treinos`](../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/README.md) (`RF-SAU-TREINO-*`) | `servico-saude` | `/api/health` | A publicar |
| `goals` | [`objetivos`](../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/README.md) (`RF-SAU-OBJETIVO-*`), [`progresso`](../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/README.md) (`RF-SAU-PROGRESSO-*`) | `servico-saude` | `/api/health` | A publicar |
| `assistant` | [`conversacao`](../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/README.md), [`confirmacoes-e-limites`](../../../01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/README.md), [`catalogo-de-ferramentas`](../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md) (`RF-IA-*`) | `api-agente` | `/agent` | Contrato do agente (`02-por-componente/api-agente`); `QRY-ListMyAssistantActions` em `/api/family` |
| `users-families` (admin) | [`gestao-de-usuarios-e-familias`](../../../01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-usuarios-e-familias/README.md) (`RF-BKO-USUARIO-*`) | `servico-identidade-familia` (rotas administrativas) | `admin.my-family-pal.com/api/family` | A publicar (API do backoffice) |
| `catalog` (admin) | [`gestao-de-catalogo-base`](../../../01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base/README.md) (`RF-BKO-CATBASE-*`) | `servico-alimentacao` (rotas administrativas) | `admin.my-family-pal.com/api/nutrition` | A publicar |
| `assistant-monitoring` (admin) | [`monitoramento-do-assistente`](../../../01-requisitos-funcionais/05-backoffice/capacidades/monitoramento-do-assistente/README.md) (`RF-BKO-ASSIST-*`) | `api-agente` (auditoria) | a definir | A publicar |

Rastreabilidade RF → teste: [`06-qualidade/rastreabilidade`](../../../06-qualidade/rastreabilidade/README.md).

## 6. Receita: criar um novo módulo de domínio

Pré-requisito: capacidade escrita em `01-requisitos-funcionais` (com "uso via assistente") e contratos no catálogo de [`03-cqrs-e-eventos`](../03-cqrs-e-eventos/README.md) e em `codigo/contratos/` (receita "Nova funcionalidade" do `AGENTS.md`).

1. **Escolha o id** (inglês, minúsculas, kebab-case se composto) e acrescente a linha nas tabelas do §2 e do §5 **deste documento** antes de criar código.
2. **Android:** crie `:feature:<id>` aplicando o convention plugin de feature (`build-logic/`), pacote `com.myfamilypal.feature.<id>` com as camadas do §3.1; inclua no `settings.gradle.kts`; declare os destinos públicos em `:core:navigation`; registre o módulo em `:app`.
3. **iOS:** crie o target `MFPFeature<Id>` no pacote SwiftPM de features, dependendo só de targets `MFP*` de `core`; pastas das camadas do §3.1; destinos em `MFPNavigation`; registre no target do app.
4. **`web-app`:** crie `codigo/apps/web-app/modules/<id>` (`@mfp/web-app-<id>`) a partir de um remote existente; exponha o módulo de entrada no contrato de `@mfp/web-navigation`; acrescente o remote ao `config.json` de cada ambiente (IaC) e o job de CI por caminho ([`07-devops`](../../../07-devops/README.md)).
5. **`web-admin-app`** (se for capacidade de backoffice): crie o módulo interno com as mesmas camadas.
6. **Back-end:** se o domínio cabe num serviço existente, acrescente handlers ao `command-side`/`query-side` dele; se for serviço novo, copie `codigo/servicos/servicos-cqrs/_template-servico` (ADR-0033) e siga a receita "Novo microsserviço" do `AGENTS.md`.
7. **Testes:** unidade de `domain`/`application`, adaptador HTTP contra o contrato, teste de arquitetura verde (§4), teste de contrato do remote (web).
8. **Assistente:** ferramentas no catálogo de `01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas`.
9. **Documentação:** arquitetura do componente (`03-arquitetura/02-por-componente/<c>`) se mudar algo além da tabela; rastreabilidade em `06-qualidade`.

Nenhum passo altera outro módulo de domínio: se precisar, é sinal de que falta um contrato em `core` (navegação, sessão) ou um contrato CQRS.

## 7. Versões de toolchain por plataforma

Versões exatas (política de atualização em RNF-MANUT-012). Nenhum componente usa versão diferente sem registrar aqui e no ADR correspondente.

| Plataforma | Item | Versão | Onde fica fixada |
|---|---|---|---|
| Android | Kotlin | 2.5.0 | `gradle/libs.versions.toml` |
| | Android Gradle Plugin | 9.5.3 | `gradle/libs.versions.toml` |
| | Gradle | 9.9.3 | wrapper (`gradle-wrapper.properties`) |
| | JDK (toolchain) | 17+ (local: 18) | `build-logic/` (toolchain Gradle) |
| | Compose BOM | 2026.12.00 (Material 3 + `material3-adaptive`) | version catalog |
| | Navigation 3 | `androidx.navigation3` 1.2.2 | version catalog |
| | Hilt (KSP), Ktor Client (OkHttp), `kotlinx.serialization`, Room, DataStore, Coroutines, Turbine | versões do version catalog | version catalog |
| | SDK | `minSdk 30`; `compileSdk`/`targetSdk` mais recentes | convention plugins |
| iOS | Swift (toolchain do projeto) | 6.4.3 | `.swift-version` |
| | `swift-tools-version` dos manifests | 6.2 (mínimo; local: Xcode 26.0.1 / Swift 6.2) | `Package.swift` |
| | Language mode | Swift 6, concorrência estrita | `Package.swift` |
| | Deployment target | iOS/iPadOS 26 | `Package.swift` / projeto |
| Web | Node | 26.14.0 | `codigo/.nvmrc`, `engines` |
| | pnpm | 12.26.0 | `packageManager` |
| | TypeScript | 7.0.2 | `package.json` de cada pacote |
| | React / react-dom | 19.3.1 | idem |
| | React Router | 8.5.3 | idem |
| | TanStack Query | 5.108.6 | idem |
| | Vitest | 5.1.2 | idem |
| | zod | 4.6.7 | idem |
| | webpack / webpack-cli / webpack-dev-server (`web-app`) | 5.113.0 / 7.3.2 / 6.2.0 | idem |
| | `@module-federation/enhanced` (`web-app`) | 2.9.7 | idem |
| | `swc-loader` / `@swc/core` (`web-app`) | 0.2.7 / 1.16.30 | idem |
| | Vite (`web-admin-app`, `landing-page`) | 8.4.1 | idem |
| Serviços | Node | 26.14.0 (Lambda: `nodejs26.x` ou imagem de container) | `.nvmrc`, IaC |
| | Fastify | 5.12.8 | `package.json` |
| | `@fastify/aws-lambda` | 6.4.2 | idem |
| | Powertools for TypeScript (Metrics, Tracer) | 2.37.0 | idem |
| | TypeScript / Vitest | 7.0.2 / 5.1.2 | idem |

## 8. Onde fica o código

| Plataforma | Caminho | Documento do componente |
|---|---|---|
| Android | `codigo/apps/app-android` | [`02-por-componente/app-android`](../../02-por-componente/app-android/README.md) |
| iOS | `codigo/apps/app-ios` | [`02-por-componente/app-ios`](../../02-por-componente/app-ios/README.md) |
| `web-app` | `codigo/apps/web-app/shell`, `codigo/apps/web-app/modules/<id>` | [`02-por-componente/web-app`](../../02-por-componente/web-app/README.md) |
| `web-admin-app` | `codigo/apps/web-admin-app` | [`02-por-componente/web-admin-app`](../../02-por-componente/web-admin-app/README.md) |
| `landing-page` | `codigo/apps/landing-page` | [`02-por-componente/landing-page`](../../02-por-componente/landing-page/README.md) |
| Pacotes web | `codigo/pacotes/web-<x>`, `codigo/pacotes/ui-web`, `codigo/pacotes/design-tokens` | ADR-0032, ADR-0025, ADR-0026 |
| Serviços | `codigo/servicos/servicos-cqrs/<servico>/{command-side,query-side}`, `codigo/pacotes/service-kit` | [`02-por-componente/servicos-cqrs`](../../02-por-componente/servicos-cqrs/README.md) |
| `api-agente` | `codigo/servicos/api-agente` | [`02-por-componente/api-agente`](../../02-por-componente/api-agente/README.md) |
| Contratos | `codigo/contratos` (`@mfp/contracts`) | [`03-cqrs-e-eventos`](../03-cqrs-e-eventos/README.md) |

## Perguntas em aberto

1. Granularidade dos remotes do `web-app`: 1 por domínio (proposto, espelha o mobile) ou agrupados por serviço? (ADR-0032)
2. Versionamento do contrato shell ↔ remote: "atual + anterior" ou caminhos versionados por remote? (ADR-0032)
3. `home` lê dados de vários serviços: portas próprias com queries de cada serviço (proposto) ou uma query de composição no back-end (ex.: `QRY-GetTodayDashboard`)?
4. `assistant-monitoring` do backoffice: qual API (rota administrativa do `api-agente` ou serviço próprio de auditoria)?
5. Swift tools-version 6.2 × toolchain 6.4.3 no CI (ADR-0031).
