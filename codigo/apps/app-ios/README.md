---
id: CODIGO-APPS-APP-IOS
status: rascunho
deriva_de: [04-componentes/app-ios, 03-arquitetura/02-por-componente/app-ios, ADR-0030, ADR-0031]
afeta: [app-ios]
atualizado: 2026-12-07
---

# app-ios

Código do app iOS/iPadOS (Swift, SwiftUI, Swift Concurrency). Ficha: [`04-componentes/app-ios`](../../../04-componentes/app-ios/README.md). Arquitetura: [`03-arquitetura/02-por-componente/app-ios`](../../../03-arquitetura/02-por-componente/app-ios/README.md).

```
.swift-version              6.4.3 (toolchain do projeto)
project.yml                 fonte do projeto Xcode (XcodeGen)
MyFamilyPal/App/            @main, composition root (AppDependencies), AppRouter, RootView
Packages/Core/             módulos técnicos: MFPDesignSystem, MFPNetworking, MFPNavigation, MFPAuth,
                            MFPContracts, MFPStorage, MFPTelemetry, MFPConfig, MFPCommon, MFPTesting
Packages/Features/<Nome>/  Account, Family, Home, Foods, Recipes, Menu, Workouts, Goals, Assistant, Onboarding
                            (target MFPFeature<Nome>: Domain / Application / Adapters/{Outbound,Inbound} / DI)
scripts/verify.sh           regras de dependência + swift build/test de todos os pacotes
scripts/generate-project.sh gera o .xcodeproj (MFP_DEVELOPMENT_TEAM=<id> liga project.personal-team.yml)
scripts/run-on-mac.sh       Dev no Mac como app de iPad, assinado pelo Apple ID gratuito (DEC-200)
```

## Comandos

```bash
scripts/verify.sh                                   # build + test de Core e das 9 features (macOS, sem simulador)
XCODEGEN=/caminho/xcodegen scripts/generate-project.sh
xcodebuild -project MyFamilyPal.xcodeproj -scheme MyFamilyPal-Mock \
  -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build
```

## Projeto Xcode (XcodeGen)

`project.yml` é a fonte; o `MyFamilyPal.xcodeproj`, o `Info.plist` e o `.entitlements` são gerados e **não são commitados** (ver `.gitignore` local). Motivos: o `.pbxproj` gera conflitos de merge e diffs ilegíveis; toda a lógica de módulos já está nos `Package.swift`, então o projeto só descreve o app target, configurações e esquemas; gerar leva segundos. Contrapartida: quem clona precisa rodar o `generate-project.sh` (binário do XcodeGen v2.49+ do GitHub Releases; sem Homebrew). O CI deve gerar o projeto antes do build.

Variantes (ADR-0051), cada uma com seu esquema:

| Esquema | Target e configuração | Bundle | Login e dados | Destinos |
|---|---|---|---|---|
| `MyFamilyPal-Mock` | `MyFamilyPalMock`, `Mock` | `com.myfamilypal.app.mock` | sessão simulada e adaptadores em memória (produtos `*Fakes`); argumentos `mfp.persona`, `mfp.link`, `mfp.offline`, `mfp.slow` | todos |
| `MyFamilyPal-Dev` | `MyFamilyPal`, `Dev` | `com.myfamilypal.app.dev` | Cognito de dev (Google) e `https://dev.my-family-pal.com` (`MFP_API_BASE_URL=` troca a API) | só os que têm serviço: Início e Família |
| `MyFamilyPal-Prod` | `MyFamilyPal`, `Prod` | `com.myfamilypal.app` | Cognito de prod; build para aparelho ou arquivo não sai sem ele | só os que têm serviço |

Os adaptadores simulados ficam em produtos SwiftPM irmãos (`MFPAuthFakes`, `MFPFeature<X>Fakes`), que só o target `MyFamilyPalMock` (pasta `MyFamilyPalMock/`) e os testes ligam; o target `MyFamilyPal` monta os reais em `MyFamilyPal/Live/`. Sem Cognito configurado o login de Dev e Prod falha, nunca cai na sessão simulada. O `scripts/verify.sh` recusa fake fora de um `*Fakes`. O ambiente chega ao código pela chave `MFPEnvironment` do Info.plist (`AppConfig.fromBundle`).

## Estado e pendências

- Verificado: `swift build`/`swift test` em todos os pacotes (macOS) e `xcodebuild build` de `Mock`, `Dev` e `Prod` para simulador.
- Identidade e família (01): introdução e login, destino após o login, termos, criar família, lista, perfis (adulto, dependente, pendente), adicionar membro com folha de compartilhamento e aceite de convite por deep link, com testes `[RF-IDF-…]` nos pacotes Family e Account.
- Pendente: fontes DM Sans/Fraunces empacotadas (hoje cai na fonte do sistema), geração dos tokens com Style Dictionary (hoje transcritos em `Tokens.swift`), ícones/AppIcon, adaptadores reais de MFPAuth (PKCE/Keychain) e MFPStorage (SwiftData), assinatura/Associated Domains em dispositivo.
- Os `Package.swift` declaram `swift-tools-version: 6.2` (o Xcode local é 26.0.1/Swift 6.2); o projeto adota Swift 6.4.3.

## Textos e traduções

Os `Strings.swift` de cada pacote (e `MyFamilyPal/App/Strings.swift`) são **gerados** do catálogo único de textos, [`01-requisitos-funcionais/_artefatos/catalogo-de-textos`](../../../01-requisitos-funcionais/_artefatos/catalogo-de-textos/README.md), em en-US (primário) e pt-BR. Não edite esses arquivos: mude o catálogo e rode `python3 -I 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py gerar` na raiz do repositório. Texto de UI não se escreve direto no código (RNF-I18N-001).

## No Mac sem conta paga (DEC-200)

`scripts/run-on-mac.sh` compila o `MyFamilyPal-Dev` para "My Mac (Designed for iPad)" com o Personal Team do Apple ID no Xcode, instala em `~/Applications` e abre; o perfil vale 7 dias. Esse build vai sem Associated Domains. Runbook: [`app-ios-no-mac-com-apple-id-gratuito`](../../../07-devops/ci-cd/app-ios-no-mac-com-apple-id-gratuito.md).

## Firebase (ADR-0057)

O target `MyFamilyPal` (Dev e Prod) liga o Firebase iOS SDK (`FirebaseCrashlytics`, versão exata no `project.yml`) e copia no build o `Firebase/<Dev|Prod>/GoogleService-Info.plist` da configuração; `LiveDependencies` chama `FirebaseApp.configure()`. O `MyFamilyPalMock` não tem Firebase. Distribuição e assinatura dependem da conta Apple Developer (backlog EP-27; runbook [`distribuicao-dos-apps`](../../../07-devops/ci-cd/distribuicao-dos-apps.md)).
