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
./gradlew assembleMockDebug assembleDevDebug   # APKs: mock (tudo em memória) e dev (login real, dev.my-family-pal.com)
./gradlew testMockDebugUnitTest testDevDebugUnitTest testDebugUnitTest :core:common:test :core:contracts:test   # testes unitários
./gradlew verifyArchitecture                   # regras de módulos/camadas (também roda em `check`)
```

## Variantes (ADR-0051)

| Flavor | `applicationId` | Login e dados | Destinos |
|---|---|---|---|
| `mock` (só `debug`) | `com.myfamilypal.app.mock` | sessão simulada e adaptadores em memória (módulos `:fake`); aceita `mfp.persona` | todos |
| `dev` | `com.myfamilypal.app.dev` | Cognito de dev (Google) e `https://dev.my-family-pal.com` (`-Pmfp.apiBaseUrl=` troca a API, e o assistente vai junto, salvo `-Pmfp.agentBaseUrl=`) | só os que têm serviço: Início e Família |
| `prod` | `com.myfamilypal.app` | Cognito de prod; `prodRelease` não compila sem ele configurado | só os que têm serviço |

Os adaptadores simulados ficam em módulos `<dono>:fake` (`:core:auth:fake`, `:feature:<x>:fake`), ligados só por `mockImplementation` e `testImplementation`; o `verifyArchitecture` recusa outro uso. A injeção de cada variante está em `app/src/mock` e `app/src/live` (dev e prod). Treinos e Objetivos ainda trazem o fake no próprio módulo até o merge do módulo 03 (fase 2).

Firebase e release (ADR-0057): `dev` e `prod` têm o Crashlytics e o `google-services.json` do projeto do ambiente (`src/dev` e `src/prod`, fora do git, gerados por `codigo/apps/scripts/firebase-config.sh dev|prod`); `mock` não tem Firebase. O release é assinado com a chave de upload do ambiente pelas variáveis `MFP_<DEV|PROD>_SIGNING_STORE_FILE`, `_STORE_PASSWORD`, `_KEY_ALIAS` e `_KEY_PASSWORD` (sem elas sai sem assinatura). O `devRelease` vai ao Firebase App Distribution pelo workflow `android-release.yml` a cada merge na `main`; o AAB de prod é manual no mesmo workflow. Runbook: [`distribuicao-dos-apps`](../../../07-devops/ci-cd/distribuicao-dos-apps.md).

Pré-requisitos: JDK 17+ e Android SDK (`ANDROID_HOME` ou `local.properties` com `sdk.dir`, ignorado pelo git). Mais detalhes no [runbook](../../../04-componentes/app-android/docs/runbook/README.md).

## Textos e traduções

Os `res/values/strings.xml` (en-US) e `res/values-pt/strings.xml` (pt-BR) de cada módulo são **gerados** do catálogo único de textos, [`01-requisitos-funcionais/_artefatos/catalogo-de-textos`](../../../01-requisitos-funcionais/_artefatos/catalogo-de-textos/README.md), em en-US (primário) e pt-BR. Não edite esses arquivos: mude o catálogo e rode `python3 -I 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py gerar` na raiz do repositório. Texto de UI não se escreve direto no código (RNF-I18N-001).
