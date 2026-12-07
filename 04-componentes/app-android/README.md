---
id: COMP-app-android
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/app-android, 02-requisitos-nao-funcionais/02-por-componente/app-android, 03-arquitetura/01-sistema/09-modulos-e-camadas, ADR-0022, ADR-0031]
afeta: [api-agente, servicos-cqrs]
atualizado: 2026-12-07
---

# app-android

Experiência nativa do My Family Pal no Android (celulares, tablets e foldables), com todas as funcionalidades dos módulos ativos e o chat com o assistente.

## Resumo

| Item | Valor |
|---|---|
| Tipo | App nativo móvel |
| Stack | Kotlin 2.5, Jetpack Compose (Material 3), Coroutines/Flow, Hilt (KSP), Navigation 3, Ktor Client (OkHttp) + kotlinx.serialization, Room, DataStore; Gradle com convention plugins; `minSdk 30` (Android 11); distribuído pela Google Play. Versões exatas: [`09-modulos-e-camadas` §7](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#7-versões-de-toolchain-por-plataforma) |
| Módulos | `:app`, `:core:*` (10 técnicos) e `:feature:*` (9 de domínio), camadas hexagonais: [`09-modulos-e-camadas`](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md), ADR-0031 |
| Dono | A definir |
| Status | rascunho — fundação de código criada (iteração 06): fluxo completo em `:feature:family` (porta, caso de uso, adaptador HTTP e fake, ViewModel, tela); demais módulos com estrutura de camadas e tela placeholder; autenticação (Cognito/PKCE), Firebase e fontes da marca ainda não implementados |

## Requisitos de origem

- RF: `01-requisitos-funcionais/` (todos os módulos ativos); mapa módulo → RF em [`09-modulos-e-camadas`](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#5-mapeamento-módulo--rf--serviço--rota)
- RNF específicos do componente: compatibilidade (minSdk 30), usabilidade-e-acessibilidade (dark mode, foldables, tablets), segurança, manutenibilidade (RNF-ANDROID-MANUT-001/002), `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`

## Arquitetura, RNF e código

- RNF: [`02-requisitos-nao-funcionais/02-por-componente/app-android`](../../02-requisitos-nao-funcionais/02-por-componente/app-android/README.md) (e os compartilhados em `02-requisitos-nao-funcionais/01-sistema`)
- Arquitetura: [`03-arquitetura/02-por-componente/app-android`](../../03-arquitetura/02-por-componente/app-android/README.md)
- Código: [`codigo/apps/app-android`](../../codigo/apps/app-android/README.md) (esta pasta só tem documentação)

## Como rodar

A partir de `codigo/apps/app-android`, com JDK 17+ e Android SDK (`ANDROID_HOME` ou `local.properties`):

```
./gradlew assembleDevDebug                     # APK dev (com.myfamilypal.app.dev → dev.my-family-pal.com)
./gradlew testDevDebugUnitTest testDebugUnitTest :core:common:test :core:contracts:test
./gradlew verifyArchitecture                   # regras de módulos e camadas (também em `check`)
```

Verificação de PR: `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture`. Passo a passo (SDK, flavors, deep link, troubleshooting) no [runbook](docs/runbook/README.md).

## URLs por ambiente

| Ambiente | Acesso |
|---|---|
| prod | Google Play (sem URL web). Consome `https://my-family-pal.com/api` e `/agent` |
| dev | Build de distribuição interna/Firebase App Distribution. Consome `https://dev.my-family-pal.com/api` e `/agent` |

Novos ambientes (`test.`, `performance-test.`) seguem o mesmo padrão; ambiente é parâmetro (ver `03-arquitetura/01-sistema/07-infraestrutura`).

## Notas

Invariante: Kotlin nativo (`AGENTS.md`, seção 1). Login Google via Cognito (Authorization Code + PKCE). Links de convite abrem o app por App Links (arquivos em `/.well-known/` servidos pela `landing-page`). Contornos da fundação (Hilt 2.61 com `kotlin-metadata-jvm` 2.5.0, `compileSdk` 37.1) registrados no [ADR-0031](../../03-arquitetura/01-sistema/02-decisoes-adr/0031-apps-mobile-multi-modulares.md).

## Documentação local

- [`docs/decisoes`](docs/decisoes/README.md): decisões locais de implementação
- [`docs/runbook`](docs/runbook/README.md): operação e desenvolvimento local

## Perguntas em aberto

Ver a seção "Perguntas em aberto" de [`03-arquitetura/02-por-componente/app-android`](../../03-arquitetura/02-por-componente/app-android/README.md) e do [RNF do componente](../../02-requisitos-nao-funcionais/02-por-componente/app-android/README.md).
