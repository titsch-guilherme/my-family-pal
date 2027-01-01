---
id: VAL-RF-SAU-EXECUCAO-015
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: []
rf: RF-SAU-EXECUCAO-015
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-SAU-EXECUCAO-015 Treino em andamento à vista nas telas principais

Requisito: [RF-SAU-EXECUCAO-015](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-015--treino-em-andamento-à-vista-nas-telas-principais) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-015](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-015` | `01168bdd51de4939` | E1 |
| Cenário | `Cartão Continuar` | `bb6a609675da4665` | E1 |
| Cenário | `Onde não aparece` | `6af304f292a48be9` | E1 |
| Cenário | `Descanso correndo` | `b3a67878a18ddaf3` | E1 |
| Cenário | `Pausado` | `7ab237cb96bef09c` | E1 |
| Cenário | `Tela larga` | `ad0485f10249bb2e` | E1 |
| Cenário | `Sessão de outro membro` | `46eb3984ba3436d1` | E1 |
| Cenário | `Leitor de tela` | `e1afa37463292873` | E1 |
| Cenário | `Aviso com o cartão na tela` | `bf33b562115649cb` | E15 |
| Cenário | `Letra grande` | `41cd4cc432631e9f` | E15 |
| Contrato | `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` | `5b6e9f6198de7523` | E12 |
| Tela | `saude-e-exercicios/Objetivos` | `e2bbf301696c3fd3` | E15 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E1 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E1 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E1 |
| Componente | `Field` | `d52ff7b13a7cc200` | E1 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E1 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E1 |
| Componente | `SessionBar` | `87ae3ed87370c64b` | E15 |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E2 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-015` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Cartão Continuar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-015.test.tsx` | Local (Vitest) | E14 | passou |
| C01 Cartão Continuar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E14 | passou |
| C01 Cartão Continuar | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E14 | passou |
| C01 Cartão Continuar | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao015Test.kt` | Local (JVM, Gradle) | E13 | passou |
| C01 Cartão Continuar | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpSessionBarTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C01 Cartão Continuar | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/NavigationSectionsMockedTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C01 Cartão Continuar | and | screenshot (Roborazzi) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/capturas/GoalsScreenshotTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C01 Cartão Continuar | ios | unidade (roteador) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E15 | passou |
| C01 Cartão Continuar | ios | mockado (modelo do cartão, repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao015Tests.swift` | Local (swift test, macOS) | E15 | passou |
| C01 Cartão Continuar | ios | mockado (app Mock inteiro) | `codigo/apps/app-ios/MyFamilyPalMockTests/NavigationSnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E15 | passou |
| C01 Cartão Continuar | ios | screenshot (comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/GoalsSnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E15 | passou |
| C02 Onde não aparece | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-015.test.tsx` | Local (Vitest) | E14 | passou |
| C02 Onde não aparece | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E14 | passou |
| C02 Onde não aparece | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao015Test.kt` | Local (JVM, Gradle) | E13 | passou |
| C02 Onde não aparece | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/NavigationSectionsMockedTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C02 Onde não aparece | ios | unidade (roteador) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E15 | passou |
| C02 Onde não aparece | ios | mockado (modelo do cartão, repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao015Tests.swift` | Local (swift test, macOS) | E15 | passou |
| C03 Descanso correndo | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-015.test.tsx` | Local (Vitest) | E14 | passou |
| C03 Descanso correndo | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E14 | passou |
| C03 Descanso correndo | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao015Test.kt` | Local (JVM, Gradle) | E13 | passou |
| C03 Descanso correndo | and | screenshot (Roborazzi) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/capturas/GoalsScreenshotTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C03 Descanso correndo | ios | mockado (modelo do cartão, repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao015Tests.swift` | Local (swift test, macOS) | E15 | passou |
| C03 Descanso correndo | ios | screenshot (comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/GoalsSnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E15 | passou |
| C04 Pausado | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-015.test.tsx` | Local (Vitest) | E14 | passou |
| C04 Pausado | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao015Test.kt` | Local (JVM, Gradle) | E13 | passou |
| C04 Pausado | ios | mockado (modelo do cartão, repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao015Tests.swift` | Local (swift test, macOS) | E15 | passou |
| C05 Tela larga | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E14 | passou |
| C05 Tela larga | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E14 | passou |
| C05 Tela larga | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpSessionBarTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C05 Tela larga | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/NavigationSectionsMockedTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C05 Tela larga | and | screenshot (Roborazzi) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/capturas/GoalsScreenshotTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C05 Tela larga | ios | mockado (app Mock inteiro) | `codigo/apps/app-ios/MyFamilyPalMockTests/NavigationSnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E15 | passou |
| C05 Tela larga | ios | screenshot (comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/GoalsSnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E15 | passou |
| C06 Sessão de outro membro | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-015.test.tsx` | Local (Vitest) | E14 | passou |
| C06 Sessão de outro membro | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao015Test.kt` | Local (JVM, Gradle) | E13 | passou |
| C06 Sessão de outro membro | ios | mockado (modelo do cartão, repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao015Tests.swift` | Local (swift test, macOS) | E15 | passou |
| C07 Leitor de tela | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-015.test.tsx` | Local (Vitest) | E14 | passou |
| C07 Leitor de tela | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao015Test.kt` | Local (JVM, Gradle) | E13 | passou |
| C07 Leitor de tela | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpSessionBarTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C07 Leitor de tela | ios | mockado (modelo do cartão, repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao015Tests.swift` | Local (swift test, macOS) | E15 | passou |
| C08 Aviso com o cartão na tela | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/NoticeAboveDockTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C08 Aviso com o cartão na tela | and | screenshot (Roborazzi, comparado ao protótipo) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/capturas/GoalsScreenshotTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C08 Aviso com o cartão na tela | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/NoticeAboveDockTests.swift` | Local (swift test, macOS) | E15 | passou |
| C08 Aviso com o cartão na tela | ios | screenshot (swift-snapshot-testing, comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/GoalsSnapshotTests.swift` | Local (simulador iPhone 18 Pro Max) | E15 | passou |
| C08 Aviso com o cartão na tela | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E14 | passou |
| C08 Aviso com o cartão na tela | web | screenshot (Chromium, comparado ao protótipo) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E14 | passou |
| C09 Letra grande | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpSessionBarTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C09 Letra grande | and | screenshot (Roborazzi) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/capturas/GoalsScreenshotTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C09 Letra grande | ios | mockado (componente real, SwiftUI) | `codigo/apps/app-ios/Packages/Core/Tests/MFPDesignSystemTests/SessionBarLayoutTests.swift` | Local (swift test, macOS) | E15 | passou |
| C09 Letra grande | ios | screenshot (swift-snapshot-testing) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/GoalsSnapshotTests.swift` | Local (simulador iPhone 18 Pro Max) | E15 | passou |
| C09 Letra grande | web | — | N/A — só nos apps, como na tabela de casos de teste | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-23 | `da03318d4` | Local Linux (nuvem): Vitest (web-app: workouts 310, shell 138, ui-web 94, web-navigation 56), teclado 16 e capturas no Chromium | passou | branch `claude/cartao-continuar` (TRE-04, cartão Continuar no web); [PR 441](https://github.com/titsch-guilherme/my-family-pal/pull/441) |
| E2 | 2026-12-24 | `e58a3fcd4` | Local Linux (nuvem): Vitest (web-app: workouts 316, shell 150, ui-web 119, web-navigation 60), teclado 16 e capturas no Chromium | passou | [PR 441](https://github.com/titsch-guilherme/my-family-pal/pull/441), com a main de 2026-12-24 |
| E3 | 2026-12-24 | `657179fcf` | Local Linux (nuvem), JVM/Gradle: suíte do 03 (811) e do 00 com o app (1307); 6 capturas Roborazzi de Objetivos, de 98,7% a 99,2% do protótipo | passou | [PR 545](https://github.com/titsch-guilherme/my-family-pal/pull/545), só o Android |
| E4 | 2026-12-25 | `750860444` | Local Linux (nuvem), com a main de 2026-12-25: JVM/Gradle (suíte do 03 827, do 00 com o app 1333), 6 capturas Roborazzi de 98,7% a 99,2%; Vitest do web-app (workouts 400, shell 156). As capturas do web não foram refeitas (seguem na E2): o contrato só mudou o máximo de `durationSeconds`, que o cartão não mostra | passou | [PR 545](https://github.com/titsch-guilherme/my-family-pal/pull/545) |
| E5 | 2026-12-27 | `187c3d2f1` | Local Linux (nuvem), com a rodada da Saúde no Android (PR 894) e a main de 2026-12-26: JVM/Gradle (suíte do 03 1087, do 00 com o app 1643) e capturas Roborazzi | passou | [PR 545](https://github.com/titsch-guilherme/my-family-pal/pull/545), só o Android |
| E6 | 2026-12-26 | `6fb0b01a5` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 849](https://github.com/titsch-guilherme/my-family-pal/pull/849); app-ios: Core 133, Workouts 275, Goals 105, capturas do 03 94, Core no simulador 32 (em `30b13336e`, mesmo código do app), e o teste do cartão no app inteiro |
| E7 | 2026-12-26 | `6fb0b01a5` | CI ci-web-app (Vitest) | passou | [run 51921964648](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51921964648), no PR 849, que não muda o web |
| E8 | 2026-12-26 | `c264e6cc60` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 849](https://github.com/titsch-guilherme/my-family-pal/pull/849), depois da revisão (o cartão entra por um `ViewModifier`); app-ios: Core 133, Workouts 275, Goals 105, capturas do 03 94, Core no simulador 32 e o cartão no app inteiro |
| E9 | 2026-12-30 | `610699a451` | Local (Vitest e capturas no Chromium) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: web-app: workouts 506, goals 180, ui-web 138, shell 223 (este em `dac0866f1f`, com o mesmo código do web), sem falha; capturas refeitas em `2cde7b2646` e, na tela `treinos-plano-visao-geral`, em `fc0be0b754`, em 97% ou mais; o código dessas telas não mudou até `610699a451` |
| E10 | 2026-12-30 | `610699a451` | Local (JVM, Gradle e capturas Roborazzi) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-android: app inteiro (variante `mock`), 4.226 testes, com `NavigationSectionsMockedTest`, e suíte do 03, 1.219, sem falha; capturas refeitas no PR 1008 |
| E11 | 2026-12-30 | `610699a451` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-ios: Core 197, Workouts 623, Goals 204 e capturas do 03 138 testes, sem falha. No app Mock inteiro, o teste do cartão (C01 e C05) passou; a suíte teve 63 testes e 2 falhas, as duas do módulo 00 em "Adicionar membro" deitado com teclado (DIV-1981) |
| E12 | 2026-12-30 | `889289dc3e` | Local (Vitest, nuvem) | passou | [PR 1051](https://github.com/titsch-guilherme/my-family-pal/pull/1051), que já tem o PR 1046 (DIV-2349): web-app shell 223; workouts 507 em `d3ecf846f2`, no PR 1046; até aqui só mudou o teste do RF-SAU-EXECUCAO-008 |
| E13 | 2027-01-01 | `f2e5d35cfb` | Local (JVM, Gradle, nuvem) | passou | [PR 1159](https://github.com/titsch-guilherme/my-family-pal/pull/1159); app-android: treinos, objetivos e design system 1569, sem falha; rodada r45 do 03 no Android; capturas das telas refeitas e comparadas com o protótipo |
| E14 | 2027-01-01 | `6dbf0960b9` | Local (Vitest e Chromium, nuvem) | passou | [PR 1159](https://github.com/titsch-guilherme/my-family-pal/pull/1159); web: treinos 518, objetivos 195, ui-web 144 e shell 252, sem falha; rodada r45 do 03 no web; capturas das telas refeitas em `200426cdf5` e comparadas com o protótipo |
| E15 | 2027-01-01 | `c3a70b084d` | Local (swift test no macOS; simuladores de iPhone) | passou | [PR 1159](https://github.com/titsch-guilherme/my-family-pal/pull/1159); app-ios: Core 208, Treinos 645 e Objetivos 215 em `68059fd62b`, capturas do 03 146, sem falha; app Mock 83 em `68059fd62b`, e o teste da busca deitada (C13 do RF-SAU-EXECUCAO-005) sozinho em `c3a70b084d`, sem falha; rodada r45 do 03 no iPhone; busca deitada também conferida à mão no simulador; o código do app é o mesmo nos dois SHAs |
| E16 | 2027-01-01 | `68059fd62b` | Dev (Maestro, simuladores de iPhone) | passou | [PR 1159](https://github.com/titsch-guilherme/my-family-pal/pull/1159); jornada 03/41 contra dev |
| E17 | 2027-01-01 | `f2e5d35cfb` | Dev (Maestro, emulador Android) | passou | [PR 1159](https://github.com/titsch-guilherme/my-family-pal/pull/1159); jornada 03/41 contra dev, na primeira tentativa |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-23 | validação inicial | C01, C02, C03, C04, C05, C06, C07 | — | E1 |
| V2 | 2026-12-24 | Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03, C04, C05, C06, C07 | — | E2 |
| V3 | 2026-12-25 | Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` 6f96ab9e→b83463a6 | C01, C02, C03, C04, C05, C06, C07 | — | E4 |
| V4 | 2026-12-27 | só and: Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` b83463a6→6d984d27 | C01, C02, C03, C04, C05, C06, C07 | — | E5 |
| V5 | 2026-12-27 | só ios, web: Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em ios, web | — | C01: o cenário não mudou, e o contrato só ganhou o campo opcional `replaced`, que o cartão não mostra; C02: o cenário não mudou, e o contrato só ganhou o campo opcional `replaced`, que o cartão não mostra; C03: o cenário não mudou, e o contrato só ganhou o campo opcional `replaced`, que o cartão não mostra; C04: o cenário não mudou, e o contrato só ganhou o campo opcional `replaced`, que o cartão não mostra; C05: o cenário não mudou, e o contrato só ganhou o campo opcional `replaced`, que o cartão não mostra; C06: o cenário não mudou, e o contrato só ganhou o campo opcional `replaced`, que o cartão não mostra; C07: o cenário não mudou, e o contrato só ganhou o campo opcional `replaced`, que o cartão não mostra | E4 |
| V6 | 2026-12-26 | só ios: Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` 6f96ab9e→6d984d27 | C01, C02, C03, C04, C05, C06, C07 | — | E6 |
| V7 | 2026-12-26 | só web: Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and, web | C02, C04, C06, C07 | C01: o contrato só ganhou campos opcionais que o cartão não lê e um teto de duração maior, e os testes mockados passaram de novo na E7; C03: o contrato só ganhou campos opcionais que o cartão não lê e um teto de duração maior, e os testes mockados passaram de novo na E7; C05: o contrato só ganhou campos opcionais que o cartão não lê e um teto de duração maior, e os testes mockados passaram de novo na E7 | E7 |
| V8 | 2026-12-30 | só web: Tela `saude-e-exercicios/Objetivos` d41b5bf0→20b03e47 | C01, C02, C03, C04, C05, C06, C07 | — | E9 |
| V9 | 2026-12-30 | só and: Tela `saude-e-exercicios/Objetivos` falta em and, ios | C01, C02, C03, C04, C05, C06, C07 | — | E10 |
| V10 | 2026-12-30 | só ios: Tela `saude-e-exercicios/Objetivos` falta em ios | C01, C02, C03, C04, C05, C06, C07 | — | E11 |
| V11 | 2026-12-31 | só and: Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` 6d984d27→5b6e9f61 | — | C01: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C02: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C03: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C04: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C05: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C06: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C07: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349) | E10 |
| V12 | 2026-12-31 | só ios: Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em ios, web | — | C01: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C02: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C03: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C04: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C05: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C06: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C07: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349) | E11 |
| V13 | 2026-12-31 | só web: Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em web | C02, C04, C06, C07 | C01: o cenário não mudou, a resposta só ganhou um campo opcional, que o cartão não mostra (DIV-2349), e os testes passaram na E12; C03: o cenário não mudou, a resposta só ganhou um campo opcional, que o cartão não mostra (DIV-2349), e os testes passaram na E12; C05: o cenário não mudou, a resposta só ganhou um campo opcional, que o cartão não mostra (DIV-2349), e os testes passaram na E12 | E12 |
| V14 | 2027-01-01 | só and: Cenário `Aviso com o cartão na tela` novo; Cenário `Letra grande` novo; Tela `saude-e-exercicios/Objetivos` 20b03e47→e2bbf301; Componente `SessionBar` ec1771b2→87ae3ed8 | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E13 |
| V15 | 2027-01-01 | só web: Cenário `Aviso com o cartão na tela` falta em ios, web; Cenário `Letra grande` falta em ios, web; Tela `saude-e-exercicios/Objetivos` falta em ios, web; Componente `SessionBar` falta em ios, web | C01, C02, C03, C04, C05, C06, C07, C08 | — | E14 |
| V16 | 2027-01-01 | só ios: Cenário `Aviso com o cartão na tela` falta em ios; Cenário `Letra grande` falta em ios; Tela `saude-e-exercicios/Objetivos` falta em ios; Componente `SessionBar` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E15 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
