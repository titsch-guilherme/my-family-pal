---
id: CODIGO-APPS-APP-ANDROID
status: rascunho
deriva_de: [04-componentes/app-android, 03-arquitetura/02-por-componente/app-android, ADR-0030, ADR-0031]
afeta: [app-android]
atualizado: 2026-12-07
---

# app-android

Código do app Android (Kotlin 2.5.0, Jetpack Compose, Hilt, Navigation 3, Ktor). Ficha, URLs e links para requisitos: [`04-componentes/app-android`](../../../04-componentes/app-android/README.md). Arquitetura e regras de módulos: [`03-arquitetura/02-por-componente/app-android`](../../../03-arquitetura/02-por-componente/app-android/README.md).

```
app/                composition root (Application, MainActivity, shell adaptativo, flavors dev/prod)
core/<x>/           módulos técnicos: designsystem networking navigation auth contracts storage telemetry config common testing
feature/<x>/        módulos de domínio: account family home foods recipes menu workouts goals assistant
build-logic/        convention plugins (mfp.android.application|library|feature|compose|hilt, mfp.jvm.library, mfp.architecture)
gradle/libs.versions.toml   version catalog (versões fixas)
```

Cada `feature` tem os pacotes `domain`, `application`, `adapters/outbound`, `adapters/inbound` e `di`. Exemplo completo: `feature/family`.

## Comandos (a partir desta pasta)

```
./gradlew assembleDevDebug assembleProdDebug   # APKs
./gradlew testDevDebugUnitTest testDebugUnitTest :core:common:test :core:contracts:test   # testes unitários
./gradlew verifyArchitecture                   # regras de módulos/camadas (também roda em `check`)
```

Pré-requisitos: JDK 17+ e Android SDK (`ANDROID_HOME` ou `local.properties` com `sdk.dir`, ignorado pelo git). Mais detalhes no [runbook](../../../04-componentes/app-android/docs/runbook/README.md).
