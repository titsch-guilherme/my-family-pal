---
id: ARQ-COMP-APP-ANDROID
status: proposto
deriva_de: [AGENTS.md, 03-arquitetura/01-sistema/01-contexto-e-visao-geral, 03-arquitetura/01-sistema/09-modulos-e-camadas, ADR-0015, ADR-0022, ADR-0023, ADR-0028, ADR-0031]
afeta: [app-android]
atualizado: 2026-12-07
---

# Arquitetura — `app-android`

App nativo Android para telefones, **foldables** e **tablets**. Ficha operacional: `04-componentes/app-android/README.md`.

| Item | Definição |
|---|---|
| Linguagem / UI | Kotlin + Jetpack Compose (Material 3), tematizado pelos tokens do design system (ADR-0025, ADR-0026, ADR-0027) |
| Versões | `minSdk 30` (Android 11); `targetSdk` 37 e `compileSdk` 37.1 (exigido pelos AARs atuais do AndroidX; `targetSdk` deve seguir o exigido pela Play Store); Kotlin 2.5, JDK 17+. Demais versões: [`09-modulos-e-camadas` §7.1](../../01-sistema/09-modulos-e-camadas/README.md#71-android-codigoappsapp-android) |
| Identificador | `com.myfamilypal.app` (prod), `com.myfamilypal.app.dev` (dev, login real), `com.myfamilypal.app.mock` (mock, em memória; ADR-0051) |
| Código | `codigo/apps/app-android` |

## Módulos e camadas (Gradle)

Estrutura multi-modular em dois eixos, conforme o [ADR-0031](../../01-sistema/02-decisoes-adr/0031-apps-mobile-multi-modulares.md) (detalha o ADR-0022). O catálogo canônico de módulos (todas as plataformas) está em [`03-arquitetura/01-sistema/09-modulos-e-camadas`](../../01-sistema/09-modulos-e-camadas/README.md); aqui só o que é específico do Android.

```
:app                  composition root: Application (Hilt), MainActivity, shell adaptativo, flavors dev/prod
:core:{designsystem, networking, navigation, auth, contracts, storage, telemetry, config, common, testing}
:feature:{account, family, home, foods, recipes, menu, workouts, goals, assistant}
build-logic/          convention plugins (included build) + gradle/libs.versions.toml
```

Dentro de cada `:feature:<x>` (pacote `com.myfamilypal.feature.<x>`): `domain` (entidades e portas) → `application` (casos de uso) → `adapters/outbound` (HTTP via `:core:networking` + `:core:contracts`, cache via `:core:storage`, fakes) e `adapters/inbound` (ViewModel + telas Compose) → `di` (módulo Hilt e registro das telas).

Particularidades do Android:

| Módulo | Implementação |
|---|---|
| `:core:networking` | Ktor `HttpClient` (engine OkHttp) com plugin que injeta `Authorization` (via `SessionProvider` de `:core:auth`), `X-Correlation-Id`, `traceparent` e `Idempotency-Key` (só em commands; chave por tentativa de ação); `application/problem+json` vira `ProblemDetails` e depois `MfpError` |
| `:core:navigation` | Navigation 3: rotas `MfpRoute` (`NavKey` serializável, `sealed`) como contrato; cada feature contribui um `NavEntryInstaller` por multibinding Hilt; `MfpNavigator` (CompositionLocal) para navegar entre domínios; deep link `/invite/{token}` em `MfpDeepLinks` |
| `:core:auth` | Porta `SessionProvider`; hoje só `InMemorySessionProvider` (placeholder); Cognito/AppAuth/Keystore entram atrás da porta |
| `:core:storage` | `LocalCache` (Room) e `UserPreferences` (DataStore) |
| `:core:config` | `AppConfig` (ambiente, `baseUrl`) montado pelo `:app` a partir do flavor; `FeatureFlags` |
| `:core:designsystem` | `MfpTheme` (M3 claro/escuro com tokens, sem cor dinâmica), `MfpButton`, `MfpCard`; `MfpColors` é gerado de `tokens.json` (provisório até o Style Dictionary, ADR-0025) |
| `:core:common`, `:core:contracts`, `:core:config` | JVM puro (`mfp.jvm.library`), sem Android |
| `:app` | `NavigationSuiteScaffold` (barra no compact, rail em janelas maiores; breakpoints do ADR-0028 a refinar) + `NavDisplay`; flavors `dev` (`.dev`, `https://dev.my-family-pal.com`) e `prod` (`https://my-family-pal.com`) |

### Regras de dependência (verificadas por `./gradlew verifyArchitecture`)

1. `domain` não importa Android, Compose, Ktor, Hilt nem serialização; só `core:common` e o próprio `domain`.
2. `application` depende só de `domain` (+ `core:common`).
3. `:feature` depende só de `:core`, nunca de outro `:feature`; navegação entre domínios é por rotas de `:core:navigation`.
4. Só o `:app` conhece todos os módulos.
5. `:core` não depende de `:feature` (nem de `:app`).
6. `adapters/inbound` não importa `adapters/outbound` (só `di` e o `:app` ligam as pontas).

A verificação é uma task Gradle do `build-logic` (`mfp.architecture`), ligada ao `check`.

### Estrutura de pastas e versões

`codigo/apps/app-android/{app, core/<x>, feature/<x>, build-logic, gradle}`; ver o [README do código](../../../codigo/apps/app-android/README.md).

Versões fixas em `gradle/libs.versions.toml` (sem faixas); a tabela com todas as versões (Kotlin, AGP, Gradle, KSP, Hilt, Compose BOM, Navigation 3, Ktor, Room etc.) fica só em [`09-modulos-e-camadas` §7.1](../../01-sistema/09-modulos-e-camadas/README.md#71-android-codigoappsapp-android).

- Padrão UDF/MVVM: `ViewModel` expõe `StateFlow<UiState>`; telas Compose sem estado de negócio.
- **Layout adaptativo**: `WindowSizeClass` + `material3-adaptive` (`NavigationSuiteScaffold` para barra/rail/gaveta; `ListDetailPaneScaffold` a partir de `expanded`), Jetpack WindowManager para postura de dobra (mesa/livro). Breakpoints do ADR-0028. Suporte a redimensionamento e multijanela (sem bloquear orientação).
- **Dark mode**: tema claro/escuro dos tokens, sem cor dinâmica (ADR-0027).

## Autenticação

- Cognito managed login → Google em **Custom Tabs** (Auth Tab quando disponível) com **PKCE**, app client `android`; redirect por **App Link HTTPS verificado** (esquema customizado só como contingência).
- Tokens em armazenamento cifrado com chave no **Android Keystore**; refresh silencioso; renovação forçada após mudanças de família/papel.

## Convites e links

- Intent filter `autoVerify` para `https://my-family-pal.com/invite/*` (dev: `dev.`), validado pelo `assetlinks.json` (ADR-0023).
- Primeiro uso após instalar: **Play Install Referrer API** recupera o token do convite.
- Compartilhar: `Intent.ACTION_SEND` com `Intent.createChooser` (folha nativa).

## Comunicação com o back-end

- HTTPS para `https://<domínio>/api/...` e `/agent/...` (domínio por build variant/config remota).
- Cabeçalhos: `Authorization`, `Idempotency-Key` (commands), `X-Correlation-Id`, `traceparent`.
- Assistente: streaming conforme o compute do agente (ADR-0007), com reconexão.

## Offline e cache

- MVP: **leitura offline do último estado** (Room) para telas principais (família, cardápio da semana, receitas); escrita exige conexão, com mensagem clara.
- Dados sensíveis em cache ficam no armazenamento interno do app (criptografia do sistema) e são apagados no logout; backup do Android desligado para esses arquivos (`dataExtractionRules`).
- Fila de escrita offline (WorkManager) é evolução, se o RNF pedir (pergunta 1).

## Observabilidade

Firebase Crashlytics e Performance (ADR-0012); `traceparent` nas chamadas; nenhum dado pessoal/saúde em telemetria (ADR-0014). Flags exclusivas de mobile no Remote Config; demais via `/api/flags` (ADR-0013). Ver [`03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles`](../../01-sistema/08-observabilidade-e-feature-toggles/README.md).

## CI e testes

Convenção em [ADR-0036](../../01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md) (proposto). Decisão do responsável (2026-12-07): testes com emulador **não rodam na CI**.

| Item | Definição |
|---|---|
| Workflow | `.github/workflows/ci-app-android.yml`, runner Linux, filtro de caminho `codigo/apps/app-android/**` (e `05-design/design-system/tokens/` quando a geração de tokens existir) |
| Na CI | `./gradlew verifyArchitecture`, lint do Android, testes JVM (unitários de `domain`/`application`/`adapters`, ViewModels, Compose com Robolectric se adotado) e build (`assemble` das variantes `dev` e `prod`) |
| Só local | Testes instrumentados (`connectedCheck`, Compose UI em dispositivo), testes de layout adaptativo em emulador de foldable/tablet e o build assinado de loja; as **evidências** (relatório do Gradle, logs, screenshots ou vídeo) vão **anexadas ao PR** |
| Template de PR | `.github/PULL_REQUEST_TEMPLATE/app-android.md` (Definition of Done, com checklist de evidências de dispositivo) |
| Deploy | Sem `deploy-*.yml` para o app: distribuição de loja (Play Console) feita localmente, conforme [ADR-0036](../../01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md) e `07-devops` |
| Ambiente local completo | Emulador com a variante `dev` apontando, por configuração, para a API, o `api-agente` e o login locais (no emulador, o host é `10.0.2.2`); detalhe no [ADR-0035](../../01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md) (proposto) |

## Perguntas em aberto

0. (Fundação, iteração 06) `compileSdk` 37.1 é exigido pelos AARs atuais do AndroidX (Compose 1.13, hilt-navigation-compose 1.4): confirmar `targetSdk` 37 ou manter dependente até a exigência da Play. O Hilt 2.61 não lê metadados do Kotlin 2.5: contornado forçando `kotlin-metadata-jvm` 2.5.0; revisar quando o Hilt suportar nativamente. O teste de arquitetura é uma task Gradle própria (sem Konsist, cuja versão estável 0.18 é anterior ao Kotlin 2.5): aceitar ou migrar para Konsist? DTOs de `:core:contracts` são manuais até a geração a partir de `codigo/contratos`.

1. Registro de progresso/refeições offline (com sincronização posterior) é requisito?
2. Push notifications entram no MVP (FCM)?
