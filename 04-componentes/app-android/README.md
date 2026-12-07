---
id: COMP-app-android
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/app-android, 02-requisitos-nao-funcionais/02-por-componente/app-android, ADR-0031]
afeta: [api-agente, servicos-cqrs]
atualizado: 2026-12-07
---

# app-android

Experiência nativa do My Family Pal no Android (celulares, tablets e foldables), com todas as funcionalidades dos módulos ativos e o chat com o assistente.

## Resumo

| Item | Valor |
|---|---|
| Tipo | App nativo móvel |
| Stack | Kotlin 2.5.0, Jetpack Compose (BOM 2026.12.00, Material 3), Coroutines/Flow, Hilt (KSP), Navigation 3, Ktor Client (OkHttp) + kotlinx.serialization, Room, DataStore; AGP 9.5.3 / Gradle 9.9.3; `minSdk 30` (Android 11); `compileSdk` 37.1; distribuído pela Google Play |
| Dono | A definir |
| Status | rascunho |

## Requisitos de origem

- RF: `01-requisitos-funcionais/` (todos os módulos ativos)
- RNF específicos do componente: compatibilidade (minSdk 30), usabilidade-e-acessibilidade (dark mode, foldables, tablets), seguranca, `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`

## Arquitetura, RNF e código

- RNF: [`02-requisitos-nao-funcionais/02-por-componente/app-android`](../../02-requisitos-nao-funcionais/02-por-componente/app-android/README.md) (e os compartilhados em `02-requisitos-nao-funcionais/01-sistema`)
- Arquitetura: [`03-arquitetura/02-por-componente/app-android`](../../03-arquitetura/02-por-componente/app-android/README.md)
- Código: [`codigo/apps/app-android`](../../codigo/apps/app-android/README.md) (esta pasta só tem documentação)

## Como rodar

Multi-módulo (`:app`, `:core:*`, `:feature:*`; catálogo em [`03-arquitetura/01-sistema/09-modulos-e-camadas`](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md)). A partir de `codigo/apps/app-android`:

```
./gradlew assembleDevDebug            # APK dev
./gradlew testDevDebugUnitTest testDebugUnitTest :core:common:test :core:contracts:test
./gradlew verifyArchitecture          # regras de módulos e camadas
```

Passo a passo (SDK, flavors, deep link, troubleshooting) em [`docs/runbook`](docs/runbook/README.md). Estado da fundação: fluxo completo em `:feature:family` (porta, caso de uso, adaptador HTTP e fake, ViewModel, tela); demais módulos com estrutura de camadas e tela placeholder; autenticação (Cognito/PKCE), Firebase e fontes da marca ainda não implementados.

## URLs por ambiente

| Ambiente | Acesso |
|---|---|
| prod | Google Play (sem URL web). Consome `https://my-family-pal.com/api` e `/agent` |
| dev | Build de distribuição interna/Firebase App Distribution. Consome `https://dev.my-family-pal.com/api` e `/agent` |

Novos ambientes (`test.`, `performance-test.`) seguem o mesmo padrão; ambiente é parâmetro (ver `03-arquitetura/01-sistema/07-infraestrutura`).

## Notas

Invariante: Kotlin nativo (`AGENTS.md`, seção 1). Login Google via Cognito (Authorization Code + PKCE). Links de convite abrem o app por App Links (arquivos em `/.well-known/` servidos pela `landing-page`).

## Documentação local

- [`docs/decisoes`](docs/decisoes/README.md) e [`docs/runbook`](docs/runbook/README.md), conforme o modelo `_template-componente`.
