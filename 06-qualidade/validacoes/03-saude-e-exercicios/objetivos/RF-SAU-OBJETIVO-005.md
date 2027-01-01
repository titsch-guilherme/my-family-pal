---
id: VAL-RF-SAU-OBJETIVO-005
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-OBJETIVO-005
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-SAU-OBJETIVO-005 Concluir e arquivar objetivo

Requisito: [RF-SAU-OBJETIVO-005](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/historias-de-usuario/README.md#rf-sau-objetivo-005--concluir-e-arquivar-objetivo) · capacidade `objetivos` · matriz: [RF-SAU-OBJETIVO-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-OBJETIVO-005` | `de07aa5a9593de0d` | E29 |
| Cenário | `Alvo atingido` | `32da70929a52004b` | E29 |
| Cenário | `Arquivar` | `b35f6cd1a37e0382` | E29 |
| Cenário | `Reativar` | `b2646ea0f832cb93` | E29 |
| RN | `RN-SAU-OBJETIVO-005` | `5252d5f82d0a21e6` | E2 |
| RN | `RN-SAU-OBJETIVO-011` | `65ec888e87922741` | E29 |
| Contrato | `codigo/contratos/health/events/GoalUpdated.v1.json` | `d702f34616478f4c` | E18 |
| Contrato | `codigo/contratos/health/commands/UpdateGoal.v1.json` | `a708c794582bf815` | E2 |
| Tela | `saude-e-exercicios/Objetivos` | `69ae61efca748b91` | E33 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E3 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E18 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E15 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E2 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 |
| Componente | `SessionBar` | `ec1771b240ca363b` | E18 |
| Componente | `Sheet` | `3bc0c698c67722db` | E3 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E18 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-OBJETIVO-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Alvo atingido | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E27 | passou |
| C01 Alvo atingido | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo005Test.kt` | Local (JVM, Gradle) | E32 | passou |
| C01 Alvo atingido | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-objetivo-005.test.tsx` | Local (Vitest) | E31 | passou |
| C02 Arquivar | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E27 | passou |
| C02 Arquivar | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo005Test.kt` | Local (JVM, Gradle) | E32 | passou |
| C02 Arquivar | and | screenshot (Roborazzi, comparado ao protótipo) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/capturas/GoalsScreenshotTest.kt` | Local (JVM, Gradle) | E32 | passou |
| C02 Arquivar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-objetivo-005.test.tsx` | Local (Vitest) | E31 | passou |
| C03 Reativar | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E27 | passou |
| C03 Reativar | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo005Test.kt` | Local (JVM, Gradle) | E32 | passou |
| C01 Alvo atingido | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo005ScreenTest.kt` | Local (JVM, Gradle) | E32 | passou |
| C02 Arquivar | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo005ScreenTest.kt` | Local (JVM, Gradle) | E32 | passou |
| C03 Reativar | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo005ScreenTest.kt` | Local (JVM, Gradle) | E32 | passou |
| C03 Reativar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-objetivo-005.test.tsx` | Local (Vitest) | E31 | passou |
| C01 Alvo atingido | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo005Tests.swift` | Local (swift test, macOS) | E33 | passou |
| C01 Alvo atingido | ios | mockado (modelo de tela, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/GoalsModelsTests.swift` | Local (swift test, macOS) | E33 | passou |
| C01 Alvo atingido | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/ObjetivosScreenTests.swift` | Local (swift test, macOS) | E33 | passou |
| C01 Alvo atingido | ios | mockado (XCUITest no app Mock) | `codigo/apps/app-ios/MyFamilyPalMockUITests/KeyboardAndSheetUITests.swift` | Local (simulador iPhone 18 Pro) | E33 | passou |
| C02 Arquivar | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo005Tests.swift` | Local (swift test, macOS) | E33 | passou |
| C02 Arquivar | ios | mockado (modelo de tela, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/GoalsModelsTests.swift` | Local (swift test, macOS) | E33 | passou |
| C02 Arquivar | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/ObjetivosScreenTests.swift` | Local (swift test, macOS) | E33 | passou |
| C02 Arquivar | ios | screenshot (swift-snapshot-testing, comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/GoalsSnapshotTests.swift` | Local (simulador iPhone 18 Pro Max) | E33 | passou |
| C03 Reativar | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo005Tests.swift` | Local (swift test, macOS) | E33 | passou |
| C03 Reativar | ios | mockado (modelo de tela, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/GoalsModelsTests.swift` | Local (swift test, macOS) | E33 | passou |
| C03 Reativar | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/ObjetivosScreenTests.swift` | Local (swift test, macOS) | E33 | passou |
| C01 Alvo atingido | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E22 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest, swift test e JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#256; suítes inteiras de and, ios, sau, web, depois da mudança do Sheet e do ActionDock |
| E4 | 2026-12-17 | `6d8a8ccd9` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#256; web: treinos 164, metas 104 e shell 80 testes; NavigationRail da r15 |
| E5 | 2026-12-17 | `14a35097b` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E6 | 2026-12-17 | `47ebbae5e` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E7 | 2026-12-17 | `e497788ac` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E8 | 2026-12-17 | `9d19388ca` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E9 | 2026-12-17 | `950a3033b` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E10 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E11 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E12 | 2026-12-17 | `ee0a1db28` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#317 (testes de tela de Objetivos e Medidas) |
| E13 | 2026-12-18 | `d47c12ac3` | Local macOS: JVM (Gradle) e Vitest/Chromium | passou | PR titsch-guilherme/my-family-pal#317: app-android unit-jvm 743, web-app goals 104, workouts 248, ui-web 88 |
| E14 | 2026-12-18 | `7f6c61bf0` | Local macOS: JVM (Gradle) e Vitest | passou | PR titsch-guilherme/my-family-pal#317: depois da main com o Card novo; app-android unit-jvm 743, web-app goals 104, ui-web 88 |
| E15 | 2026-12-18 | `dad62189b` | Local macOS: xcodebuild (simulador) e Maestro contra dev | passou | PR titsch-guilherme/my-family-pal#322: DIV-212 e DIV-213 (iPhone), depois da main com os PRs 317 e 318; app-ios goals 96, snapshots 86, maestro 3, core 88, workouts 171; jornadas 03 do iPhone 3/3 contra dev (valor atual do objetivo lido do último registro) do iPhone contra dev |
| E16 | 2026-12-18 | `da9ac7a82` | Local macOS: xcodebuild e swift test (simulador), Maestro contra dev, Vitest | passou | PR titsch-guilherme/my-family-pal#322: depois da main com o `GoalUpdated` novo; app-ios goals 99, snapshots 86, maestro 3, e2e 3 contra dev (C01 com "Agora não", C03 de volta a Ativos); web-app goals 105, ui-web 90 |
| E17 | 2026-12-24 | `da4070798` | Nuvem (Linux): Vitest e Chromium | passou | DIV-1630: web-app goals 118, workouts 317, ui-web 117, teclado 16; capturas web da tela refeitas, ≥ 99,7% |
| E18 | 2026-12-24 | `da4070798` | Nuvem (Linux): Vitest | passou | `servico-saude`: suíte inteira (comandos e consultas), com o `GoalUpdated` atual |
| E19 | 2026-12-26 | `e51367787` | Local macOS: swift test e xcodebuild (simulador) | passou | PR titsch-guilherme/my-family-pal#821: app-ios goals 165, core 134, snapshots 94; 328 capturas da tela refeitas e comparadas com o protótipo |
| E20 | 2026-12-26 | `e51367787` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#821: web-app goals 128, ui-web 135; capturas web claras da tela refeitas e comparadas com o protótipo; o web não muda no PR |
| E21 | 2026-12-26 | `e51367787` | Local macOS: JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#821: app-android unit-jvm 825, com as capturas Roborazzi da tela; o Android não muda no PR |
| E22 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |
| E23 | 2026-12-30 | `610699a451` | Local (Vitest e capturas no Chromium) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: web-app: workouts 506, goals 180, ui-web 138, sem falha; capturas refeitas em `2cde7b2646` e, na tela `treinos-plano-visao-geral`, em `fc0be0b754`, em 97% ou mais; o código dessas telas não mudou até `610699a451` |
| E24 | 2026-12-30 | `610699a451` | Local (JVM, Gradle e capturas Roborazzi) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-android: 1.219 testes, sem falha; capturas refeitas no PR 1008 |
| E25 | 2026-12-30 | `610699a451` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-ios: Core 197, Workouts 623, Goals 204 e capturas do 03 138 testes, sem falha; capturas refeitas neste PR |
| E26 | 2026-12-31 | `8d71f5478f` | Local (Vitest e Chromium, nuvem) | passou | [PR 1096](https://github.com/titsch-guilherme/my-family-pal/pull/1096); web-app: workouts 516, goals 189, ui-web 139; sem falha; os avisos de concluir, arquivar e reativar (r42) |
| E27 | 2026-12-31 | `93373951d0` | Local (Vitest, nuvem) | passou | [PR 1096](https://github.com/titsch-guilherme/my-family-pal/pull/1096); servico-saude: command-side 332 e query-side 193, sem falha |
| E28 | 2026-12-31 | `9e28e20984` | Local (JVM, Gradle, nuvem) | passou | [PR 1115](https://github.com/titsch-guilherme/my-family-pal/pull/1115); app-android: treinos, objetivos e design system 1507, sem falha; capturas da rodada r42 refeitas, 95,9% ou mais do protótipo |
| E29 | 2026-12-31 | `b989212c0c` | Local (swift test no macOS; simuladores iPhone 18 Pro e 18 Pro Max) | passou | [PR 1124](https://github.com/titsch-guilherme/my-family-pal/pull/1124); r42 do 03 no iPhone; testes de tela no app Mock em `fa2ed524f3` |
| E30 | 2026-12-31 | `a74b959c1a` | Dev (Maestro, simuladores de iPhone) | passou | [PR 1124](https://github.com/titsch-guilherme/my-family-pal/pull/1124); jornadas 03/03 e 05 contra dev |
| E31 | 2027-01-01 | `a2bbc8a33a` | Local (Vitest e Chromium, nuvem) | passou | [PR 1153](https://github.com/titsch-guilherme/my-family-pal/pull/1153); web: treinos 516, objetivos 189, ui-web 144 e teclado 70, sem falha; o aviso fica acima do botão fixo (r43, DIV-2736); capturas refeitas e comparadas com o protótipo |
| E32 | 2027-01-01 | `6a5f16ec69` | Local (JVM, Gradle, nuvem) | passou | [PR 1151](https://github.com/titsch-guilherme/my-family-pal/pull/1151); app-android: treinos, objetivos e design system 1532, sem falha; o aviso fica acima do botão fixo (r43, DIV-2736); capturas da tela refeitas e comparadas com o protótipo |
| E33 | 2027-01-01 | `9e46a2c129` | Local (swift test no macOS; simuladores iPhone 18 Pro e 18 Pro Max) | passou | [PR 1157](https://github.com/titsch-guilherme/my-family-pal/pull/1157); app-ios: objetivos 212, sem falha; o aviso fica acima do botão fixo (r43, DIV-2736); capturas da tela comparadas com o protótipo; testes de interface no app Mock, sem falha |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-16 | Componente `ActionDock` 8b6041c4→d67f7589; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03 | — | E3 |
| V3 | 2026-12-17 | só web: Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03 | — | E4 |
| V4 | 2026-12-17 | só and: Componente `NavigationRail` falta em and, ios | C01, C02, C03 | — | E5 |
| V5 | 2026-12-18 | só and, web: Tela `saude-e-exercicios/Objetivos` 2e5e69d4→3f3266cf; Componente `NavigationRail` falta em ios | C01, C02, C03 | — | E13 |
| V6 | 2026-12-18 | só ios: Tela `saude-e-exercicios/Objetivos` falta em ios; Componente `NavigationRail` falta em ios | C01, C02, C03 | — | E15 |
| V7 | 2026-12-18 | só ios, web: Contrato `codigo/contratos/health/events/GoalUpdated.v1.json` 7c24eb80→d702f346 | C01, C02, C03 | — | E16 |
| V8 | 2026-12-24 | só web: Contrato `codigo/contratos/health/events/GoalUpdated.v1.json` falta em and, sau; Tela `saude-e-exercicios/Objetivos` 3f3266cf→ef6feba9; Componente `Chip` e8dd6477→7b4bc821; Componente `SessionBar` novo; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03 | — | E17 |
| V9 | 2026-12-24 | só sau: Contrato `codigo/contratos/health/events/GoalUpdated.v1.json` falta em and, sau; Tela `saude-e-exercicios/Objetivos` falta em and, ios; Componente `Chip` falta em and, ios; Componente `SessionBar` falta em and, ios; Componente `Snackbar` falta em and, ios | C01, C02, C03 | — | E18 |
| V10 | 2026-12-24 | só and, ios: Contrato `codigo/contratos/health/events/GoalUpdated.v1.json` falta em and; Tela `saude-e-exercicios/Objetivos` falta em and, ios; Componente `Chip` falta em and, ios; Componente `SessionBar` falta em and, ios; Componente `Snackbar` falta em and, ios | — | C01: a mudança não toca o que o critério confere (a tela ganhou só os estados do cartão do treino em andamento, do RF-SAU-EXECUCAO-015, o Chip uma variante que Objetivos não usa, o Snackbar só a posição, da DEC-1050, e o app não lê o evento GoalUpdated), por isso não foi reexecutado neste app; C02: a mudança não toca o que o critério confere (a tela ganhou só os estados do cartão do treino em andamento, do RF-SAU-EXECUCAO-015, o Chip uma variante que Objetivos não usa, o Snackbar só a posição, da DEC-1050, e o app não lê o evento GoalUpdated), por isso não foi reexecutado neste app; C03: a mudança não toca o que o critério confere (a tela ganhou só os estados do cartão do treino em andamento, do RF-SAU-EXECUCAO-015, o Chip uma variante que Objetivos não usa, o Snackbar só a posição, da DEC-1050, e o app não lê o evento GoalUpdated), por isso não foi reexecutado neste app | E18 |
| V11 | 2026-12-25 | só ios: Tela `saude-e-exercicios/Objetivos` ef6feba9→d41b5bf0 | C01, C02, C03 | — | E19 |
| V12 | 2026-12-25 | só web: Tela `saude-e-exercicios/Objetivos` falta em and, web | C01, C02, C03 | — | E20 |
| V13 | 2026-12-25 | só and: Tela `saude-e-exercicios/Objetivos` falta em and | C01, C02, C03 | — | E21 |
| V14 | 2026-12-30 | só web: Tela `saude-e-exercicios/Objetivos` d41b5bf0→20b03e47 | C01, C02, C03 | — | E23 |
| V15 | 2026-12-30 | só and: Tela `saude-e-exercicios/Objetivos` falta em and, ios | C01, C02, C03 | — | E24 |
| V16 | 2026-12-30 | só ios: Tela `saude-e-exercicios/Objetivos` falta em ios | C01, C02, C03 | — | E25 |
| V17 | 2026-12-31 | só web: RF `RF-SAU-OBJETIVO-005` 9b36984d→de07aa5a; Cenário `Alvo atingido` 9bc995e7→32da7092; Cenário `Arquivar` ef8635a8→b35f6cd1; Cenário `Reativar` de9314e1→b2646ea0; RN `RN-SAU-OBJETIVO-011` novo; Tela `saude-e-exercicios/Objetivos` 20b03e47→f4f3b1cc | C01, C02, C03 | — | E26 |
| V18 | 2026-12-31 | só sau: RF `RF-SAU-OBJETIVO-005` falta em agente, and, ios, sau; Cenário `Alvo atingido` falta em agente, and, ios, sau; Cenário `Arquivar` falta em agente, and, ios, sau; Cenário `Reativar` falta em agente, and, ios, sau; RN `RN-SAU-OBJETIVO-011` falta em agente, and, ios, sau; Tela `saude-e-exercicios/Objetivos` falta em and, ios | C01, C02, C03 | — | E27 |
| V19 | 2026-12-31 | só agente: RF `RF-SAU-OBJETIVO-005` falta em agente, and, ios; Cenário `Alvo atingido` falta em agente, and, ios; Cenário `Arquivar` falta em agente, and, ios; Cenário `Reativar` falta em agente, and, ios; RN `RN-SAU-OBJETIVO-011` falta em agente, and, ios; Tela `saude-e-exercicios/Objetivos` falta em and, ios | — | C01: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C02: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C03: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C04: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C05: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C06: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C07: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C08: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C09: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C10: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C11: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C12: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps | E27 |
| V20 | 2026-12-31 | só and: RF `RF-SAU-OBJETIVO-005` falta em and, ios; Cenário `Alvo atingido` falta em and, ios; Cenário `Arquivar` falta em and, ios; Cenário `Reativar` falta em and, ios; RN `RN-SAU-OBJETIVO-011` falta em and, ios; Tela `saude-e-exercicios/Objetivos` falta em and, ios | C01, C02, C03 | — | E28 |
| V21 | 2026-12-31 | só ios: RF `RF-SAU-OBJETIVO-005` falta em ios; Cenário `Alvo atingido` falta em ios; Cenário `Arquivar` falta em ios; Cenário `Reativar` falta em ios; RN `RN-SAU-OBJETIVO-011` falta em ios; Tela `saude-e-exercicios/Objetivos` falta em ios | C01, C02, C03 | — | E29 |
| V22 | 2027-01-01 | só web: Tela `saude-e-exercicios/Objetivos` f4f3b1cc→6e857dfc | C01, C02, C03 | — | E31 |
| V23 | 2027-01-01 | só and: Tela `saude-e-exercicios/Objetivos` falta em and, ios | C01, C02, C03 | — | E32 |
| V24 | 2027-01-01 | só and, web: Tela `saude-e-exercicios/Objetivos` 6e857dfc→69ae61ef | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E32 |
| V25 | 2027-01-01 | só ios: Tela `saude-e-exercicios/Objetivos` falta em ios | C01, C02, C03 | — | E33 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
