---
id: ARQ-COMP-APP-IOS
status: proposto
deriva_de: [AGENTS.md, 03-arquitetura/01-sistema/01-contexto-e-visao-geral, 03-arquitetura/01-sistema/09-modulos-e-camadas, ADR-0015, ADR-0022, ADR-0023, ADR-0027, ADR-0028, ADR-0031]
afeta: [app-ios]
atualizado: 2026-12-07
---

# Arquitetura — `app-ios`

App nativo para iPhone e **iPad**. Ficha operacional: `04-componentes/app-ios/README.md`.

| Item | Definição |
|---|---|
| Linguagem / UI | **Swift 6.4.3** (language mode 6, checagem estrita de concorrência) + SwiftUI + Swift Concurrency, tematizado pelos tokens do design system; Liquid Glass só na moldura do sistema (ADR-0026, ADR-0027) |
| Versão mínima | iOS / iPadOS **26** |
| Identificador | `com.myfamilypal.app` (prod), `com.myfamilypal.app.dev` (dev, login real), `com.myfamilypal.app.mock` (mock, em memória; ADR-0051) |
| Código | `codigo/apps/app-ios` |

## Camadas e módulos (Swift Package Manager local)

O catálogo canônico de módulos (técnicos e de domínio, nas três plataformas) e as camadas hexagonais estão em [`03-arquitetura/01-sistema/09-modulos-e-camadas`](../../01-sistema/09-modulos-e-camadas/README.md); a decisão, em ADR-0031 (`03-arquitetura/01-sistema/02-decisoes-adr/`, detalha o ADR-0022). Aqui só o que é específico do iOS.

```
codigo/apps/app-ios/
├── .swift-version             6.4.3
├── project.yml                XcodeGen: app target, configs Dev/Prod, esquemas
├── MyFamilyPal/App/           app target: @main, AppDependencies (composition root), AppRouter, RootView
├── Packages/Core/             1 pacote SwiftPM, 10 targets: MFPDesignSystem, MFPNetworking, MFPNavigation,
│                              MFPAuth, MFPContracts, MFPStorage, MFPTelemetry, MFPConfig, MFPCommon, MFPTesting
└── Packages/Features/<Nome>/  1 pacote por domínio (Account, Family, Home, Foods, Recipes, Menu, Workouts,
                               Goals, Assistant); target MFPFeature<Nome> com
                               Domain/ Application/ Adapters/{Outbound,Inbound}/ DI/
```

### Regras de dependência (verificáveis)

- Feature depende **só de `../../Core`** no `Package.swift`; nunca de outra feature. Navegação entre domínios usa as rotas tipadas de `MFPNavigation`.
- `Core` não depende de features. Só o app target conhece todos os módulos (injeção manual no `AppDependencies`).
- `Domain`/`Application` não importam SwiftUI, UIKit, SwiftData nem `MFPNetworking`/`MFPStorage`/`MFPDesignSystem`. Como estão no mesmo target da feature, isso é verificado por `scripts/verify.sh` (grep de imports), que também confere os manifests.
- Ports (`Sendable`) no domínio; adaptadores HTTP sobre `MFPNetworking` + `MFPContracts`; adaptadores fake para testes/dev.

### Versões e toolchain

| Item | Valor |
|---|---|
| Swift do projeto | 6.4.3 (`.swift-version`); language mode 6 em todos os pacotes |
| `swift-tools-version` dos manifests | **6.2** (mínimo compatível com 6.4.3; é o que o Xcode 26.0.1 local suporta, para permitir verificação local) |
| Plataformas | `.iOS(.v26)`; `.macOS(.v26)` apenas para `swift build/test` local dos pacotes |
| Projeto Xcode | XcodeGen 2.49 (`project.yml` versionado; `.xcodeproj` gerado e não commitado) |
| Testes | Swift Testing (`import Testing`) |
| Config | `Mock` (target `MyFamilyPalMock`, `com.myfamilypal.app.mock`, em memória), `Dev` (`com.myfamilypal.app.dev`, `dev.my-family-pal.com`, login real) e `Prod` (`com.myfamilypal.app`, `my-family-pal.com`); ADR-0051 |

### Fluxo de exemplo: Family

`FamilyRepository` (porta) → `ListFamilyMembers` (caso de uso) → `HTTPFamilyRepository` (`GET /api/family/v1/queries/ListFamilyMembers` via `APIClient`) ou `FakeFamilyRepository` → `FamilyModel` (`@Observable @MainActor`, estado imutável `FamilyState`) → `FamilyView`.

### Núcleo técnico (resumo)

