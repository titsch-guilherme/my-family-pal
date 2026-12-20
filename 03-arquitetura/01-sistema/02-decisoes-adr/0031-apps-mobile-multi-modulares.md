---
id: ADR-0031
status: aprovado
deriva_de: [98-prompt/2026-12-07-003-apps-arch.md (itens 1, 2 e 6 do pedido), ADR-0022, ADR-0025, ADR-0026, ADR-0030, 02-requisitos-nao-funcionais/01-sistema/manutenibilidade, 02-requisitos-nao-funcionais/01-sistema/compatibilidade]
afeta: [app-android, app-ios, codigo/apps/app-android, codigo/apps/app-ios, 06-qualidade/estrategia-de-testes, 07-devops/ci-cd]
atualizado: 2026-12-20
aprovado_em: 2026-12-20   # aprovação em lote do responsável (revisão de pendências do open-items, 19:24 UTC)
---

# ADR-0031 — Apps mobile multi-modulares: módulos técnicos (`core`) + módulos de domínio (`feature`), camadas hexagonais; Kotlin 2.5 / Swift 6.4.3

Relação: **detalha** o [ADR-0022](0022-mobile-nativo-versoes-minimas-e-layout-adaptativo.md) (linha "Arquitetura" da tabela de decisão). Não muda versões mínimas (minSdk 30, iOS 26), nem login, tokens ou cache local definidos lá. Catálogo de módulos: [`09-modulos-e-camadas`](../09-modulos-e-camadas/README.md).

## Contexto

- O responsável pediu (iteração 06) apps mobile **multi-modulares em dois eixos**: módulos técnicos compartilhados (networking, navigation, design system, autenticação...) e módulos por **domínio de negócio** (autenticação e perfil, cardápio, receitas, exercícios...). Pediu também versões específicas: **Kotlin 2.5** + Jetpack Compose + Coroutines no Android; **Swift 6.4.3** + SwiftUI + Swift Concurrency no iOS.
- O ADR-0022 já indicava "módulos Gradle por feature" e "pacotes SPM locais por feature", sem dizer quais módulos existem, como as camadas se organizam nem como as regras de dependência são verificadas.
- O produto cresce por domínio (alimentação, saúde, depois calendário, tarefas, finanças — `00-visao/roadmap`). Um domínio novo não pode exigir mexer nos outros (RNF de manutenibilidade).
- Os três clientes (Android, iOS, `web-app`) são equivalentes (princípio 11 de `03-arquitetura`) e consomem os mesmos contratos CQRS (ADR-0018). Usar a **mesma quebra de módulos e as mesmas camadas** nas três plataformas reduz o custo de levar uma funcionalidade de uma para outra.
- Restrição local: a máquina de desenvolvimento tem **Xcode 26.0.1 (Swift 6.2)** e JDK 18; o toolchain do projeto é Swift 6.4.3 e o CI precisa reproduzi-lo.

## Decisão

### 1. Dois eixos de módulos

| Eixo | Android (Gradle) | iOS (SwiftPM local) | Regra |
|---|---|---|---|
| Técnico (`core`) | `:core:designsystem`, `:core:networking`, `:core:navigation`, `:core:auth`, `:core:contracts`, `:core:storage`, `:core:telemetry`, `:core:config`, `:core:common`, `:core:testing` | `MFPDesignSystem`, `MFPNetworking`, `MFPNavigation`, `MFPAuth`, `MFPContracts`, `MFPStorage`, `MFPTelemetry`, `MFPConfig`, `MFPCommon`, `MFPTesting` | Não conhece nenhum domínio |
| Domínio (`feature`) | `:feature:account`, `:feature:family`, `:feature:home`, `:feature:foods`, `:feature:recipes`, `:feature:menu`, `:feature:workouts`, `:feature:goals`, `:feature:assistant` | `MFPFeatureAccount`, `MFPFeatureFamily`, `MFPFeatureHome`, `MFPFeatureFoods`, `MFPFeatureRecipes`, `MFPFeatureMenu`, `MFPFeatureWorkouts`, `MFPFeatureGoals`, `MFPFeatureAssistant` | Depende só de `core`; nunca de outro `feature` |
| Composição | `:app` (`applicationId` `com.myfamilypal.app`, `.dev` no flavor dev) | target do app (projeto Xcode gerado por XcodeGen a partir de `project.yml`) | Único que conhece todos os módulos |

Empacotamento no iOS: um pacote SwiftPM `Packages/Core` com os 10 targets `core` e **um pacote por domínio** em `Packages/Features/<Nome>` (target `MFPFeature<Nome>`), para que o manifesto de cada feature só possa apontar para `../../Core`.

