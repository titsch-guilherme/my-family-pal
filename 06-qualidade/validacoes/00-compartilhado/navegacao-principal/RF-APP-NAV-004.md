---
id: VAL-RF-APP-NAV-004
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-NAV-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-17
---

# Validação — RF-APP-NAV-004 Destino atual visível e anunciado

Requisito: [RF-APP-NAV-004](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario/README.md#rf-app-nav-004--destino-atual-visível-e-anunciado) · capacidade `navegacao-principal` · matriz: [RF-APP-NAV-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-APP-NAV-004` | `76ff0a5b0ba2a395` | E3 |
| Cenário | `Destino atual destacado` | `e30a1da7204f1d9f` | E3 |
| Cenário | `Leitor de tela` | `b6026d789d82584e` | E3 |
| Cenário | `Teclado no navegador` | `ccddf52c44a3464b` | E3 |
| Cenário | `Fonte grande` | `b71e28e150e96ca7` | E3 |
| RN | `RN-APP-NAV-012` | `2abf0201d7836dfe` | E3 |
| Tela | `compartilhado/NavegacaoPrincipal` | `43a5408964662dd9` | E9 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E5 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E3 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E3 |
| Componente | `Button` | `14619664fcc3d575` | E3 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E5 |
| Componente | `Chip` | `e8dd6477845bc4e8` | E9 |
| Componente | `IconButton` | `9f61e15a74322502` | E3 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E3 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E9 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E9 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E3 |
| Componente | `Sheet` | `3bc0c698c67722db` | E5 |
| Componente | `Snackbar` | `40edabe787a2d1cc` | E3 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E3 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E3 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-NAV-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C04 Fonte grande | web | mockado (Chromium, zoom de 200%) | `codigo/apps/web-app/tooling/check-keyboard.mjs` | Local (Chromium) | E7 | passou |
| C04 Fonte grande | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/roteiro-de-captura.json` | Local (Chromium) | E7 | passou |
| C01 Destino atual destacado | and | unidade | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpNavigationSuiteTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C01 Destino atual destacado | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E7 | passou |
| C02 Leitor de tela | and | unidade | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpNavigationSuiteTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C02 Leitor de tela | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E7 | passou |
| C04 Fonte grande | and | unidade | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpNavigationSuiteTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C03 Teclado no navegador | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E7 | passou |
| C03 Teclado no navegador | and | — | N/A — cenário do teclado no navegador (web-app) | — | E4 | passou |
| C03 Teclado no navegador | ios | — | N/A — cenário do teclado no navegador (web-app) | — | E4 | passou |
| C01 Destino atual destacado | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPDesignSystemTests/TabBarLookTests.swift` | Local (swift test, macOS) | E9 | passou |
| C02 Leitor de tela | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPDesignSystemTests/TabBarLookTests.swift` | Local (swift test, macOS) | E9 | passou |
| C02 Leitor de tela | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/NavigationUITests.swift` | Local (Xcode, simulador de iPhone) | E9 | passou |
| C04 Fonte grande | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPDesignSystemTests/TabBarLookTests.swift` | Local (swift test, macOS) | E9 | passou |
| C04 Fonte grande | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/NavigationUITests.swift` | Local (Xcode, simulador de iPhone) | E9 | passou |
| C02 Leitor de tela | and | mockado (app mock inteiro na JVM: Robolectric + Compose, adaptadores em memória) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/MainFlowMockedTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C04 Fonte grande | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/roteiro-de-captura.json` | Local (JVM, Gradle) | E8 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `d7a7c448` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E2 | 2026-12-12 | `14f79b35` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E3 | 2026-12-12 | `b59e1748` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E4 | 2026-12-12 | `338c0cf8` | Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS) | passou | PR titsch-guilherme/my-family-pal#48; suítes do 00 todas verdes (Android 246 + Maestro 10, iOS 42 + 87 + Maestro 10, web 86 + 60 + 28 + 25); anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E5 | 2026-12-17 | `b802ca6c` | Local macOS: Vitest e Chromium, Gradle JVM (Android) e swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#256; web 620 testes, Android 581, iOS 359 (86 + 168 + 92 + 13 de captura); nenhuma falha |
| E6 | 2026-12-17 | `3b5b1945` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: `check-keyboard.mjs` com zoom de 200%; captura `nav-fonte-grande` |
| E7 | 2026-12-17 | `1833398ad` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: shell 80, família 158, metas 104, alimentos 129, treinos 164, receitas 31, ui-web 84 e navegação 44 testes; `check-keyboard.mjs` com 16 conferências; 28 capturas comparadas, todas acima de 95% |
| E8 | 2026-12-17 | `c851fd8da` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#265; Android unit-jvm neste SHA: módulo 00 com 903 testes e 01 com 1834; módulo 03 com 492 no SHA a7b700224, nenhuma falha; capturas Roborazzi refeitas, inclusive as escuras, e comparadas |
| E9 | 2026-12-17 | `44f1de305` | Local macOS: Xcode, simulador de iPhone e swift test | passou | PR titsch-guilherme/my-family-pal#266; testes de interface do teclado, da folha e da navegação, telas hospedadas e swift test dos pacotes |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-12 | validação inicial | C01, C02, C03, C04 | — | E3 |
| V2 | 2026-12-12 | Tela `compartilhado/NavegacaoPrincipal` 0902a098→6c0eaae2 | C01, C02, C03, C04 | — | E4 |
| V3 | 2026-12-16 | Tela `compartilhado/NavegacaoPrincipal` 6c0eaae2→5bd0f43f; Componente `ActionDock` 8b6041c4→d67f7589; Componente `Checkbox` novo; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→3bc0c698 | C01, C02, C03, C04 | — | E5 |
| V4 | 2026-12-17 | só web: Tela `compartilhado/NavegacaoPrincipal` 5bd0f43f→43a54089; Componente `Chip` novo; Componente `NavigationRail` 4feab192→6018bfc4; Componente `ProgressBar` novo | C01, C02, C03, C04 | — | E7 |
| V5 | 2026-12-17 | só and: Tela `compartilhado/NavegacaoPrincipal` falta em and, ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `ProgressBar` falta em and, ios | C01, C02, C03, C04 | — | E8 |
| V6 | 2026-12-17 | só ios: Tela `compartilhado/NavegacaoPrincipal` falta em ios; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `ProgressBar` falta em ios | C01, C02, C03, C04 | — | E9 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