- `MFPNetworking`: `APIClient` (struct `Sendable` sobre `URLSession` async) com middlewares de `Authorization` (porta `SessionProvider` do `MFPAuth`), `X-Correlation-Id`, `traceparent` e `Idempotency-Key` (só commands); `application/problem+json` vira `APIError.problem`.
- `MFPDesignSystem`: cores claro/escuro de `tokens.json` (sem cor dinâmica, ADR-0027), tipografia DM Sans/Fraunces, `MfpCard` e `MfpPrimaryButtonStyle`. Liquid Glass só no chrome do sistema.
- `MFPNavigation`: `Route` e `Tab` tipados, `DeepLinkParser` para `/invite/{token}`, porta `Navigator`.

- Padrão UDF/MVVM com `@Observable` e Swift Concurrency (Swift 6, checagem estrita de concorrência).
- **iPad e multitarefa**: `NavigationSplitView` (lista-detalhe) a partir de `expanded`, `TabView` com `.sidebarAdaptable` (barra lateral); suporte a Split View/Stage Manager e todas as orientações; breakpoints do ADR-0028.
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

Firebase Crashlytics e Performance (ADR-0012), upload de dSYM no build de arquivo (archive) feito localmente no Mac (a CI não compila o app; ver "CI e testes"); sem dados pessoais/saúde (ADR-0014); flags conforme ADR-0013. Ver [`03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles`](../../01-sistema/08-observabilidade-e-feature-toggles/README.md).

## CI e testes

Convenção em [ADR-0036](../../01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md) (proposto). Decisão do responsável (2026-12-07): a CI roda **só o que não depende de Mac nem de simulador**.

| Item | Definição |
|---|---|
| Workflow | `.github/workflows/ci-app-ios.yml`, runner Linux, filtro de caminho `codigo/apps/app-ios/**` |
| Na CI | Regras de arquitetura de `scripts/verify.sh` (checagem dos manifests e dos imports de `Domain`/`Application`, que é shell + grep), lint Swift e `swift build`/`swift test` dos pacotes ou targets compatíveis com Linux (sem SwiftUI/UIKit/SwiftData), **se houver** |
| Só local (Mac) | Geração do projeto (`scripts/generate-project.sh`, XcodeGen), build do app, testes dos pacotes com SwiftUI, testes no simulador (Swift Testing/XCTest, UI) e archive de loja. Estratégia de teste local com o **MCP do Xcode** para o agente de código: `claude mcp add --transport stdio xcode -- xcrun mcpbridge`. As **evidências** (logs de `scripts/verify.sh`/testes, screenshots, vídeos ou relatórios) vão **anexadas ao PR** |
| Template de PR | `.github/PULL_REQUEST_TEMPLATE/app-ios.md` (Definition of Done, com checklist de evidências de simulador) |
| Deploy | Sem `deploy-*.yml` para o app: distribuição (TestFlight/App Store) feita localmente no Mac, conforme [ADR-0036](../../01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md) e `07-devops` |
| Ambiente local completo | Simulador com a configuração `Dev` apontando, por configuração, para a API, o `api-agente` e o login locais; detalhe no [ADR-0035](../../01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md) (proposto) |

## Perguntas em aberto

1. Diretriz 4.8 da App Store (PQ-059, 2026-12-07): o responsável pediu um item de backlog separado para criar usuário com e-mail e senha, vincular conta Google a usuário existente e criar senha para usuário Google (direção em [`05-seguranca-e-autenticacao`](../../01-sistema/05-seguranca-e-autenticacao/README.md)). Falta confirmar, antes da submissão, se isso basta para a regra vigente ou se Sign in with Apple ainda será exigido.
2. Widgets, Siri/App Intents (o assistente via voz do sistema) estão no roadmap?
3. (iteração 06) Os `Package.swift` usam `swift-tools-version: 6.2` por limitação do toolchain local (Swift 6.2/Xcode 26.0.1); subir para 6.4 quando o Xcode local for atualizado.
4. Respondida (2026-12-07): a CI não compila o app iOS (sem Mac); o `.xcodeproj` é gerado localmente por `scripts/generate-project.sh` antes do build (ver "CI e testes").
5. (iteração 06) Pacotes de features têm o nome `MFPFeature<Nome>` em um diretório `<Nome>`; revisar se vale alinhar para evitar divergência de nomes no Xcode.
6. (iteração 06) Contratos Swift (`MFPContracts`) estão escritos à mão; definir a geração a partir de `codigo/contratos` (JSON de contrato) e a de tokens com Style Dictionary (ADR-0025).
