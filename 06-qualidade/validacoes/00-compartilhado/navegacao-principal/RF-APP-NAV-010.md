---
id: VAL-RF-APP-NAV-010
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-NAV-010
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-APP-NAV-010 Ordem dos destinos configurável e item "Mais"

Requisito: [RF-APP-NAV-010](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario/README.md#rf-app-nav-010--ordem-dos-destinos-configurável-e-item-mais) · capacidade `navegacao-principal` · matriz: [RF-APP-NAV-010](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-APP-NAV-010` | `c19f3a2794f44f15` | E2 |
| Cenário | `Reordenar os destinos (decidido em 2026-12-10, APP-P-07)` | `385106fae6b48cbf` | E2 |
| Cenário | `Início fica fixo na primeira posição (decidido em 2026-12-10, APP-P-07)` | `70fb6686223f6a03` | E2 |
| Cenário | `Mais de cinco destinos na barra` | `880e0a00a51142b6` | E2 |
| Cenário | `Cinco destinos ou menos` | `60856af1c360f8b5` | E2 |
| Cenário | `Destino atual dentro de "Mais"` | `2536f4ca1766b2df` | E2 |
| Cenário | `Gaveta mostra todos (decidido em 2026-12-10, APP-P-08)` | `b23054f95828a7da` | E2 |
| Cenário | `Restaurar a ordem padrão` | `05708024f5c2683a` | E2 |
| Cenário | `A ordem é de cada membro` | `1093850e8902a914` | E2 |
| RN | `RN-APP-NAV-001` | `ed793803da8316fa` | E2 |
| RN | `RN-APP-NAV-002` | `73402bc0b4462379` | E2 |
| RN | `RN-APP-NAV-013` | `cb8054b35b19df22` | E2 |
| Tela | `compartilhado/NavegacaoPrincipal` | `c80090f4133ecc44` | E15 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E4 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E4 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E15 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E10 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E10 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 |
| Componente | `Sheet` | `3bc0c698c67722db` | E4 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E15 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-NAV-010` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Reordenar os destinos (decidido em 2026-12-10, APP-P-07) | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C01 Reordenar os destinos (decidido em 2026-12-10, APP-P-07) | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/DestinationsTests.swift` | Local (swift test, macOS) | E16 | passou |
| C01 Reordenar os destinos (decidido em 2026-12-10, APP-P-07) | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E14 | passou |
| C01 Reordenar os destinos (decidido em 2026-12-10, APP-P-07) | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E14 | passou |
| C02 Início fica fixo na primeira posição (decidido em 2026-12-10, APP-P-07) | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C02 Início fica fixo na primeira posição (decidido em 2026-12-10, APP-P-07) | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/DestinationsTests.swift` | Local (swift test, macOS) | E16 | passou |
| C02 Início fica fixo na primeira posição (decidido em 2026-12-10, APP-P-07) | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E14 | passou |
| C03 Mais de cinco destinos na barra | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C03 Mais de cinco destinos na barra | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/DestinationsTests.swift` | Local (swift test, macOS) | E16 | passou |
| C04 Cinco destinos ou menos | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C04 Cinco destinos ou menos | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/DestinationsTests.swift` | Local (swift test, macOS) | E16 | passou |
| C04 Cinco destinos ou menos | web | unidade | `codigo/pacotes/web-navigation/tests/destinations.test.ts` | Local (Vitest) | E14 | passou |
| C06 Gaveta mostra todos (decidido em 2026-12-10, APP-P-08) | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C06 Gaveta mostra todos (decidido em 2026-12-10, APP-P-08) | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/DestinationsTests.swift` | Local (swift test, macOS) | E16 | passou |
| C07 Restaurar a ordem padrão | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E14 | passou |
| C08 A ordem é de cada membro | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E14 | passou |
| C03 Mais de cinco destinos na barra | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E14 | passou |
| C03 Mais de cinco destinos na barra | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E14 | passou |
| C05 Destino atual dentro de "Mais" | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C05 Destino atual dentro de "Mais" | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E16 | passou |
| C05 Destino atual dentro de "Mais" | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E14 | passou |
| C06 Gaveta mostra todos (decidido em 2026-12-10, APP-P-08) | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E14 | passou |
| C06 Gaveta mostra todos (decidido em 2026-12-10, APP-P-08) | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E14 | passou |
| C07 Restaurar a ordem padrão | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C07 Restaurar a ordem padrão | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E16 | passou |
| C07 Restaurar a ordem padrão | ios | mockado (app montado, adaptadores em memória, no simulador) | `codigo/apps/app-ios/MyFamilyPalMockTests/HomeShortcutsScreenTests.swift` | Local (Xcode, simulador de iPhone) | E16 | passou |
| C08 A ordem é de cada membro | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C08 A ordem é de cada membro | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E16 | passou |
| C01 Reordenar os destinos (decidido em 2026-12-10, APP-P-07) | and | mockado (app mock inteiro na JVM: Robolectric + Compose, adaptadores em memória) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/MainFlowMockedTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C01 Reordenar os destinos (decidido em 2026-12-10, APP-P-07) | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/app/src/test/kotlin/com/myfamilypal/app/ui/CustomizeNavigationReorderTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C01 Reordenar os destinos (decidido em 2026-12-10, APP-P-07) | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/NavigationUITests.swift` | Local (Xcode, simulador de iPhone) | E16 | passou |
| C01 Reordenar os destinos (decidido em 2026-12-10, APP-P-07) | ios | mockado (app Mock, tela hospedada) | `codigo/apps/app-ios/MyFamilyPalMockTests/NavigationSnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E16 | passou |
| C01 Reordenar os destinos (decidido em 2026-12-10, APP-P-07) | ios | mockado (app montado, adaptadores em memória, no simulador) | `codigo/apps/app-ios/MyFamilyPalMockTests/HomeShortcutsScreenTests.swift` | Local (Xcode, simulador de iPhone) | E16 | passou |
| C03 Mais de cinco destinos na barra | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/MoreDestinationsMockedTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C03 Mais de cinco destinos na barra | ios | mockado (app Mock, tela hospedada) | `codigo/apps/app-ios/MyFamilyPalMockTests/MoreDestinationsScreenTests.swift` | Local (Xcode, simulador de iPhone) | E16 | passou |
| C05 Destino atual dentro de "Mais" | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/MoreDestinationsMockedTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C05 Destino atual dentro de "Mais" | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/roteiro-de-captura.json` | Local (JVM, Gradle) | E13 | passou |
| C05 Destino atual dentro de "Mais" | ios | mockado (app Mock, tela hospedada) | `codigo/apps/app-ios/MyFamilyPalMockTests/MoreDestinationsScreenTests.swift` | Local (Xcode, simulador de iPhone) | E16 | passou |
| C05 Destino atual dentro de "Mais" | ios | mockado (app Mock, tela hospedada) | `codigo/apps/app-ios/MyFamilyPalMockTests/NavigationSnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E16 | passou |
| C06 Gaveta mostra todos (decidido em 2026-12-10, APP-P-08) | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/MoreDestinationsMockedTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C06 Gaveta mostra todos (decidido em 2026-12-10, APP-P-08) | ios | mockado (app Mock, tela hospedada) | `codigo/apps/app-ios/MyFamilyPalMockTests/MoreDestinationsScreenTests.swift` | Local (Xcode, simulador de iPhone) | E16 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `d7a7c448` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E2 | 2026-12-12 | `14f79b35` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E3 | 2026-12-12 | `338c0cf8` | Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS) | passou | PR titsch-guilherme/my-family-pal#48; suítes do 00 todas verdes (Android 246 + Maestro 10, iOS 42 + 87 + Maestro 10, web 86 + 60 + 28 + 25); anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E4 | 2026-12-17 | `b802ca6c` | Local macOS: Vitest e Chromium, Gradle JVM (Android) e swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#256; web 620 testes, Android 581, iOS 359 (86 + 168 + 92 + 13 de captura); nenhuma falha |
| E5 | 2026-12-17 | `3b5b1945` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: shell 79 testes, com a confirmação "Ordem da navegação salva" |
| E6 | 2026-12-17 | `1833398ad` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: shell 80, família 158, metas 104, alimentos 129, treinos 164, receitas 31, ui-web 84 e navegação 44 testes; `check-keyboard.mjs` com 16 conferências; 28 capturas comparadas, todas acima de 95% |
| E7 | 2026-12-17 | `c851fd8da` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#265; Android unit-jvm neste SHA: módulo 00 com 903 testes e 01 com 1834; módulo 03 com 492 no SHA a7b700224, nenhuma falha; capturas Roborazzi refeitas, inclusive as escuras, e comparadas |
| E8 | 2026-12-18 | `be9b39bcd` | Local macOS: Vitest e Chromium | passou | [PR 334](https://github.com/titsch-guilherme/my-family-pal/pull/334); web: shell 133, família 178, ui-web 90, navegação 53 e teclado 16 testes; capturas `nav-*` do web a 100% com "Personalizar navegação" dentro de Preferências (DIV-331, DEC-761) |
| E9 | 2026-12-18 | `7b10e0347` | Local macOS: Vitest e Chromium | passou | [PR 334](https://github.com/titsch-guilherme/my-family-pal/pull/334); depois da main com o PR 335: web shell 133, família 178, teclado 16; capturas `nav-*` do web de novo a 95% ou mais, com a zona de perigo e a entrada Preferências do dependente (DIV-331, DEC-761) |
| E10 | 2026-12-18 | `4624cac65` | Local macOS: Xcode, simulador de iPhone e swift test | passou | PR titsch-guilherme/my-family-pal#266; iPhone depois de trazer a main: Core 102, Família 216, capturas do 00 47 e do 02 81, Treinos 172; interface e telas hospedadas da navegação |
| E11 | 2026-12-18 | `f166f3090` | Local (JVM, Gradle) no Mac (Robolectric e Roborazzi) | passou | [PR 354](https://github.com/titsch-guilherme/my-family-pal/pull/354); Android: Personalizar navegação agora abre de dentro de Preferências (IDF-P-25); JVM do Android: 2148 testes passando |
| E12 | 2026-12-19 | `f7bfd8f85` | Local macOS: swift test, xcodebuild no simulador iPhone 18 Pro Max e Maestro | passou | PR titsch-guilherme/my-family-pal#355 depois de trazer a main com o PR 354; iPhone: Core 112, Família 228, Metas 92 e Conta 30 testes; capturas do 00 (47) e do 01 (120) refeitas e comparadas, todas as telas deste PR acima de 95%; interface `NavigationUITests` 8 de 8; jornadas do Maestro no iPhone contra dev: 00 (1 de 1, abrindo Personalizar navegação por Preferências) e 01 (4 de 4) |
| E13 | 2026-12-31 | `b8e0004d3e` | Local Linux (nuvem): Gradle, suíte JVM do app Android (Robolectric e Roborazzi) | passou | [PR 1091](https://github.com/titsch-guilherme/my-family-pal/pull/1091); Android: o arrasto, o foco do TalkBack e a ordem ainda não salva (DIV-2670 a 2672); capturas de Personalizar navegação e das Preferências refeitas, acima de 95% |
| E14 | 2026-12-31 | `b8e0004d3e` | Local Linux (nuvem): Vitest | passou | [PR 1091](https://github.com/titsch-guilherme/my-family-pal/pull/1091), que não muda o web; shell 223 testes e web-navigation 86, sem falha |
| E15 | 2026-12-31 | `b8e0004d3e` | Local (Xcode, simulador de iPhone 18 Pro, iOS 27.2, MacBook Air) | passou | [PR 1091](https://github.com/titsch-guilherme/my-family-pal/pull/1091), que não muda o iPhone; AppRouterTests, DestinationsTests, NavigationSnapshotTests, MoreDestinationsScreenTests e NavigationUITests, sem falha nem pulado; capturas não comparadas de novo com o protótipo |
| E16 | 2027-01-01 | `a4d4db8486` | Local (swift test e simulador de iPhone, MacBook Air) | passou | [PR 1221](https://github.com/titsch-guilherme/my-family-pal/pull/1221), iPhone: a ordem escolhida igual à padrão vai como lista, e só "Restaurar padrão" manda o vazio; HomeShortcutsScreenTests e o Core no simulador (89); Core 214 no macOS |
| E17 | 2027-01-01 | `a4d4db8486` | dev (Maestro, simulador de iPhone) | passou | [PR 1221](https://github.com/titsch-guilherme/my-family-pal/pull/1221); jornada 00/01 do iPhone, com o app de dev desse commit, o do lote `lote/ios-2027-01-01-11` |
| E18 | 2027-01-01 | `427a0c97ae` | Local (swift test e simulador de iPhone, MacBook Air) | passou | [PR 1221](https://github.com/titsch-guilherme/my-family-pal/pull/1221) com a main trazida; Core 213 e 89 no simulador, sem falha, e as capturas dos módulos 00 (88) e 01 (190) rodadas de novo; o código do app deste PR é o mesmo de `a4d4db8486` |
| E19 | 2027-01-01 | `427a0c97ae` | dev (Maestro, simulador de iPhone) | passou | [PR 1221](https://github.com/titsch-guilherme/my-family-pal/pull/1221) com a main trazida; jornada 00/01 do iPhone, com o app de dev desse commit |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-12 | validação inicial | C01, C02, C03, C04, C05, C06, C07, C08 | — | E2 |
| V2 | 2026-12-12 | Tela `compartilhado/NavegacaoPrincipal` 0902a098→6c0eaae2 | C01, C02, C03, C04, C05, C06, C07, C08 | — | E3 |
| V3 | 2026-12-16 | Tela `compartilhado/NavegacaoPrincipal` 6c0eaae2→5bd0f43f; Componente `ActionDock` 8b6041c4→d67f7589; Componente `Checkbox` novo; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→3bc0c698 | C01, C02, C03, C04, C05, C06, C07, C08 | — | E4 |
| V4 | 2026-12-17 | só web: Tela `compartilhado/NavegacaoPrincipal` 5bd0f43f→43a54089; Componente `Chip` novo; Componente `NavigationRail` 4feab192→6018bfc4; Componente `ProgressBar` novo | C01, C02, C03, C04, C05, C06, C07, C08 | — | E6 |
| V5 | 2026-12-17 | só and: Tela `compartilhado/NavegacaoPrincipal` falta em and, ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `ProgressBar` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08 | — | E7 |
| V6 | 2026-12-18 | só web: Tela `compartilhado/NavegacaoPrincipal` 43a54089→2660f4a6; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `ProgressBar` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08 | — | E8 |
| V7 | 2026-12-18 | só web: Tela `compartilhado/NavegacaoPrincipal` 2660f4a6→716e1995; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `ProgressBar` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08 | — | E9 |
| V8 | 2026-12-18 | só ios: Tela `compartilhado/NavegacaoPrincipal` falta em and, ios; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `ProgressBar` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08 | — | E10 |
| V9 | 2026-12-18 | só and: Tela `compartilhado/NavegacaoPrincipal` falta em and | C01, C02, C03, C04, C05, C06, C07, C08 | — | E11 |
| V10 | 2026-12-31 | só and: Tela `compartilhado/NavegacaoPrincipal` 716e1995→c80090f4; Componente `Chip` e8dd6477→7b4bc821; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03, C04, C05, C06, C07, C08 | — | E13 |
| V11 | 2026-12-31 | só web: Tela `compartilhado/NavegacaoPrincipal` falta em ios, web; Componente `Chip` falta em ios, web; Componente `Snackbar` falta em ios, web | C01, C02, C03, C04, C05, C06, C07, C08 | — | E14 |
| V12 | 2026-12-31 | só ios: Tela `compartilhado/NavegacaoPrincipal` falta em ios; Componente `Chip` falta em ios; Componente `Snackbar` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08 | — | E15 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
