---
id: VAL-RF-SAU-OBJETIVO-006
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-OBJETIVO-006
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-SAU-OBJETIVO-006 Excluir objetivo

Requisito: [RF-SAU-OBJETIVO-006](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/historias-de-usuario/README.md#rf-sau-objetivo-006--excluir-objetivo) · capacidade `objetivos` · matriz: [RF-SAU-OBJETIVO-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-OBJETIVO-006` | `4d460ad7dea5bdfa` | E31 |
| Cenário | `Objetivo sem registros além do inicial` | `84b05bf9b5048ac9` | E31 |
| Cenário | `Objetivo com histórico` | `2f000e571a56de50` | E42 |
| RN | `RN-SAU-OBJETIVO-007` | `5a4cd8faeec962e3` | E42 |
| RN | `RN-SAU-OBJETIVO-011` | `65ec888e87922741` | E31 |
| Contrato | `codigo/contratos/health/commands/DeleteGoal.v1.json` | `d8f64bc35057d504` | E2 |
| Contrato | `codigo/contratos/health/events/GoalDeleted.v1.json` | `40180858f7331941` | E2 |
| Tela | `saude-e-exercicios/Objetivos` | `e2bbf301696c3fd3` | E42 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E3 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E15 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E15 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E2 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 |
| Componente | `SessionBar` | `87ae3ed87370c64b` | E42 |
| Componente | `Sheet` | `3bc0c698c67722db` | E3 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E15 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-OBJETIVO-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Objetivo sem registros além do inicial | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E40 | passou |
| C01 Objetivo sem registros além do inicial | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo006Test.kt` | Local (JVM, Gradle) | E38 | passou |
| C01 Objetivo sem registros além do inicial | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-objetivo-006.test.tsx` | Local (Vitest) | E39 | passou |
| C02 Objetivo com histórico | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E40 | passou |
| C02 Objetivo com histórico | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo006Test.kt` | Local (JVM, Gradle) | E38 | passou |
| C01 Objetivo sem registros além do inicial | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo006ScreenTest.kt` | Local (JVM, Gradle) | E38 | passou |
| C02 Objetivo com histórico | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo006ScreenTest.kt` | Local (JVM, Gradle) | E38 | passou |
| C02 Objetivo com histórico | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-objetivo-006.test.tsx` | Local (Vitest) | E39 | passou |
| C01 Objetivo sem registros além do inicial | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo006Tests.swift` | Local (swift test, macOS) | E42 | passou |
| C01 Objetivo sem registros além do inicial | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo006ScreenTests.swift` | Local (swift test, macOS) | E42 | passou |
| C01 Objetivo sem registros além do inicial | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E41 | passou |
| C02 Objetivo com histórico | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo006Tests.swift` | Local (swift test, macOS) | E42 | passou |
| C02 Objetivo com histórico | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo006ScreenTests.swift` | Local (swift test, macOS) | E42 | passou |
| C02 Objetivo com histórico | ios | mockado (XCUITest no app Mock) | `codigo/apps/app-ios/MyFamilyPalMockUITests/KeyboardAndSheetUITests.swift` | Local (simulador iPhone 18 Pro) | E42 | passou |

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
| E15 | 2026-12-24 | `da4070798` | Nuvem (Linux): Vitest e Chromium | passou | DIV-1630: web-app goals 118, workouts 317, ui-web 117, teclado 16; capturas web da tela refeitas, ≥ 99,7% |
| E16 | 2026-12-26 | `e2c1df03e` | Local (swift test, macOS) | passou | [PR 802](https://github.com/titsch-guilherme/my-family-pal/pull/802), `main` em `e2c1df03e`: Workouts 267, Goals 105 |
| E17 | 2026-12-26 | `065a4578a` | Local Linux (nuvem): JVM (Gradle, Roborazzi) e Vitest | passou | [PR 819](https://github.com/titsch-guilherme/my-family-pal/pull/819); app-android unit-jvm 835; servico-saude 302+179, web-app workouts 411, goals 128 |
| E18 | 2026-12-26 | `e51367787` | Local macOS: swift test e xcodebuild (simulador) | passou | PR titsch-guilherme/my-family-pal#821: app-ios goals 165, core 134, snapshots 94; 328 capturas da tela refeitas e comparadas com o protótipo |
| E19 | 2026-12-26 | `e51367787` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#821: web-app goals 128, ui-web 135; capturas web claras da tela refeitas e comparadas com o protótipo; o web não muda no PR |
| E20 | 2026-12-26 | `e51367787` | Local macOS: JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#821: app-android unit-jvm 825, com as capturas Roborazzi da tela; o Android não muda no PR |
| E21 | 2026-12-27 | `89c3d9073f` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#957: servico-saude command-side 328 e query-side 184, com a r41 |
| E22 | 2026-12-27 | `89c3d9073f` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#957: web goals 176; capturas de objetivos e medidas refeitas, de 99% a 100% do protótipo |
| E23 | 2026-12-27 | `a6ac1f49d0` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 955](https://github.com/titsch-guilherme/my-family-pal/pull/955), rodada r41: Core 162, Goals 201, Workouts 583, capturas do 03 137, Core no simulador 35 e 3 fluxos simulados |
| E24 | 2026-12-28 | `bfd18e1b2f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#988: app-android unit-jvm 1206; capturas de objetivos e progresso refeitas e comparadas com o protótipo |
| E25 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |
| E26 | 2026-12-31 | `ba10a8394a` | Local (swift test, macOS e Xcode, simulador de iPhone 18 Pro) | passou | [PR 1097](https://github.com/titsch-guilherme/my-family-pal/pull/1097); Goals 209, Core 207, capturas do 03 138, sem falha. Arrastar para baixo fecha "Excluir objetivo" (DIV-2615) |
| E27 | 2026-12-31 | `ba10a8394a` | Dev (Maestro, simulador de iPhone 18 Pro) | passou | [PR 1097](https://github.com/titsch-guilherme/my-family-pal/pull/1097); jornada 03/05 contra dev, de primeira |
| E28 | 2026-12-31 | `8d71f5478f` | Local (Vitest e Chromium, nuvem) | passou | [PR 1096](https://github.com/titsch-guilherme/my-family-pal/pull/1096); web-app: workouts 516, goals 189, ui-web 139; sem falha; o aviso de excluir (r42) |
| E29 | 2026-12-31 | `93373951d0` | Local (Vitest, nuvem) | passou | [PR 1096](https://github.com/titsch-guilherme/my-family-pal/pull/1096); servico-saude: command-side 332 e query-side 193, sem falha |
| E30 | 2026-12-31 | `9e28e20984` | Local (JVM, Gradle, nuvem) | passou | [PR 1115](https://github.com/titsch-guilherme/my-family-pal/pull/1115); app-android: treinos, objetivos e design system 1507, sem falha; capturas da rodada r42 refeitas, 95,9% ou mais do protótipo |
| E31 | 2026-12-31 | `b989212c0c` | Local (swift test no macOS; simuladores iPhone 18 Pro e 18 Pro Max) | passou | [PR 1124](https://github.com/titsch-guilherme/my-family-pal/pull/1124); r42 do 03 no iPhone; testes de tela no app Mock em `fa2ed524f3` |
| E32 | 2026-12-31 | `a74b959c1a` | Dev (Maestro, simuladores de iPhone) | passou | [PR 1124](https://github.com/titsch-guilherme/my-family-pal/pull/1124); jornada 03/05 contra dev |
| E33 | 2027-01-01 | `4bd7945cc3` | Local (JVM, Gradle, nuvem) | passou | [PR 1150](https://github.com/titsch-guilherme/my-family-pal/pull/1150); app-android: treinos, objetivos e design system 1525, sem falha. Depois de excluir, o aviso fica na tela para onde a pessoa volta e o leitor de tela vai ao título dela (DIV-2655, DIV-2734) |
| E34 | 2027-01-01 | `4bd7945cc3` | Dev (Maestro, emulador Android do Air) | passou | [PR 1150](https://github.com/titsch-guilherme/my-family-pal/pull/1150); jornada 03/05 contra dev |
| E35 | 2027-01-01 | `a2bbc8a33a` | Local (Vitest e Chromium, nuvem) | passou | [PR 1153](https://github.com/titsch-guilherme/my-family-pal/pull/1153); web: treinos 516, objetivos 189, ui-web 144 e teclado 70, sem falha; o aviso fica acima do botão fixo (r43, DIV-2736); capturas refeitas e comparadas com o protótipo |
| E36 | 2027-01-01 | `6a5f16ec69` | Local (JVM, Gradle, nuvem) | passou | [PR 1151](https://github.com/titsch-guilherme/my-family-pal/pull/1151); app-android: treinos, objetivos e design system 1532, sem falha; o aviso fica acima do botão fixo (r43, DIV-2736); capturas da tela refeitas e comparadas com o protótipo |
| E37 | 2027-01-01 | `9e46a2c129` | Local (swift test no macOS; simuladores iPhone 18 Pro e 18 Pro Max) | passou | [PR 1157](https://github.com/titsch-guilherme/my-family-pal/pull/1157); app-ios: objetivos 212, sem falha; o aviso fica acima do botão fixo (r43, DIV-2736); capturas da tela comparadas com o protótipo; testes de interface no app Mock, sem falha |
| E38 | 2027-01-01 | `f2e5d35cfb` | Local (JVM, Gradle, nuvem) | passou | [PR 1159](https://github.com/titsch-guilherme/my-family-pal/pull/1159); app-android: treinos, objetivos e design system 1569, sem falha; rodada r45 do 03 no Android; capturas das telas refeitas e comparadas com o protótipo |
| E39 | 2027-01-01 | `6dbf0960b9` | Local (Vitest e Chromium, nuvem) | passou | [PR 1159](https://github.com/titsch-guilherme/my-family-pal/pull/1159); web: treinos 518, objetivos 195, ui-web 144 e shell 252, sem falha; rodada r45 do 03 no web; capturas das telas refeitas em `200426cdf5` e comparadas com o protótipo |
| E40 | 2027-01-01 | `e8546fb697` | Local (Vitest, nuvem) | passou | [PR 1159](https://github.com/titsch-guilherme/my-family-pal/pull/1159); servico-saude: command-side 332 e query-side 193, sem falha; o serviço não mudou nesta rodada |
| E41 | 2027-01-01 | `e8546fb697` | Local (Vitest, nuvem) | passou | [PR 1159](https://github.com/titsch-guilherme/my-family-pal/pull/1159); api-agente: 800 testes, sem falha; o assistente não mudou nesta rodada |
| E42 | 2027-01-01 | `c3a70b084d` | Local (swift test no macOS; simuladores de iPhone) | passou | [PR 1159](https://github.com/titsch-guilherme/my-family-pal/pull/1159); app-ios: Core 208, Treinos 645 e Objetivos 215 em `68059fd62b`, capturas do 03 146, sem falha; app Mock 83 em `68059fd62b`, e o teste da busca deitada (C13 do RF-SAU-EXECUCAO-005) sozinho em `c3a70b084d`, sem falha; rodada r45 do 03 no iPhone; busca deitada também conferida à mão no simulador; o código do app é o mesmo nos dois SHAs |
| E43 | 2027-01-01 | `68059fd62b` | Dev (Maestro, simuladores de iPhone) | passou | [PR 1159](https://github.com/titsch-guilherme/my-family-pal/pull/1159); jornada 03/05 contra dev |
| E44 | 2027-01-01 | `f2e5d35cfb` | Dev (Maestro, emulador Android) | passou | [PR 1159](https://github.com/titsch-guilherme/my-family-pal/pull/1159); jornada 03/05 contra dev, na primeira tentativa |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02 | — | E2 |
| V2 | 2026-12-16 | Componente `ActionDock` 8b6041c4→d67f7589; Componente `Sheet` d93df143→3bc0c698 | C01, C02 | — | E3 |
| V3 | 2026-12-17 | só web: Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02 | — | E4 |
| V4 | 2026-12-17 | só and: Componente `NavigationRail` falta em and, ios | C01, C02 | — | E5 |
| V5 | 2026-12-18 | só and, web: Tela `saude-e-exercicios/Objetivos` 2e5e69d4→3f3266cf; Componente `NavigationRail` falta em ios | C01, C02 | — | E13 |
| V6 | 2026-12-24 | só web: Tela `saude-e-exercicios/Objetivos` 3f3266cf→ef6feba9; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `SessionBar` novo; Componente `Snackbar` 40edabe7→4043294f | C01, C02 | — | E15 |
| V7 | 2026-12-24 | só and, ios: Tela `saude-e-exercicios/Objetivos` falta em and, ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `SessionBar` falta em and, ios; Componente `Snackbar` falta em and, ios | — | C01: a mudança não toca o que o critério confere (a tela ganhou só os estados do cartão do treino em andamento, do RF-SAU-EXECUCAO-015, o Chip uma variante que Objetivos não usa, e o Snackbar só a posição, da DEC-1050, e a NavigationRail nova já passou no iPhone na suíte da E15 do RF-SAU-OBJETIVO-005), por isso não foi reexecutado neste app; C02: a mudança não toca o que o critério confere (a tela ganhou só os estados do cartão do treino em andamento, do RF-SAU-EXECUCAO-015, o Chip uma variante que Objetivos não usa, e o Snackbar só a posição, da DEC-1050, e a NavigationRail nova já passou no iPhone na suíte da E15 do RF-SAU-OBJETIVO-005), por isso não foi reexecutado neste app | E15 |
| V8 | 2026-12-26 | só ios: Tela `saude-e-exercicios/Objetivos` ef6feba9→d41b5bf0 | C01, C02 | — | E16 |
| V9 | 2026-12-26 | só and, sau, web: Tela `saude-e-exercicios/Objetivos` falta em and, web | C01, C02 | — | E17 |
| V10 | 2026-12-28 | só web: Tela `saude-e-exercicios/Objetivos` d41b5bf0→20b03e47 | C01, C02 | — | E22 |
| V11 | 2026-12-28 | só ios: Tela `saude-e-exercicios/Objetivos` falta em and, ios | C01, C02 | — | E23 |
| V12 | 2026-12-28 | só and: Tela `saude-e-exercicios/Objetivos` falta em and | C01, C02 | — | E24 |
| V13 | 2026-12-31 | só web: RF `RF-SAU-OBJETIVO-006` d6115c45→4d460ad7; Cenário `Objetivo sem registros além do inicial` cd0398fb→84b05bf9; RN `RN-SAU-OBJETIVO-011` novo; Tela `saude-e-exercicios/Objetivos` 20b03e47→f4f3b1cc | C01, C02 | — | E28 |
| V14 | 2026-12-31 | só sau: RF `RF-SAU-OBJETIVO-006` falta em agente, and, ios, sau; Cenário `Objetivo sem registros além do inicial` falta em agente, and, ios, sau; RN `RN-SAU-OBJETIVO-011` falta em agente, and, ios, sau; Tela `saude-e-exercicios/Objetivos` falta em and, ios | C01, C02 | — | E29 |
| V15 | 2026-12-31 | só agente: RF `RF-SAU-OBJETIVO-006` falta em agente, and, ios; Cenário `Objetivo sem registros além do inicial` falta em agente, and, ios; RN `RN-SAU-OBJETIVO-011` falta em agente, and, ios; Tela `saude-e-exercicios/Objetivos` falta em and, ios | — | C01: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C02: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C03: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C04: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C05: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C06: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C07: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C08: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C09: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C10: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C11: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C12: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps | E29 |
| V16 | 2026-12-31 | só and: RF `RF-SAU-OBJETIVO-006` falta em and, ios; Cenário `Objetivo sem registros além do inicial` falta em and, ios; RN `RN-SAU-OBJETIVO-011` falta em and, ios; Tela `saude-e-exercicios/Objetivos` falta em and, ios | C01, C02 | — | E30 |
| V17 | 2026-12-31 | só ios: RF `RF-SAU-OBJETIVO-006` falta em ios; Cenário `Objetivo sem registros além do inicial` falta em ios; RN `RN-SAU-OBJETIVO-011` falta em ios; Tela `saude-e-exercicios/Objetivos` falta em ios | C01, C02 | — | E31 |
| V18 | 2027-01-01 | só web: Tela `saude-e-exercicios/Objetivos` f4f3b1cc→6e857dfc | C01, C02 | — | E35 |
| V19 | 2027-01-01 | só and: Tela `saude-e-exercicios/Objetivos` falta em and, ios | C01, C02 | — | E36 |
| V20 | 2027-01-01 | só ios: Tela `saude-e-exercicios/Objetivos` 6e857dfc→69ae61ef | C01, C02 | — | E37 |
| V21 | 2027-01-01 | só and, web: Tela `saude-e-exercicios/Objetivos` falta em and, web | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E36 |
| V22 | 2027-01-01 | só and: Cenário `Objetivo com histórico` 6c1398dc→2f000e57; RN `RN-SAU-OBJETIVO-007` df66ffad→5a4cd8fa; Tela `saude-e-exercicios/Objetivos` 69ae61ef→e2bbf301; Componente `SessionBar` ec1771b2→87ae3ed8 | C01, C02 | — | E38 |
| V23 | 2027-01-01 | só web: Cenário `Objetivo com histórico` falta em agente, ios, sau, web; RN `RN-SAU-OBJETIVO-007` falta em agente, ios, sau, web; Tela `saude-e-exercicios/Objetivos` falta em ios, web; Componente `SessionBar` falta em ios, web | C01, C02 | — | E39 |
| V24 | 2027-01-01 | só sau: Cenário `Objetivo com histórico` falta em agente, ios, sau; RN `RN-SAU-OBJETIVO-007` falta em agente, ios, sau; Tela `saude-e-exercicios/Objetivos` falta em ios; Componente `SessionBar` falta em ios | C01, C02 | — | E40 |
| V25 | 2027-01-01 | só agente: Cenário `Objetivo com histórico` falta em agente, ios; RN `RN-SAU-OBJETIVO-007` falta em agente, ios; Tela `saude-e-exercicios/Objetivos` falta em ios; Componente `SessionBar` falta em ios | C01 | — | E41 |
| V26 | 2027-01-01 | só ios: Cenário `Objetivo com histórico` falta em ios; RN `RN-SAU-OBJETIVO-007` falta em ios; Tela `saude-e-exercicios/Objetivos` falta em ios; Componente `SessionBar` falta em ios | C01, C02 | — | E42 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
