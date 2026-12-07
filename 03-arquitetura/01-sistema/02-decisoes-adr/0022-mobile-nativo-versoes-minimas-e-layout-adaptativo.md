---
id: ADR-0022
status: aprovado
deriva_de: [AGENTS.md, 98-prompt/2026-12-07-001-initial-review.md, 02-requisitos-nao-funcionais/01-sistema/compatibilidade, 02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade]
afeta: [app-android, app-ios, 05-design/design-system]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0022 — Apps mobile nativos: Kotlin/Compose (minSdk 30) e Swift/SwiftUI (iOS 26), adaptativos

> Complementado por [ADR-0031](0031-apps-mobile-multi-modulares.md) (módulos `core` + `feature`, camadas hexagonais, Kotlin 2.5.0 / Swift 6.4.3, Navigation 3, Ktor).

## Contexto

- Invariante: Android em Kotlin, iOS em Swift.
- Decisões do responsável: Android **minSdk 30** (Android 11); iOS mínimo **26**; suporte a **dark mode**, **foldables** e **tablets** (Android e iPad).
- Login via Cognito com PKCE (ADR-0015); convites por App Links / Universal Links (ADR-0023); telemetria com Firebase.

## Decisão

| | Android | iOS |
|---|---|---|
| Linguagem / UI | Kotlin + **Jetpack Compose** (Material 3) | Swift + **SwiftUI** |
| Versão mínima | `minSdk 30`; `targetSdk` sempre o exigido pela Play Store | iOS/iPadOS **26** |
| Layout adaptativo | **Window size classes** (breakpoints do [ADR-0028](0028-layout-adaptativo-por-classes-de-janela.md)), `material3-adaptive` (navegação adaptativa, list-detail), Jetpack WindowManager para postura de foldables | Mesmas classes de largura (ADR-0028), `NavigationSplitView` no iPad, multitarefa (Split View/Stage Manager) |
| Tema | Dark mode via tokens do design system; paleta da marca, sem cor dinâmica ([ADR-0027](0027-paleta-da-marca-sem-cor-dinamica-e-liquid-glass-no-chrome.md)) | Dark mode via tokens; Liquid Glass só na moldura do sistema (ADR-0027) |
| Arquitetura | UDF/MVVM, módulos Gradle `core` + `feature` (ADR-0031), Hilt, Coroutines/Flow | UDF/MVVM com `@Observable`, Swift Concurrency, pacotes SPM locais `core` + `feature` (ADR-0031) |
| Login | Custom Tabs (Auth Tab quando disponível) + PKCE, redirect HTTPS verificado | `ASWebAuthenticationSession` + PKCE, callback HTTPS por domínio associado |
| Tokens | Armazenamento cifrado com Android Keystore | Keychain |
| Cache local | Room | SwiftData |

Detalhes: `03-arquitetura/02-por-componente/app-android` e `app-ios`.

## Alternativas consideradas

| Opção | Motivo de não escolher |
|---|---|
| Views XML (Android) / UIKit (iOS) como base | APIs adaptativas e produtividade melhores em Compose/SwiftUI; versões mínimas altas permitem usar as APIs recentes sem compatibilidade retroativa |
| Kotlin Multiplatform para a camada de domínio/dados | Possível no futuro para reduzir duplicação; adiado (mais complexidade no início; avaliar em ADR próprio) |
| Flutter / React Native | Viola a invariante de apps nativos |
| minSdk menor que 30 / iOS menor que 26 | Decisão do responsável |

## Consequências

- (+) APIs modernas sem camadas de compatibilidade; um só código de UI por plataforma para telefone, foldable e tablet.
- (−) iOS 26 como mínimo exclui aparelhos que não recebem o iOS 26; Android 11 exclui aparelhos mais antigos — impacto de alcance a registrar em `02-requisitos-nao-funcionais/01-sistema/compatibilidade`.
- (−) Testes precisam cobrir classes de tamanho (compacta, média, expandida), postura dobrada e dark mode (ver `06-qualidade`).
- Componentes: layouts por classe de janela, tokens e componentes vêm do design system (ADR-0025 a ADR-0029); este ADR decide só plataforma, versões mínimas e arquitetura dos apps.
