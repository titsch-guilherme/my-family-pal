---
id: VAL-RF-SAU-EXERCICIO-005
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-EXERCICIO-005
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-SAU-EXERCICIO-005 Ver o histórico do exercício de um membro (cargas, 1RM estimado, gráfico)

Requisito: [RF-SAU-EXERCICIO-005](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario/README.md#rf-sau-exercicio-005--ver-o-histórico-do-exercício-de-um-membro) · capacidade `exercicios` · matriz: [RF-SAU-EXERCICIO-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-SAU-EXERCICIO-005` | `da6ccbbce980cda8` | E2 | — |
| Cenário | `Histórico` | `72c7f83e01ff9054` | E2 | — |
| Cenário | `Durante a execução` | `51795958ea625ff3` | E2 | — |
| Cenário | `Histórico de outro membro` | `a27d53b569d81699` | E2 | — |
| RN | `RN-SAU-EXERCICIO-006` | `3f441f5421707e89` | E2 | — |
| Contrato | `codigo/contratos/health/queries/GetExerciseHistory.v1.json` | `e44dd000b30822d7` | E14 | — |
| Tela | `saude-e-exercicios/BibliotecaExercicios` | `bea0fa993b7317ba` | E21 | and, web |
| Tela | `saude-e-exercicios/ExecucaoTreino` | `a1d889b2e7fa03c2` | E21 | and, web |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E14 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 | — |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `Card` | `45548f5420e11dbb` | E14 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E14 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E14 | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E2 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 | — |
| Componente | `MuscleMap` | `e811b723aa42df93` | E2 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E14 | — |
| Componente | `RestTimer` | `863e1849bde4e57a` | E14 | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 | — |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E14 | — |
| Componente | `SetTimer` | `d827be00628b4d1f` | E14 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E14 | — |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E14 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXERCICIO-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Histórico | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E19 | passou |
| C01 Histórico | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio005Test.kt` | Local (JVM, Gradle) | E18 | passou |
| C01 Histórico | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-005.test.tsx` | Local (Vitest) | E19 | passou |
| C02 Durante a execução | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E19 | passou |
| C02 Durante a execução | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio005Test.kt` | Local (JVM, Gradle) | E18 | passou |
| C02 Durante a execução | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-005.test.tsx` | Local (Vitest) | E19 | passou |
| C03 Histórico de outro membro | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E19 | passou |
| C03 Histórico de outro membro | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio005Test.kt` | Local (JVM, Gradle) | E18 | passou |
| C03 Histórico de outro membro | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-005.test.tsx` | Local (Vitest) | E19 | passou |
| C01 Histórico | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio005Tests.swift` | Local (swift test, macOS) | E21 | passou |
| C01 Histórico | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio005ScreenTests.swift` | Local (swift test, macOS) | E21 | passou |
| C01 Histórico | ios | screenshot (swift-snapshot-testing, comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (simulador iPhone 18 Pro Max) | E21 | passou |
| C02 Durante a execução | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio005Tests.swift` | Local (swift test, macOS) | E21 | passou |
| C02 Durante a execução | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio005ScreenTests.swift` | Local (swift test, macOS) | E21 | passou |
| C02 Durante a execução | ios | screenshot (swift-snapshot-testing, comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (simulador iPhone 18 Pro Max) | E21 | passou |
| C03 Histórico de outro membro | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio005Tests.swift` | Local (swift test, macOS) | E21 | passou |
| C03 Histórico de outro membro | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio005ScreenTests.swift` | Local (swift test, macOS) | E21 | passou |
| C03 Histórico de outro membro | ios | screenshot (swift-snapshot-testing, comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (simulador iPhone 18 Pro Max) | E21 | passou |
| C01 Histórico | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/ExerciseScreenTest.kt` | Local (JVM, Gradle) | E18 | passou |
| C02 Durante a execução | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionHistoryScreenTest.kt` | Local (JVM, Gradle) | E18 | passou |
| C03 Histórico de outro membro | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/ExerciseScreenTest.kt` | Local (JVM, Gradle) | E18 | passou |
| C03 Histórico de outro membro | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/capturas/plano/PlanScreenshotTest.kt` | Local (JVM, Gradle) | E18 | passou |
| C03 Histórico de outro membro | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E20 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-16 | `6cea1580` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois da aprovação da r22 e do merge da main. Suítes: serviço 207+89, web-app 150+101+61, Android 436 JVM (200 capturas Roborazzi), iOS 86+145+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E4 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E5 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E6 | 2026-12-17 | `a290e7dd1` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E7 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E8 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E9 | 2026-12-17 | `1af13be4e` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#293 |
| E10 | 2026-12-17 | `5124bd9be` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E11 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E12 | 2026-12-24 | `6b23cc3d2` | Local (Vitest) | passou | PR das sessões ordenadas por instante; command-side 271, query-side 146, workouts 340 |
| E13 | 2026-12-24 | `1ad55406f` | Local (JVM, Gradle) | passou | PR das sessões ordenadas por instante; módulos Android do 03 |
| E14 | 2026-12-24 | `fff300362` | Local (swift test, macOS) | passou | [PR 623](https://github.com/titsch-guilherme/my-family-pal/pull/623); Workouts 251 (com os três testes deste RF), goals 104, core 116, capturas do 03 92 e 3 jornadas Maestro sobre dados em memória |
| E15 | 2026-12-25 | `8e0acff8f` | Local (Vitest) | passou | [PR 681](https://github.com/titsch-guilherme/my-family-pal/pull/681); `workoutName` em cada sessão do `GetExerciseHistory`; command-side 299, query-side 174 |
| E16 | 2026-12-26 | `961d0fa405` | Local (swift test, macOS; capturas no simulador iPhone 18 Pro Max) | passou | [PR 911](https://github.com/titsch-guilherme/my-family-pal/pull/911), branch `claude/historico-e-recordes-ios`; app-ios workouts 300, goals 105, core 131, capturas 99 e 3 jornadas simuladas do Maestro |
| E17 | 2026-12-28 | `ffd3225ee2` | Local (swift test, macOS e simulador) | passou | PR titsch-guilherme/my-family-pal#933, com a r41 do PR 955: Core 176, Workouts 608 e Goals 201; no simulador, 138 testes de tela do 03 e 35 do Core. Nenhuma falha |
| E18 | 2026-12-28 | `cc986b4cc5` | CI ci-app-android (JVM, na `main`) | passou | [run 52204035401](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52204035401); o PR 933 não muda o Android. Local, em `86df9ba54b` (PR 960, com a main e o 933): 03 unit-jvm 1195/0 e 136 capturas de ExecucaoTreino e TreinosPlano contra os protótipos atuais, mínimo de 95,1% |
| E19 | 2026-12-28 | `56fcabdd43` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#957; web e serviço depois da r41 (DIV-2117, DIV-2187): workouts 505, goals 176, ui-web 135, command-side 329, query-side 184 |
| E20 | 2026-12-30 | `9242a4904c` | Local (Vitest) | passou | [PR 1037](https://github.com/titsch-guilherme/my-family-pal/pull/1037); api-agente: 741 testes, sem falha |
| E21 | 2026-12-31 | `c338705602` | Local (swift test no macOS; simuladores iPhone 18 Pro e 18 Pro Max) | passou | [PR 1124](https://github.com/titsch-guilherme/my-family-pal/pull/1124); r42 do 03 no iPhone |
| E22 | 2026-12-31 | `fa2ed524f3` | Dev (Maestro, simuladores de iPhone) | passou | [PR 1124](https://github.com/titsch-guilherme/my-family-pal/pull/1124); jornadas 03/48 e 63 contra dev |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-16 | Tela `saude-e-exercicios/BibliotecaExercicios` 2d2bab5f→05b121d4; Tela `saude-e-exercicios/ExecucaoTreino` d6f14731→c76bdd42 | C01, C02, C03 | — | E3 |
| V3 | 2026-12-17 | só web: Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` 892e6632→d3b3e902; Tela `saude-e-exercicios/BibliotecaExercicios` 05b121d4→e66aab34; Tela `saude-e-exercicios/ExecucaoTreino` c76bdd42→a8eae146; Componente `Checkbox` novo; Componente `RestTimer` 14d6d037→863e1849; Componente `SetRow` 9b27b89f→7ca14cad; Componente `StepProgress` 84ba4408→31f51219 | C01, C02, C03 | — | E4 |
| V4 | 2026-12-17 | só web: Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `ActionDock` 8b6041c4→d67f7589; Componente `Checkbox` falta em and, ios; Componente `NavigationRail` 4feab192→6018bfc4; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` d93df143→3bc0c698; Componente `StepProgress` falta em and, ios | C01, C02, C03 | — | E5 |
| V5 | 2026-12-17 | só web: Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` e66aab34→17035746; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `Checkbox` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios | C01, C02, C03 | — | E6 |
| V6 | 2026-12-17 | só web: Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` 17035746→6186bb39; Tela `saude-e-exercicios/ExecucaoTreino` a8eae146→312d0c84; Componente `ActionDock` falta em and, ios; Componente `Checkbox` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios | C01, C02, C03 | — | E7 |
| V7 | 2026-12-17 | só and: Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `Checkbox` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios | C01, C02, C03 | — | E10 |
| V8 | 2026-12-24 | só sau: Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` d3b3e902→adb9cccc; Tela `saude-e-exercicios/BibliotecaExercicios` 6186bb39→74642d7f; Tela `saude-e-exercicios/ExecucaoTreino` 312d0c84→ba7ab227; Componente `ActionDock` falta em ios; Componente `Card` b0220584→45548f54; Componente `Checkbox` falta em ios; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `SetTimer` novo; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios | C01, C02, C03 | — | E12 |
| V9 | 2026-12-24 | só web: Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` falta em and, ios, web; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios, web; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios, web; Componente `ActionDock` falta em ios; Componente `Card` falta em and, ios, web; Componente `Checkbox` falta em ios; Componente `Chip` falta em and, ios, web; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `SetTimer` falta em and, ios, web; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios | C01, C02, C03 | — | E12 |
| V10 | 2026-12-24 | só and: Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` falta em and, ios; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `ActionDock` falta em ios; Componente `Card` falta em and, ios; Componente `Checkbox` falta em ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `SetTimer` falta em and, ios; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios | C01, C02, C03 | — | E13 |
| V11 | 2026-12-24 | só ios: Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` falta em ios; Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios; Componente `ActionDock` falta em ios; Componente `Card` falta em ios; Componente `Checkbox` falta em ios; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `SetTimer` falta em ios; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios | C01, C02, C03 | — | E14 |
| V12 | 2026-12-25 | só sau: Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` adb9cccc→e44dd000 | C01, C02, C03 | — | E15 |
| V13 | 2026-12-25 | só web: Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` falta em and, ios, web | — | C01: o app já lia workoutName como campo opcional, e nenhum código dele muda; C02: o app já lia workoutName como campo opcional, e nenhum código dele muda; C03: o app já lia workoutName como campo opcional, e nenhum código dele muda | E12 |
| V14 | 2026-12-25 | só and: Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` falta em and, ios | — | C01: o app já lia workoutName como campo opcional, e nenhum código dele muda; C02: o app já lia workoutName como campo opcional, e nenhum código dele muda; C03: o app já lia workoutName como campo opcional, e nenhum código dele muda | E13 |
| V15 | 2026-12-25 | só ios: Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` falta em ios | — | C01: o app já lia workoutName como campo opcional, e nenhum código dele muda; C02: o app já lia workoutName como campo opcional, e nenhum código dele muda; C03: o app já lia workoutName como campo opcional, e nenhum código dele muda | E14 |
| V16 | 2026-12-26 | só ios: Tela `saude-e-exercicios/ExecucaoTreino` ba7ab227→bf699a3a | C01, C02, C03 | — | E16 |
| V17 | 2026-12-26 | só web: Tela `saude-e-exercicios/ExecucaoTreino` falta em and, web | — | C01: a tela só mudou o ícone e a linha do exercício por tempo, fora deste requisito, e nenhum código desta plataforma mudou por isso; C02: a tela só mudou o ícone e a linha do exercício por tempo, fora deste requisito, e nenhum código desta plataforma mudou por isso; C03: a tela só mudou o ícone e a linha do exercício por tempo, fora deste requisito, e nenhum código desta plataforma mudou por isso | E12 |
| V18 | 2026-12-26 | só and: Tela `saude-e-exercicios/ExecucaoTreino` falta em and | — | C01: a tela só mudou o ícone e a linha do exercício por tempo, fora deste requisito, e nenhum código desta plataforma mudou por isso; C02: a tela só mudou o ícone e a linha do exercício por tempo, fora deste requisito, e nenhum código desta plataforma mudou por isso; C03: a tela só mudou o ícone e a linha do exercício por tempo, fora deste requisito, e nenhum código desta plataforma mudou por isso | E13 |
| V19 | 2026-12-27 | só ios: Tela `saude-e-exercicios/BibliotecaExercicios` 74642d7f→055145cd; Tela `saude-e-exercicios/ExecucaoTreino` bf699a3a→25a27224 | C01, C02, C03 | — | E17 |
| V20 | 2026-12-27 | só and: Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, web; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, web | C01, C02, C03 | — | E18 |
| V21 | 2026-12-27 | só sau, web: Tela `saude-e-exercicios/BibliotecaExercicios` falta em web; Tela `saude-e-exercicios/ExecucaoTreino` falta em web | C01, C02, C03 | — | E19 |
| V22 | 2026-12-31 | só ios: Tela `saude-e-exercicios/BibliotecaExercicios` 055145cd→bea0fa99; Tela `saude-e-exercicios/ExecucaoTreino` 25a27224→a1d889b2 | C01, C02, C03 | — | E21 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
