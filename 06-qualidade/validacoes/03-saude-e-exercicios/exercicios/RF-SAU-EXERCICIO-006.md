---
id: VAL-RF-SAU-EXERCICIO-006
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app]
rf: RF-SAU-EXERCICIO-006
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-30
---

# Validação — RF-SAU-EXERCICIO-006 Recordes pessoais por exercício

Requisito: [RF-SAU-EXERCICIO-006](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario/README.md#rf-sau-exercicio-006--recordes-pessoais-por-exercício) · capacidade `exercicios` · matriz: [RF-SAU-EXERCICIO-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXERCICIO-006` | `117554cfbaee0417` | E2 |
| Cenário | `Recorde na sessão` | `e3621e8e9df9f288` | E2 |
| Cenário | `Lista de recordes` | `691c3c0d7b4ea028` | E2 |
| Cenário | `Primeira vez não é recorde` | `8e756e6855461b13` | E2 |
| RN | `RN-SAU-EXERCICIO-006` | `3f441f5421707e89` | E2 |
| RN | `RN-SAU-EXERCICIO-007` | `c3b7a9aa285e8103` | E2 |
| Contrato | `codigo/contratos/health/commands/DeleteWorkoutSession.v1.json` | `fb318efc16e94d88` | E2 |
| Contrato | `codigo/contratos/health/queries/ListPersonalRecords.v1.json` | `d93e8e249e338abd` | E16 |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` | `ed5380d6d5534519` | E16 |
| Tela | `saude-e-exercicios/BibliotecaExercicios` | `055145cdb1055049` | E23 |
| Tela | `saude-e-exercicios/ResumoTreino` | `3cdc9d509be9fcc2` | E16 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E16 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `45548f5420e11dbb` | E16 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E16 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `MuscleMap` | `e811b723aa42df93` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E16 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 |
| Componente | `Sheet` | `3bc0c698c67722db` | E16 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E16 |
| Componente | `StatGroup` | `cc5cce7564c42049` | E2 |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E16 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXERCICIO-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Recorde na sessão | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E18 | passou |
| C01 Recorde na sessão | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio006Test.kt` | Local (JVM, Gradle) | E22 | passou |
| C01 Recorde na sessão | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-006.test.tsx` | Local (Vitest) | E21 | passou |
| C02 Lista de recordes | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E18 | passou |
| C02 Lista de recordes | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio006Test.kt` | Local (JVM, Gradle) | E22 | passou |
| C02 Lista de recordes | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-006.test.tsx` | Local (Vitest) | E21 | passou |
| C03 Primeira vez não é recorde | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E18 | passou |
| C03 Primeira vez não é recorde | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio006Test.kt` | Local (JVM, Gradle) | E22 | passou |
| C03 Primeira vez não é recorde | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-006.test.tsx` | Local (Vitest) | E21 | passou |
| C01 Recorde na sessão | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio006Tests.swift` | Local (swift test, macOS) | E23 | passou |
| C01 Recorde na sessão | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio006ScreenTests.swift` | Local (swift test, macOS) | E23 | passou |
| C01 Recorde na sessão | ios | screenshot (swift-snapshot-testing, comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (simulador iPhone 18 Pro Max) | E23 | passou |
| C02 Lista de recordes | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio006Tests.swift` | Local (swift test, macOS) | E23 | passou |
| C02 Lista de recordes | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio006ScreenTests.swift` | Local (swift test, macOS) | E23 | passou |
| C02 Lista de recordes | ios | screenshot (swift-snapshot-testing, comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (simulador iPhone 18 Pro Max) | E23 | passou |
| C03 Primeira vez não é recorde | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio006Tests.swift` | Local (swift test, macOS) | E23 | passou |
| C03 Primeira vez não é recorde | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio006ScreenTests.swift` | Local (swift test, macOS) | E23 | passou |
| C03 Primeira vez não é recorde | ios | screenshot (swift-snapshot-testing, comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (simulador iPhone 18 Pro Max) | E23 | passou |
| C01 Recorde na sessão | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionHistoryScreenTest.kt` | Local (JVM, Gradle) | E22 | passou |
| C02 Lista de recordes | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/ExerciseScreenTest.kt` | Local (JVM, Gradle) | E22 | passou |
| C03 Primeira vez não é recorde | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/ExerciseScreenTest.kt` | Local (JVM, Gradle) | E22 | passou |
| C03 Primeira vez não é recorde | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionHistoryScreenTest.kt` | Local (JVM, Gradle) | E22 | passou |
| C03 Primeira vez não é recorde | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/capturas/sessao/SessionScreenshotTest.kt` | Local (JVM, Gradle) | E22 | passou |
| C01 Recorde na sessão | agente | unidade | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E17 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-16 | `6cea1580` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois da aprovação da r22 e do merge da main. Suítes: serviço 207+89, web-app 150+101+61, Android 436 JVM (200 capturas Roborazzi), iOS 86+145+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E4 | 2026-12-17 | `830bfa0c5` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E5 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E6 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E7 | 2026-12-17 | `a290e7dd1` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E8 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E9 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E10 | 2026-12-17 | `1af13be4e` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#293 |
| E11 | 2026-12-17 | `5124bd9be` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E12 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E13 | 2026-12-24 | `610cd16ab` | Local (Vitest) | passou | PR das sessões ordenadas por instante no web; workouts 353 testes e as capturas do Chromium das telas do RF, todas acima de 98% |
| E14 | 2026-12-24 | `ced580eaf` | Local (Vitest) | passou | PR das sessões ordenadas por instante no web; suítes do servico-saude |
| E15 | 2026-12-24 | `1ad55406f` | Local (JVM, Gradle) | passou | [PR 623](https://github.com/titsch-guilherme/my-family-pal/pull/623); módulos Android do 03, 791 testes; o app-android do 03 não mudou depois |
| E16 | 2026-12-24 | `fff300362` | Local (swift test, macOS) | passou | [PR 623](https://github.com/titsch-guilherme/my-family-pal/pull/623); Workouts 251 testes; o app-ios do 03 não mudou depois |
| E17 | 2026-12-25 | `00dcfc118` | Local Linux (nuvem): Vitest (serviço: command-side 291, query-side 173; web-app: workouts 386, goals 119, ui-web 133; api-agente 606), teclado e capturas no Chromium | passou | PR my-family-pal#516, revisão, depois da junção com a `main` |
| E18 | 2026-12-26 | `fa9f48b1ea` | Local (Vitest) | passou | [PR 808](https://github.com/titsch-guilherme/my-family-pal/pull/808); web-app: workouts 418, goals 132, ui-web 135, shell 157; servico-saude: command-side 304, query-side 181; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E19 | 2026-12-26 | `fa9f48b1ea` | Local (Vitest) | passou | [PR 808](https://github.com/titsch-guilherme/my-family-pal/pull/808); web-app: workouts 418, goals 132, ui-web 135, shell 157; servico-saude: command-side 304, query-side 181; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E20 | 2026-12-26 | `961d0fa405` | Local (swift test, macOS; capturas no simulador iPhone 18 Pro Max) | passou | [PR 911](https://github.com/titsch-guilherme/my-family-pal/pull/911), branch `claude/historico-e-recordes-ios`; app-ios workouts 300, goals 105, core 131, capturas 99 e 3 jornadas simuladas do Maestro |
| E21 | 2026-12-30 | `610699a451` | Local (Vitest e capturas no Chromium) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: web-app: workouts 506, goals 180, ui-web 138, sem falha; capturas refeitas em `2cde7b2646` e, na tela `treinos-plano-visao-geral`, em `fc0be0b754`, em 97% ou mais; o código dessas telas não mudou até `610699a451` |
| E22 | 2026-12-30 | `610699a451` | Local (JVM, Gradle e capturas Roborazzi) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-android: 1.219 testes, sem falha; capturas refeitas no PR 1008 |
| E23 | 2026-12-30 | `610699a451` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-ios: Core 197, Workouts 623, Goals 204 e capturas do 03 138 testes, sem falha; capturas refeitas neste PR |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-16 | Tela `saude-e-exercicios/BibliotecaExercicios` 2d2bab5f→05b121d4 | C01, C02, C03 | — | E3 |
| V3 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` 5e8f9786→c45b4434; Tela `saude-e-exercicios/BibliotecaExercicios` 05b121d4→e66aab34; Tela `saude-e-exercicios/ResumoTreino` 2d363f83→2da0fd57; Componente `StepProgress` novo | C01, C02, C03 | — | E5 |
| V4 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `ActionDock` 8b6041c4→d67f7589; Componente `NavigationRail` 4feab192→6018bfc4; Componente `Sheet` d93df143→3bc0c698; Componente `StepProgress` falta em and, ios | C01, C02, C03 | — | E6 |
| V5 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` e66aab34→17035746; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios | C01, C02, C03 | — | E7 |
| V6 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` 17035746→6186bb39; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios | C01, C02, C03 | — | E8 |
| V7 | 2026-12-17 | só and: Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios | C01, C02, C03 | — | E11 |
| V8 | 2026-12-24 | só web: Contrato `codigo/contratos/health/queries/ListPersonalRecords.v1.json` 8e39c5b8→d93e8e24; Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` falta em ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` 6186bb39→74642d7f; Tela `saude-e-exercicios/ResumoTreino` 2da0fd57→3cdc9d50; Componente `ActionDock` falta em ios; Componente `Card` b0220584→45548f54; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` 40edabe7→4043294f; Componente `StepProgress` falta em ios | C01, C02, C03 | — | E13 |
| V9 | 2026-12-24 | só sau: Contrato `codigo/contratos/health/queries/ListPersonalRecords.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` falta em ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `ActionDock` falta em ios; Componente `Card` falta em and, ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em and, ios; Componente `StepProgress` falta em ios | C01, C02, C03 | — | E14 |
| V10 | 2026-12-24 | só and: Contrato `codigo/contratos/health/queries/ListPersonalRecords.v1.json` falta em and, ios; Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` falta em ios; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `ActionDock` falta em ios; Componente `Card` falta em and, ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em and, ios; Componente `StepProgress` falta em ios | C01, C02, C03 | — | E15 |
| V11 | 2026-12-24 | só ios: Contrato `codigo/contratos/health/queries/ListPersonalRecords.v1.json` falta em ios; Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` falta em ios; Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios; Tela `saude-e-exercicios/ResumoTreino` falta em ios; Componente `ActionDock` falta em ios; Componente `Card` falta em ios; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em ios; Componente `StepProgress` falta em ios | C01, C02, C03 | — | E16 |
| V12 | 2026-12-25 | só agente, sau, web: Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` c45b4434→ed5380d6 | C01, C02, C03 | — | E17 |
| V13 | 2026-12-25 | só and: Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` falta em and, ios | — | C01: o cenário não mudou, e o código deste app também não, o contrato só ganha um máximo maior, e o relógio da série entra com o PR da plataforma; C02: o cenário não mudou, e o código deste app também não, o contrato só ganha um máximo maior, e o relógio da série entra com o PR da plataforma; C03: o cenário não mudou, e o código deste app também não, o contrato só ganha um máximo maior, e o relógio da série entra com o PR da plataforma | E15 |
| V14 | 2026-12-25 | só ios: Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` falta em ios | — | C01: o cenário não mudou, e o código deste app também não, o contrato só ganha um máximo maior, e o relógio da série entra com o PR da plataforma; C02: o cenário não mudou, e o código deste app também não, o contrato só ganha um máximo maior, e o relógio da série entra com o PR da plataforma; C03: o cenário não mudou, e o código deste app também não, o contrato só ganha um máximo maior, e o relógio da série entra com o PR da plataforma | E16 |
| V15 | 2026-12-30 | só web: Tela `saude-e-exercicios/BibliotecaExercicios` 74642d7f→055145cd | C01, C02, C03 | — | E21 |
| V16 | 2026-12-30 | só and: Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios | C01, C02, C03 | — | E22 |
| V17 | 2026-12-30 | só ios: Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios | C01, C02, C03 | — | E23 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
