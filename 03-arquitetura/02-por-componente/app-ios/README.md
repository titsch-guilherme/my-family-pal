---
id: ARQ-COMP-APP-IOS
status: proposto
deriva_de: [AGENTS.md, 03-arquitetura/01-sistema/01-contexto-e-visao-geral, ADR-0015, ADR-0022, ADR-0023, ADR-0028]
afeta: [app-ios]
atualizado: 2026-12-07
---

# Arquitetura — `app-ios`

App nativo para iPhone e **iPad**. Ficha operacional: `04-componentes/app-ios/README.md`.

| Item | Definição |
|---|---|
| Linguagem / UI | Swift + SwiftUI, tematizado pelos tokens do design system; Liquid Glass só na moldura do sistema (ADR-0026, ADR-0027) |
| Versão mínima | iOS / iPadOS **26** |
| Identificador | `com.myfamilypal.app` (prod), `com.myfamilypal.app.dev` (dev) — proposta |
| Código | `codigo/apps/app-ios` |

## Camadas e módulos (Swift Package Manager local)

```
MyFamilyPal (app target)   @main, composição de dependências, schemes dev/prod
Packages/
├── DesignSystem           tokens gerados, componentes Mfp*
├── Networking             URLSession + async/await, middlewares (auth, correlação, traceparent, Idempotency-Key)
├── Contracts              tipos gerados de codigo/contratos
├── Auth                   ASWebAuthenticationSession + PKCE, Keychain, renovação
├── Persistence            SwiftData (cache)
├── Telemetry              Crashlytics, Performance, analytics com consentimento
└── Features/{Onboarding, Family, Nutrition, Health, Assistant}
```

- Padrão UDF/MVVM com `@Observable` e Swift Concurrency (Swift 6, checagem estrita de concorrência).
- **iPad e multitarefa**: `NavigationSplitView` (lista-detalhe) a partir de `expanded`, `TabView` adaptável a barra lateral; suporte a Split View/Stage Manager e todas as orientações; breakpoints do ADR-0028.
- **Dark mode**: tokens claro/escuro; segue o sistema.
- Splash: launch screen padrão do sistema; depois a intro com "Continuar com Google".

## Autenticação

- Cognito managed login → Google via **`ASWebAuthenticationSession`** com **PKCE**, app client `ios`; callback HTTPS do domínio associado (esquema customizado só como contingência).
- Tokens no **Keychain** (`AfterFirstUnlockThisDeviceOnly`); refresh silencioso; renovação após mudanças de família/papel.
- Risco de loja: diretriz 4.8 pode exigir Sign in with Apple além do Google (ver `03-arquitetura/01-sistema/06-integracoes`).

## Convites e links

- Associated Domains `applinks:my-family-pal.com` (dev: `dev.`) para `/invite/*`, validado pelo `apple-app-site-association` (ADR-0023).
- Sem deferred deep link nativo: a página de fallback orienta reabrir o link após instalar; aceite pela web como alternativa.
- Compartilhar: `ShareLink` / `UIActivityViewController` (folha nativa).

## Comunicação com o back-end

Igual ao Android: `https://<domínio>/api/...` e `/agent/...`, mesmos cabeçalhos, streaming do assistente com reconexão.

## Offline e cache

- MVP: leitura offline do último estado (SwiftData); escrita exige conexão.
- Arquivos com proteção `NSFileProtectionComplete` para dados sensíveis; limpeza no logout; exclusão do backup do iCloud para o cache.

## Observabilidade

Firebase Crashlytics e Performance (ADR-0012), upload de dSYM no CI; sem dados pessoais/saúde (ADR-0014); flags conforme ADR-0013. Ver [`03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles`](../../01-sistema/08-observabilidade-e-feature-toggles/README.md).

## Perguntas em aberto

1. Sign in with Apple será aceito como segundo login (só iOS ou todas as plataformas)?
2. Widgets, Siri/App Intents (o assistente via voz do sistema) estão no roadmap?
