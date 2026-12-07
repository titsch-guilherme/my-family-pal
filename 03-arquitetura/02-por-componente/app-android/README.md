---
id: ARQ-COMP-APP-ANDROID
status: proposto
deriva_de: [AGENTS.md, 03-arquitetura/01-sistema/01-contexto-e-visao-geral, ADR-0015, ADR-0022, ADR-0023, ADR-0028]
afeta: [app-android]
atualizado: 2026-12-07
---

# Arquitetura — `app-android`

App nativo Android para telefones, **foldables** e **tablets**. Ficha operacional: `04-componentes/app-android/README.md`.

| Item | Definição |
|---|---|
| Linguagem / UI | Kotlin + Jetpack Compose (Material 3), tematizado pelos tokens do design system (ADR-0025, ADR-0026, ADR-0027) |
| Versões | `minSdk 30` (Android 11); `targetSdk` = o exigido pela Play Store; `compileSdk` mais recente |
| Identificador | `com.myfamilypal.app` (prod), `com.myfamilypal.app.dev` (dev) — proposta |
| Código | `codigo/apps/app-android` |

## Camadas e módulos (Gradle)

```
:app                         Application, navegação raiz, injeção (Hilt), build variants (dev/prod)
:core:designsystem           tema, tokens gerados, componentes Mfp*
:core:network                cliente HTTP (OkHttp + Retrofit ou Ktor), interceptadores (auth, correlação, traceparent, Idempotency-Key)
:core:contracts              tipos gerados de codigo/contratos
:core:auth                   AppAuth/Custom Tabs + PKCE, armazenamento cifrado (Keystore), renovação
:core:data                   Room (cache), DataStore (preferências), repositórios
:core:telemetry              Crashlytics, Performance, analytics com consentimento
:feature:onboarding          splash do sistema (SplashScreen API) + intro com "Continuar com Google"
:feature:family              família, membros, convites, perfil de menor
:feature:nutrition           alimentos, receitas, macros, cardápio
:feature:health              treinos, objetivos, progresso
:feature:assistant           chat com streaming, cartões de confirmação
```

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

## Perguntas em aberto

1. Registro de progresso/refeições offline (com sincronização posterior) é requisito?
2. Push notifications entram no MVP (FCM)?