Responsabilidade de cada módulo, origem nos RF e serviço/rota: [`09-modulos-e-camadas`](../09-modulos-e-camadas/README.md) (casa única dessa tabela). Pacotes Kotlin: `com.myfamilypal.core.<x>` e `com.myfamilypal.feature.<x>`.

### 2. Camadas hexagonais dentro de cada módulo de domínio

`domain/` (entidades, regras puras e **portas de saída**) → `application/` (um caso de uso por intenção do usuário) → `adapters/outbound/` (HTTP via `core:networking` + `core:contracts`, cache via `core:storage`) e `adapters/inbound/` (ViewModel/model observável + telas) → `di/` (composição do módulo). As camadas são **pacotes/pastas dentro do módulo de domínio**, não módulos Gradle/SwiftPM separados.

Apresentação em UDF/MVVM: estado imutável (`UiState`) exposto pelo ViewModel (Android, `StateFlow`) ou por um model `@Observable` em `@MainActor` (iOS); eventos do usuário viram chamadas a casos de uso.

### 3. Regras de dependência (obrigatórias)

1. `domain` não importa UI, HTTP, persistência nem SDK de plataforma.
2. `application` depende só de `domain` (+ `core:common`).
3. Módulo de domínio depende só de módulos `core`; navegação entre domínios passa por contratos de rota em `core:navigation`.
4. Só `:app`/target do app conhece todos os módulos e compõe as dependências.
5. Módulos `core` não dependem de módulos de domínio.
6. Commands geram `Idempotency-Key` por tentativa de ação do usuário; queries respeitam a consistência eventual.

