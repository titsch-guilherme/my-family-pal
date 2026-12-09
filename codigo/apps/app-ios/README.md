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
Packages/Features/<Nome>/  Account, Family, Home, Foods, Recipes, Menu, Workouts, Goals, Assistant
                            (target MFPFeature<Nome>: Domain / Application / Adapters/{Outbound,Inbound} / DI)
scripts/verify.sh           regras de dependência + swift build/test de todos os pacotes
scripts/generate-project.sh gera o .xcodeproj
```

## Comandos

```bash
scripts/verify.sh                                   # build + test de Core e das 9 features (macOS, sem simulador)
XCODEGEN=/caminho/xcodegen scripts/generate-project.sh
xcodebuild -project MyFamilyPal.xcodeproj -scheme MyFamilyPal-Dev \
  -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build
```

## Projeto Xcode (XcodeGen)

`project.yml` é a fonte; o `MyFamilyPal.xcodeproj`, o `Info.plist` e o `.entitlements` são gerados e **não são commitados** (ver `.gitignore` local). Motivos: o `.pbxproj` gera conflitos de merge e diffs ilegíveis; toda a lógica de módulos já está nos `Package.swift`, então o projeto só descreve o app target, configurações e esquemas; gerar leva segundos. Contrapartida: quem clona precisa rodar o `generate-project.sh` (binário do XcodeGen v2.49+ do GitHub Releases; sem Homebrew). O CI deve gerar o projeto antes do build.

Configurações: `Dev` (bundle `com.myfamilypal.app.dev`, `https://dev.my-family-pal.com`, esquema `MyFamilyPal-Dev`) e `Prod` (bundle `com.myfamilypal.app`, `https://my-family-pal.com`, esquema `MyFamilyPal-Prod`). O ambiente chega ao código pela chave `MFPEnvironment` do Info.plist (`AppConfig.fromBundle`). Em `dev` o app usa os serviços em memória de Account e Family (mesma família semente do web-app e do Android) e a sessão de desenvolvimento ("Continuar com Google" entra sem rede, guardada entre aberturas) até existirem o back-end publicado e o pool do Cognito; `prod` usa HTTP.

## Estado e pendências

- Verificado: `swift build`/`swift test` em todos os pacotes (macOS) e `xcodebuild build` de `Dev` e `Prod` para simulador.
- Identidade e família (01): introdução e login, destino após o login, termos, criar família, lista, perfis (adulto, dependente, pendente), adicionar membro com folha de compartilhamento e aceite de convite por deep link, com testes `[RF-IDF-…]` nos pacotes Family e Account.
- Pendente: fontes DM Sans/Fraunces empacotadas (hoje cai na fonte do sistema), geração dos tokens com Style Dictionary (hoje transcritos em `Tokens.swift`), ícones/AppIcon, adaptadores reais de MFPAuth (PKCE/Keychain) e MFPStorage (SwiftData), assinatura/Associated Domains em dispositivo.
- Os `Package.swift` declaram `swift-tools-version: 6.2` (o Xcode local é 26.0.1/Swift 6.2); o projeto adota Swift 6.4.3.

## Textos e traduções

Os `Strings.swift` de cada pacote (e `MyFamilyPal/App/Strings.swift`) são **gerados** do catálogo único de textos, [`01-requisitos-funcionais/_artefatos/catalogo-de-textos`](../../../01-requisitos-funcionais/_artefatos/catalogo-de-textos/README.md), em en-US (primário) e pt-BR. Não edite esses arquivos: mude o catálogo e rode `python3 -I 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py gerar` na raiz do repositório. Texto de UI não se escreve direto no código (RNF-I18N-001).
