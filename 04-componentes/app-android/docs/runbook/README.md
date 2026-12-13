---
id: COMP-APP-ANDROID-DOCS-RUNBOOK
status: rascunho
deriva_de: [04-componentes/app-android, 03-arquitetura/02-por-componente/app-android, ADR-0031]
afeta: [app-android]
atualizado: 2026-12-07
---

# runbook — app-android

Todos os comandos rodam em `codigo/apps/app-android` com o wrapper (`./gradlew`, Gradle 9.9.3).

## Pré-requisitos

- JDK 17 ou superior (validado com JDK 18). Para outro JDK: `-Dorg.gradle.java.home=<caminho>` na linha de comando (não commitar caminhos locais).
- Android SDK com a plataforma **37.1** (o `compileSdk`); o AGP baixa sozinho se as licenças estiverem aceitas. Informe o SDK por `ANDROID_HOME` ou `local.properties` (`sdk.dir=...`, ignorado pelo git).

## Build

| Objetivo | Comando |
|---|---|
| APK mock (`com.myfamilypal.app.mock`, tudo em memória, todos os destinos; testes E2E e capturas) | `./gradlew assembleMockDebug` |
| APK dev (`com.myfamilypal.app.dev`, login real com Google e `https://dev.my-family-pal.com`) | `./gradlew assembleDevDebug` |
| APK prod (`com.myfamilypal.app`, aponta para `https://my-family-pal.com`; `prodRelease` exige o Cognito de prod) | `./gradlew assembleProdDebug` |
| Instalar no dispositivo/emulador | `./gradlew installMockDebug` ou `./gradlew installDevDebug` |

APKs em `app/build/outputs/apk/<flavor>/debug/`. A `baseUrl` vem de `BuildConfig.API_BASE_URL` (por flavor) e chega aos módulos só via `AppConfig` (`:core:config`).

## Testes

| Objetivo | Comando |
|---|---|
| Unitários do app e das features/libraries Android | `./gradlew testMockDebugUnitTest testDevDebugUnitTest testDebugUnitTest` |
| Unitários dos módulos JVM (`common`, `contracts`, `config`) | `./gradlew :core:common:test :core:contracts:test` |
| Arquitetura (dependências entre módulos e imports por camada) | `./gradlew verifyArchitecture` |

`verifyArchitecture` falha se um `:feature` depender de outro `:feature`, se um `:core` depender de `:feature`, se `domain`/`application` importarem Android, Compose, Ktor, Hilt ou serialização, ou se `adapters.inbound` importar `adapters.outbound`, ou se um módulo `:fake` for ligado fora de `mockImplementation`/`testImplementation` (ADR-0051).

## Rodar um deep link de convite no emulador

```
adb shell am start -a android.intent.action.VIEW -d "https://dev.my-family-pal.com/invite/<token>" com.myfamilypal.app.dev
```

(A verificação `autoVerify` do App Link depende do `assetlinks.json` publicado; o comando acima abre o app direto.)

## Ambiente local e evidências de teste

- **Testes com emulador rodam só localmente** (ADR-0036): rode no emulador e anexe logs, screenshots ou vídeo ao PR. A CI não usa emulador.
- Para apontar o app para um ambiente local completo (backend e frontends na sua máquina), siga [`codigo/ambiente-local`](../../../../codigo/ambiente-local/README.md) (ADR-0035); o emulador alcança o host por `10.0.2.2`.

## Troubleshooting

- `Hilt: Provided Metadata instance has version 2.5.0, while maximum supported version is 2.4.0`: o `kotlin-metadata-jvm` embutido no Dagger é mais antigo que o Kotlin do projeto; o plugin `mfp.android.hilt` força a versão do Kotlin. Reavaliar ao subir o Hilt.
- `requires libraries ... to compile against version 37.1`: o `compileSdk` em `build-logic/convention/.../ProjectExtensions.kt` precisa acompanhar o exigido pelas versões do AndroidX.

Deploy/rollback e alarmes (Play Console, Crashlytics) entram quando houver pipeline de publicação (`07-devops`).