Verificação (detalhe em [`09-modulos-e-camadas`](../09-modulos-e-camadas/README.md#4-como-cada-plataforma-verifica-as-regras)):

| Regra | Android | iOS |
|---|---|---|
| 3, 4 e 5 (entre módulos) | Convention plugins em `build-logic/` (`mfp.android.feature`, `mfp.android.library`, `mfp.jvm.library`...) declaram as dependências permitidas; a task Gradle própria **`verifyArchitecture`** (plugin `mfp.architecture`, ligada ao `check`) falha se um `:feature:*` depender de outro `:feature:*`, se `:core:*` depender de `:feature:*` ou se algum módulo depender de `:app` | `scripts/verify.sh` confere os manifests: o `Package.swift` de cada feature só declara `../../Core`, e `Packages/Core` não referencia features |
| 1 e 2 (dentro do módulo) | A mesma task `verifyArchitecture` varre os `import` dos pacotes `domain`/`application` (sem Android, Compose, Ktor, Hilt, serialização) e impede `adapters.inbound` de importar `adapters.outbound` | `scripts/verify.sh` varre os `import` de `Domain/` e `Application/` (sem `SwiftUI`, `UIKit`, `SwiftData`, `MFPNetworking`, `MFPStorage`, `MFPDesignSystem`, `URLSession`) |

> Revisado na integração da fundação (2026-12-07): a proposta original era Konsist no Android e `swift package describe` no iOS. O Konsist (0.18, estável) não suporta Kotlin 2.5, e as regras cabem numa task Gradle sem dependência extra; no iOS, como as camadas ficam no mesmo target, a varredura de imports já precisava de script, que passou a cobrir também os manifests. Comandos: `./gradlew verifyArchitecture` e `scripts/verify.sh` (ver [`09-modulos-e-camadas`](../09-modulos-e-camadas/README.md#4-como-cada-plataforma-verifica-as-regras)).

### 4. Stack e toolchain

| | Android (`codigo/apps/app-android`) | iOS (`codigo/apps/app-ios`) |
|---|---|---|
| Linguagem | **Kotlin 2.5.0** | **Swift 6.4.3** (fixado em `.swift-version`), Swift 6 language mode, concorrência estrita |
| Build | **AGP 9.5.3**, **Gradle 9.9.3** (wrapper), JDK toolchain 17+, version catalog `gradle/libs.versions.toml`, convention plugins em `build-logic/` (included build) | SwiftPM local (pacotes `core` e `feature`) + target do app; manifests com `// swift-tools-version: 6.2` (ver item 5); projeto Xcode gerado por **XcodeGen** (`project.yml` versionado, `.xcodeproj` não versionado — ver item 6) |
| UI | **Compose BOM 2026.12.00** (Material 3 + `material3-adaptive`) | SwiftUI, `NavigationStack`/`NavigationSplitView` |
| Concorrência | Kotlin Coroutines/Flow | Swift Concurrency (`async/await`, actors, `@MainActor` nos models de UI), Observation (`@Observable`) |
| DI | **Hilt** com KSP (KSP2 tem versionamento próprio: 2.3.15; Hilt 2.61 exige forçar `kotlin-metadata-jvm` 2.5.0 — ver item 7) | Factories/containers Swift por módulo (`di/`), sem framework |
| Navegação | **Navigation 3** (`androidx.navigation3` 1.2.2) | `NavigationStack`/`NavigationSplitView` com destinos de `MFPNavigation` |
| HTTP | **Ktor Client** (engine OkHttp) + `kotlinx.serialization` | `URLSession` async |
| Persistência | Room + DataStore | SwiftData |
| SDK | `minSdk 30`; `compileSdk` 37.1 (exigido pelos AARs atuais do AndroidX) e `targetSdk` 37 | iOS/iPadOS 26 mínimo |
| Testes | JUnit + kotlinx-coroutines-test + Turbine; Compose UI test | Swift Testing (`import Testing`); XCUITest |

Versões consolidadas por plataforma (casa única, inclui KSP, Hilt, Ktor e demais bibliotecas): [`09-modulos-e-camadas`](../09-modulos-e-camadas/README.md#7-versões-de-toolchain-por-plataforma).

### 5. Swift tools-version 6.2 como mínimo

Os `Package.swift` declaram `// swift-tools-version: 6.2`, o **mínimo** que permite compilar e testar na máquina local (Xcode 26.0.1). O toolchain do projeto continua **6.4.3** (`.swift-version`). **Nota (iteração 07, ADR-0036):** o iOS não compila mais na CI (sem runner macOS); build e testes rodam localmente com evidência no PR, e o MCP do Xcode exige Xcode 26.3+ (PQ-227). Consequência: até o toolchain local ser atualizado, manifests e código ficam restritos ao que o Swift 6.2 aceita. Subir o `swift-tools-version` para 6.4 é uma mudança de uma linha por manifesto, a fazer quando todas as máquinas tiverem o 6.4.3 (pergunta em aberto 3).

### 6. Projeto Xcode gerado por XcodeGen (decidido na fundação)

O app target, as configurações `Dev`/`Prod` e os esquemas ficam em `codigo/apps/app-ios/project.yml`; o `MyFamilyPal.xcodeproj` (com `Info.plist` e `.entitlements`) é **gerado** por `scripts/generate-project.sh` (XcodeGen 2.49+) e **não é versionado**. Motivo: o `.pbxproj` gera conflitos e diffs ilegíveis, e toda a lógica de módulos já está nos `Package.swift`. Consequência: quem clona e o CI geram o projeto antes do `xcodebuild`. Isso revisa a alternativa "Tuist ou XcodeGen" abaixo, que tinha sido descartada quando se supunha um projeto Xcode mínimo versionado.

### 7. Contornos registrados na fundação (Android)

- **Hilt 2.61** embute um `kotlin-metadata-jvm` que só lê metadados até o Kotlin 2.4; o convention plugin `mfp.android.hilt` força `kotlin-metadata-jvm` 2.5.0. Remover quando o Hilt suportar o Kotlin 2.5 nativamente.
- **`compileSdk` 37.1** é exigido pelos AARs atuais do AndroidX (Compose do BOM 2026.12.00, `hilt-navigation-compose` 1.4); `targetSdk` 37 está em aberto (ver `03-arquitetura/02-por-componente/app-android`).
- DTOs de `:core:contracts` e `MFPContracts` são escritos à mão até existir o gerador a partir de `codigo/contratos` (ADR-0018).

## Alternativas consideradas

| Opção | Prós | Contras | Motivo |
|---|---|---|---|
| **Módulo único por app** (pastas por feature) | Build simples; zero configuração | Regras de dependência só por convenção; build incremental pior; um domínio novo toca o módulo de todos | Não atende ao pedido de multi-módulo nem a regras verificáveis |
| **Camadas horizontais globais** (`:domain`, `:data`, `:ui` para o app inteiro) | Poucos módulos; separação técnica clara | Domínios acoplados dentro de cada camada; mudança vertical (uma funcionalidade) toca 3 módulos; não escala por domínio | Rejeitada: o eixo de crescimento do produto é o domínio |
| **Módulo por camada dentro de cada domínio** (`:feature:x:domain`, `:feature:x:data`, `:feature:x:ui`) | Regras 1–2 garantidas pelo compilador | Triplica os módulos (~27 só de domínio); configuração e tempo de sync maiores | Adiada: as regras 1–2 são verificadas por teste de arquitetura; dividir um domínio específico se ele crescer |
| **Kotlin Multiplatform** (domínio/dados compartilhados com o iOS) | Uma implementação de regras e cliente HTTP | Fere o espírito da invariante "iOS em Swift" se a lógica do app iOS vier de Kotlin; curva de aprendizado; já adiado no ADR-0022 | Continua adiado; Ktor + `kotlinx.serialization` mantêm a porta aberta |
| **Retrofit + OkHttp** (em vez de Ktor) | Muito maduro e conhecido | Anotações/reflexão; menos alinhado a coroutines/`kotlinx.serialization`; não é multiplataforma | Ktor escolhido (Kotlin-first, coroutines nativas, engine OkHttp mantém o transporte maduro) |
| **Koin ou DI manual** (em vez de Hilt) | Koin: sem geração de código, setup rápido. Manual: zero dependência | Koin: grafo validado só em runtime. Manual: muito código de cola com ~20 módulos e ViewModels | Hilt: grafo verificado em compilação e integração com ViewModel/Navigation |
| **Navigation Compose 2** (em vez de Navigation 3) | Mais documentação existente | Back stack opaco; integração com cenas adaptativas (list-detail) mais trabalhosa | Navigation 3: back stack como estado do app, combina com destinos declarados como contrato em `core:navigation` e com ADR-0028 |
| **Tuist ou XcodeGen** (iOS) | Projeto Xcode gerado; módulos como frameworks | Ferramenta extra a fixar no CI; arquivo de projeto deixa de ser a fonte | Os **módulos** continuam pacotes SwiftPM locais (sem gerador). **Revisado na fundação:** o XcodeGen foi adotado só para gerar o projeto do app target (item 6); o Tuist segue descartado |
| **CocoaPods / frameworks manuais** | — | Em fim de vida / muita configuração manual | Descartadas |

## Consequências

- (+) Domínio novo = módulo novo nas duas plataformas, seguindo a [receita](../09-modulos-e-camadas/README.md#6-receita-criar-um-novo-módulo-de-domínio), sem tocar outros domínios (só a composição no app).
- (+) Mesmo vocabulário de módulos e camadas em Android, iOS e `web-app` (ADR-0032).
- (+) Build incremental e testes por módulo mais rápidos; times podem assumir domínios no futuro.
- (−) Mais arquivos de build (um `build.gradle.kts`/target por módulo); mitigado por convention plugins e por um `Package.swift` por eixo.
- (−) Navegação entre domínios exige contrato explícito em `core:navigation` (ex.: `home` abrir `recipes`), em vez de chamada direta.
- (−) Testes de arquitetura passam a ser parte obrigatória do portão G1 ([`06-qualidade/estrategia-de-testes`](../../../06-qualidade/estrategia-de-testes/README.md)).
- ADR-0026 citava o módulo de design system do Android como `ui/designsystem`; o nome passa a ser `:core:designsystem` (iOS `MFPDesignSystem` e web `@mfp/ui` não mudam).
- Componentes: arquitetura interna em `03-arquitetura/02-por-componente/app-android` e `app-ios`; código em `codigo/apps/app-android` e `codigo/apps/app-ios`; RNF verificáveis em [`manutenibilidade`](../../../02-requisitos-nao-funcionais/01-sistema/manutenibilidade/README.md) (RNF-MANUT-010 a 013).

## Perguntas em aberto

1. ~~Ferramenta do teste de arquitetura no Android: Konsist ou checagem própria de dependências Gradle (ou as duas)?~~ **Respondida na fundação (2026-12-07):** task Gradle própria `verifyArchitecture` (Konsist 0.18 não suporta Kotlin 2.5). Reavaliar Konsist quando suportar a versão do Kotlin em uso.
2. Quando um domínio crescer muito (ex.: `assistant`), dividi-lo em módulos por camada? Gatilho proposto: > ~15 mil linhas ou build do módulo > 60 s.
3. Swift tools-version 6.2 (mínimo local) × toolchain 6.4.3 (CI): o CI deve compilar também com 6.2 para garantir que o desenvolvimento local continue possível, ou só com 6.4.3? Quando atualizar as máquinas e subir os manifestos para 6.4?
4. JDK: fixar o toolchain Gradle em 17 (mínimo do AGP) ou 21? A máquina local tem JDK 18 (o build da fundação passou com ele; o bytecode é Java 17).
5. Quando o Hilt suportar o Kotlin 2.5 nativamente, remover o contorno do item 7; `targetSdk` 37 já no MVP?
