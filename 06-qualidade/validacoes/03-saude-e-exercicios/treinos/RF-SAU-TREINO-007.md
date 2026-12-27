---
id: VAL-RF-SAU-TREINO-007
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app]
rf: RF-SAU-TREINO-007
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-26
---

# Validação — RF-SAU-TREINO-007 Registrar sessão de treino realizada

Requisito: [RF-SAU-TREINO-007](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-007--registrar-sessão-de-treino-realizada) · capacidade `treinos` · matriz: [RF-SAU-TREINO-007](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-TREINO-007` | `e07939191d83b36b` | E3 |
| Cenário | `Registrar sessão` | `801775200c7e9e38` | E2 |
| Cenário | `Sessão com ajustes` | `071259ad5b9ca3c4` | E2 |
| Cenário | `Dependente com conta vinculada` | `84641f626d453c8d` | E2 |
| Cenário | `Registro rápido sem a execução (pedido de 2026-12-15, TRE-02)` | `e082f8218f2f2e1a` | E3 |
| Cenário | `Registro rápido de um dia anterior` | `8cf67d1be75dc5ae` | E3 |
| Cenário | `Treino em andamento` | `46962bf8e984f59d` | E3 |
| RN | `RN-SAU-TREINO-006` | `5361cd5673bacc10` | E3 |
| Contrato | `codigo/contratos/health/commands/DeleteWorkoutSession.v1.json` | `fb318efc16e94d88` | E2 |
| Contrato | `codigo/contratos/health/commands/LogWorkoutSession.v1.json` | `716b8b2a159c25ec` | E3 |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` | `ed5380d6d5534519` | E3 |
| Contrato | `codigo/contratos/health/events/WorkoutSessionCompleted.v1.json` | `c84a0edbc907edb6` | E2 |
| Contrato | `codigo/contratos/health/events/WorkoutSessionDeleted.v1.json` | `37fb3402e792b0b3` | E2 |
| Contrato | `codigo/contratos/health/events/WorkoutSessionUpdated.v1.json` | `c4d23a7fcf1f6865` | E2 |
| Tela | `saude-e-exercicios/ResumoTreino` | `3cdc9d509be9fcc2` | E3 |
| Tela | `saude-e-exercicios/TreinosPlano` | `ae9fbef8a43ad6fe` | E3 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E3 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E3 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E3 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `45548f5420e11dbb` | E3 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E3 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E3 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E3 |
| Componente | `MuscleMap` | `e811b723aa42df93` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E3 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E3 |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E3 |
| Componente | `Sheet` | `3bc0c698c67722db` | E3 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E3 |
| Componente | `StatGroup` | `cc5cce7564c42049` | E2 |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E3 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E3 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-TREINO-007` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Registrar sessão | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E11 | passou |
| C01 Registrar sessão | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauTreino007Test.kt` | Local (JVM, Gradle) | E13 | passou |
| C01 Registrar sessão | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-007.test.tsx` | Local (Vitest) | E12 | passou |
| C02 Sessão com ajustes | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E11 | passou |
| C02 Sessão com ajustes | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauTreino007Test.kt` | Local (JVM, Gradle) | E13 | passou |
| C02 Sessão com ajustes | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-007.test.tsx` | Local (Vitest) | E12 | passou |
| C03 Dependente com conta vinculada | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E11 | passou |
| C03 Dependente com conta vinculada | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauTreino007Test.kt` | Local (JVM, Gradle) | E13 | passou |
| C03 Dependente com conta vinculada | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-007.test.tsx` | Local (Vitest) | E12 | passou |
| C01 Registrar sessão | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino007Tests.swift` | Local (swift test, macOS) | E14 | passou |
| C01 Registrar sessão | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino007ScreenTests.swift` | Local (swift test, macOS) | E14 | passou |
| C02 Sessão com ajustes | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino007Tests.swift` | Local (swift test, macOS) | E14 | passou |
| C02 Sessão com ajustes | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino007ScreenTests.swift` | Local (swift test, macOS) | E14 | passou |
| C03 Dependente com conta vinculada | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino007Tests.swift` | Local (swift test, macOS) | E14 | passou |
| C03 Dependente com conta vinculada | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino007ScreenTests.swift` | Local (swift test, macOS) | E14 | passou |
| C01 Registrar sessão | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionHistoryScreenTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C02 Sessão com ajustes | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionHistoryScreenTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C03 Dependente com conta vinculada | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionHistoryScreenTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C04 Registro rápido sem a execução (pedido de 2026-12-15, TRE-02) | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E11 | passou |
| C04 Registro rápido sem a execução (pedido de 2026-12-15, TRE-02) | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino007RegistroRapidoTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C04 Registro rápido sem a execução (pedido de 2026-12-15, TRE-02) | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C04 Registro rápido sem a execução (pedido de 2026-12-15, TRE-02) | and | screenshot (Roborazzi, comparado ao protótipo) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/capturas/plano/PlanScreenshotTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C04 Registro rápido sem a execução (pedido de 2026-12-15, TRE-02) | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-007.test.tsx` | Local (Vitest) | E12 | passou |
| C04 Registro rápido sem a execução (pedido de 2026-12-15, TRE-02) | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E12 | passou |
| C04 Registro rápido sem a execução (pedido de 2026-12-15, TRE-02) | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino007QuickLogTests.swift` | Local (swift test, macOS) | E14 | passou |
| C04 Registro rápido sem a execução (pedido de 2026-12-15, TRE-02) | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino007ScreenTests.swift` | Local (swift test, macOS) | E14 | passou |
| C04 Registro rápido sem a execução (pedido de 2026-12-15, TRE-02) | ios | screenshot (swift-snapshot-testing, comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (simulador iPhone 18 Pro Max) | E14 | passou |
| C05 Registro rápido de um dia anterior | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E11 | passou |
| C05 Registro rápido de um dia anterior | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino007RegistroRapidoTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C05 Registro rápido de um dia anterior | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C05 Registro rápido de um dia anterior | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-007.test.tsx` | Local (Vitest) | E12 | passou |
| C05 Registro rápido de um dia anterior | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino007QuickLogTests.swift` | Local (swift test, macOS) | E14 | passou |
| C05 Registro rápido de um dia anterior | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino007ScreenTests.swift` | Local (swift test, macOS) | E14 | passou |
| C06 Treino em andamento | sau | N/A | N/A — sem camada do serviço na tabela de casos: a tela esconde a ação | — | — | — |
| C06 Treino em andamento | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino007RegistroRapidoTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C06 Treino em andamento | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C06 Treino em andamento | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-007.test.tsx` | Local (Vitest) | E12 | passou |
| C06 Treino em andamento | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino007ScreenTests.swift` | Local (swift test, macOS) | E14 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest, swift test e JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#256; suítes inteiras de and, ios, sau, web, depois da mudança do Sheet e do ActionDock |
| E4 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E5 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E6 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E7 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E8 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E9 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E10 | 2026-12-18 | `5b2a4bbf7` | Local macOS: JVM (Gradle), Maestro e jornadas do Android contra dev, Vitest | passou | PR titsch-guilherme/my-family-pal#342; suítes inteiras de and e web do 03 depois da mudança do `Card` na main |
| E11 | 2026-12-23 | `1742fe70` | Local Linux (Vitest) | passou | PR titsch-guilherme/my-family-pal#424; suítes do serviço: command-side 241 e query-side 100, todas passaram, com a recusa de data de mais de 30 dias |
| E12 | 2026-12-23 | `7b18ad13` | Local Linux (Vitest; capturas no Chromium) | passou | PR titsch-guilherme/my-family-pal#424; web-app: workouts 281 testes e as capturas da tela de planos |
| E13 | 2026-12-24 | `650171fd2` | Local macOS: JVM (Gradle), Roborazzi, Maestro simulado e jornadas do Android contra dev (emulador de referência) | passou | [PR 561](https://github.com/titsch-guilherme/my-family-pal/pull/561); Android: 798 testes do módulo 03, 2 fluxos simulados e as jornadas do 03 |
| E14 | 2026-12-26 | `f5b6b904e` | Local (swift test, macOS; capturas no simulador iPhone 18 Pro Max) | passou | [PR 911](https://github.com/titsch-guilherme/my-family-pal/pull/911), branch `claude/registrar-feito-ios`; app-ios workouts 332 testes e 256 capturas da tela de treinos, 3 de "registrado" aceitas na DEC-2112 |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-16 | Componente `ActionDock` 8b6041c4→d67f7589; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03 | — | E3 |
| V3 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/LogWorkoutSession.v1.json` b2ab416b→bbbe8c0f; Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` 5e8f9786→c45b4434; Tela `saude-e-exercicios/ResumoTreino` 2d363f83→2da0fd57; Componente `StepProgress` novo | C01, C02, C03 | — | E4 |
| V4 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/LogWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `NavigationRail` 4feab192→6018bfc4; Componente `StepProgress` falta em and, ios | C01, C02, C03 | — | E5 |
| V5 | 2026-12-17 | só and: Contrato `codigo/contratos/health/commands/LogWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `StepProgress` falta em and, ios | C01, C02, C03 | — | E8 |
| V6 | 2026-12-18 | só and, web: Contrato `codigo/contratos/health/commands/LogWorkoutSession.v1.json` falta em ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` falta em ios, sau; Tela `saude-e-exercicios/ResumoTreino` falta em ios; Componente `Card` b0220584→45548f54; Componente `NavigationRail` falta em ios; Componente `StepProgress` falta em ios | C01, C02, C03 | — | E10 |
| V7 | 2026-12-23 | só sau: RF `RF-SAU-TREINO-007` 72bc4637→e0793919; Cenário `Registro rápido sem a execução (pedido de 2026-12-15, TRE-02)` novo; Cenário `Registro rápido de um dia anterior` novo; Cenário `Treino em andamento` novo; RN `RN-SAU-TREINO-006` 057fb605→5361cd56; Contrato `codigo/contratos/health/commands/LogWorkoutSession.v1.json` bbbe8c0f→66a3096b; Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` falta em ios, sau; Tela `saude-e-exercicios/ResumoTreino` 2da0fd57→caf2074f; Tela `saude-e-exercicios/TreinosPlano` novo; Componente `Avatar` novo; Componente `Badge` novo; Componente `Card` falta em ios; Componente `Chip` novo; Componente `EmptyState` novo; Componente `ListItem` novo; Componente `NavigationRail` falta em ios; Componente `SegmentedControl` novo; Componente `SetRow` novo; Componente `StepProgress` falta em ios; Componente `TabBar` novo | C01, C02, C03, C04, C05, C06 | — | E11 |
| V8 | 2026-12-23 | só web: RF `RF-SAU-TREINO-007` falta em and, ios, web; Cenário `Registro rápido sem a execução (pedido de 2026-12-15, TRE-02)` falta em and, ios, web; Cenário `Registro rápido de um dia anterior` falta em and, ios, web; Cenário `Treino em andamento` falta em and, ios, web; RN `RN-SAU-TREINO-006` falta em and, ios, web; Contrato `codigo/contratos/health/commands/LogWorkoutSession.v1.json` falta em and, ios, web; Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` falta em ios; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios, web; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios, web; Componente `Avatar` falta em and, ios, web; Componente `Badge` falta em and, ios, web; Componente `Card` falta em ios; Componente `Chip` falta em and, ios, web; Componente `EmptyState` falta em and, ios, web; Componente `ListItem` falta em and, ios, web; Componente `NavigationRail` falta em ios; Componente `SegmentedControl` falta em and, ios, web; Componente `SetRow` falta em and, ios, web; Componente `StepProgress` falta em ios; Componente `TabBar` falta em and, ios, web | C01, C02, C03, C04, C05, C06 | — | E12 |
| V9 | 2026-12-23 | só web: RF `RF-SAU-TREINO-007` falta em and, ios; Cenário `Registro rápido sem a execução (pedido de 2026-12-15, TRE-02)` falta em and, ios; Cenário `Registro rápido de um dia anterior` falta em and, ios; Cenário `Treino em andamento` falta em and, ios; RN `RN-SAU-TREINO-006` falta em and, ios; Contrato `codigo/contratos/health/commands/LogWorkoutSession.v1.json` falta em and, ios; Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` falta em ios; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Tela `saude-e-exercicios/TreinosPlano` 61fc5d7f→caa361d9; Componente `Avatar` falta em and, ios; Componente `Badge` falta em and, ios; Componente `Card` falta em ios; Componente `Chip` falta em and, ios; Componente `EmptyState` falta em and, ios; Componente `ListItem` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `SegmentedControl` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `StepProgress` falta em ios; Componente `TabBar` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E12 |
| V10 | 2026-12-23 | só and: RF `RF-SAU-TREINO-007` falta em and, ios; Cenário `Registro rápido sem a execução (pedido de 2026-12-15, TRE-02)` falta em and, ios; Cenário `Registro rápido de um dia anterior` falta em and, ios; Cenário `Treino em andamento` falta em and, ios; RN `RN-SAU-TREINO-006` falta em and, ios; Contrato `codigo/contratos/health/commands/LogWorkoutSession.v1.json` falta em and, ios; Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` falta em ios; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `Avatar` falta em and, ios; Componente `Badge` falta em and, ios; Componente `Card` falta em ios; Componente `Chip` falta em and, ios; Componente `EmptyState` falta em and, ios; Componente `ListItem` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `SegmentedControl` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `StepProgress` falta em ios; Componente `TabBar` falta em and, ios | — | C01: o texto, a regra e o contrato mudaram só para o registro rápido, e o código deste app não mudou; C02: o texto, a regra e o contrato mudaram só para o registro rápido, e o código deste app não mudou; C03: o texto, a regra e o contrato mudaram só para o registro rápido, e o código deste app não mudou; C04: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C05: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C06: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma | E10 |
| V11 | 2026-12-23 | só ios: RF `RF-SAU-TREINO-007` falta em ios; Cenário `Registro rápido sem a execução (pedido de 2026-12-15, TRE-02)` falta em ios; Cenário `Registro rápido de um dia anterior` falta em ios; Cenário `Treino em andamento` falta em ios; RN `RN-SAU-TREINO-006` falta em ios; Contrato `codigo/contratos/health/commands/LogWorkoutSession.v1.json` falta em ios; Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` falta em ios; Tela `saude-e-exercicios/ResumoTreino` falta em ios; Tela `saude-e-exercicios/TreinosPlano` falta em ios; Componente `Avatar` falta em ios; Componente `Badge` falta em ios; Componente `Card` falta em ios; Componente `Chip` falta em ios; Componente `EmptyState` falta em ios; Componente `ListItem` falta em ios; Componente `NavigationRail` falta em ios; Componente `SegmentedControl` falta em ios; Componente `SetRow` falta em ios; Componente `StepProgress` falta em ios; Componente `TabBar` falta em ios | — | C01: o texto, a regra e o contrato mudaram só para o registro rápido, e o código deste app não mudou; C02: o texto, a regra e o contrato mudaram só para o registro rápido, e o código deste app não mudou; C03: o texto, a regra e o contrato mudaram só para o registro rápido, e o código deste app não mudou; C04: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C05: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C06: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma | E3 |
| V12 | 2026-12-24 | só and: Tela `saude-e-exercicios/TreinosPlano` caa361d9→ae9fbef8; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03, C04, C05, C06 | — | E13 |
| V13 | 2026-12-24 | só web: Tela `saude-e-exercicios/TreinosPlano` falta em ios, web; Componente `Snackbar` falta em ios, web | — | C01: a tela mudou só no Novo treino e o Snackbar mudou só de posição, sem efeito neste cenário; C02: a tela mudou só no Novo treino e o Snackbar mudou só de posição, sem efeito neste cenário; C03: a tela mudou só no Novo treino e o Snackbar mudou só de posição, sem efeito neste cenário; C04: a tela mudou só no Novo treino e o Snackbar mudou só de posição, sem efeito neste cenário; C05: a tela mudou só no Novo treino e o Snackbar mudou só de posição, sem efeito neste cenário; C06: a tela mudou só no Novo treino e o Snackbar mudou só de posição, sem efeito neste cenário | E12 |
| V14 | 2026-12-24 | só ios: Tela `saude-e-exercicios/TreinosPlano` falta em ios; Componente `Snackbar` falta em ios | — | C01: a tela mudou só no Novo treino e o Snackbar mudou só de posição, sem efeito neste cenário; C02: a tela mudou só no Novo treino e o Snackbar mudou só de posição, sem efeito neste cenário; C03: a tela mudou só no Novo treino e o Snackbar mudou só de posição, sem efeito neste cenário; C04: cenário ainda sem código no iPhone, entra com o PR da plataforma; C05: cenário ainda sem código no iPhone, entra com o PR da plataforma; C06: cenário ainda sem código no iPhone, entra com o PR da plataforma | E3 |
| V15 | 2026-12-24 | só and: Tela `saude-e-exercicios/ResumoTreino` caf2074f→17ff394d | — | C01: a tela ganhou só os estados do treino já salvo (RF-SAU-EXECUCAO-017), sem mudar os estados que este cenário usa; C02: a tela ganhou só os estados do treino já salvo (RF-SAU-EXECUCAO-017), sem mudar os estados que este cenário usa; C03: a tela ganhou só os estados do treino já salvo (RF-SAU-EXECUCAO-017), sem mudar os estados que este cenário usa; C04: a tela ganhou só os estados do treino já salvo (RF-SAU-EXECUCAO-017), sem mudar os estados que este cenário usa; C05: a tela ganhou só os estados do treino já salvo (RF-SAU-EXECUCAO-017), sem mudar os estados que este cenário usa; C06: a tela ganhou só os estados do treino já salvo (RF-SAU-EXECUCAO-017), sem mudar os estados que este cenário usa | E13 |
| V16 | 2026-12-24 | só web: Tela `saude-e-exercicios/ResumoTreino` falta em ios, web | — | C01: a tela ganhou só os estados do treino já salvo (RF-SAU-EXECUCAO-017), sem mudar os estados que este cenário usa; C02: a tela ganhou só os estados do treino já salvo (RF-SAU-EXECUCAO-017), sem mudar os estados que este cenário usa; C03: a tela ganhou só os estados do treino já salvo (RF-SAU-EXECUCAO-017), sem mudar os estados que este cenário usa; C04: a tela ganhou só os estados do treino já salvo (RF-SAU-EXECUCAO-017), sem mudar os estados que este cenário usa; C05: a tela ganhou só os estados do treino já salvo (RF-SAU-EXECUCAO-017), sem mudar os estados que este cenário usa; C06: a tela ganhou só os estados do treino já salvo (RF-SAU-EXECUCAO-017), sem mudar os estados que este cenário usa | E12 |
| V17 | 2026-12-24 | só ios: Tela `saude-e-exercicios/ResumoTreino` falta em ios | — | C01: a tela ganhou só os estados do treino já salvo (RF-SAU-EXECUCAO-017), sem mudar os estados que este cenário usa; C02: a tela ganhou só os estados do treino já salvo (RF-SAU-EXECUCAO-017), sem mudar os estados que este cenário usa; C03: a tela ganhou só os estados do treino já salvo (RF-SAU-EXECUCAO-017), sem mudar os estados que este cenário usa; C04: cenário ainda sem código no iPhone, entra com o PR da plataforma; C05: cenário ainda sem código no iPhone, entra com o PR da plataforma; C06: cenário ainda sem código no iPhone, entra com o PR da plataforma | E3 |
| V18 | 2026-12-24 | só and: Tela `saude-e-exercicios/ResumoTreino` 17ff394d→3cdc9d50 | — | C01: a tela mudou só nos estados semRede (séries sem edição) e semRecorde (passos sem marca de feito), que este cenário não usa; C02: a tela mudou só nos estados semRede (séries sem edição) e semRecorde (passos sem marca de feito), que este cenário não usa; C03: a tela mudou só nos estados semRede (séries sem edição) e semRecorde (passos sem marca de feito), que este cenário não usa; C04: a tela mudou só nos estados semRede (séries sem edição) e semRecorde (passos sem marca de feito), que este cenário não usa; C05: a tela mudou só nos estados semRede (séries sem edição) e semRecorde (passos sem marca de feito), que este cenário não usa; C06: a tela mudou só nos estados semRede (séries sem edição) e semRecorde (passos sem marca de feito), que este cenário não usa | E13 |
| V19 | 2026-12-24 | só web: Tela `saude-e-exercicios/ResumoTreino` falta em ios, web | — | C01: a tela mudou só nos estados semRede (séries sem edição) e semRecorde (passos sem marca de feito), que este cenário não usa; C02: a tela mudou só nos estados semRede (séries sem edição) e semRecorde (passos sem marca de feito), que este cenário não usa; C03: a tela mudou só nos estados semRede (séries sem edição) e semRecorde (passos sem marca de feito), que este cenário não usa; C04: a tela mudou só nos estados semRede (séries sem edição) e semRecorde (passos sem marca de feito), que este cenário não usa; C05: a tela mudou só nos estados semRede (séries sem edição) e semRecorde (passos sem marca de feito), que este cenário não usa; C06: a tela mudou só nos estados semRede (séries sem edição) e semRecorde (passos sem marca de feito), que este cenário não usa | E12 |
| V20 | 2026-12-24 | só ios: Tela `saude-e-exercicios/ResumoTreino` falta em ios | — | C01: a tela mudou só nos estados semRede (séries sem edição) e semRecorde (passos sem marca de feito), que este cenário não usa; C02: a tela mudou só nos estados semRede (séries sem edição) e semRecorde (passos sem marca de feito), que este cenário não usa; C03: a tela mudou só nos estados semRede (séries sem edição) e semRecorde (passos sem marca de feito), que este cenário não usa; C04: cenário ainda sem código no iPhone, entra com o PR da plataforma; C05: cenário ainda sem código no iPhone, entra com o PR da plataforma; C06: cenário ainda sem código no iPhone, entra com o PR da plataforma | E3 |
| V21 | 2026-12-25 | só sau: Contrato `codigo/contratos/health/commands/LogWorkoutSession.v1.json` 66a3096b→716b8b2a; Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` c45b4434→ed5380d6 | — | C01: os contratos só aumentaram o limite da duração de uma série (7.200 para 21.600 s), que este cenário não usa; C02: os contratos só aumentaram o limite da duração de uma série (7.200 para 21.600 s), que este cenário não usa; C03: os contratos só aumentaram o limite da duração de uma série (7.200 para 21.600 s), que este cenário não usa; C04: os contratos só aumentaram o limite da duração de uma série (7.200 para 21.600 s), que este cenário não usa; C05: os contratos só aumentaram o limite da duração de uma série (7.200 para 21.600 s), que este cenário não usa; C06: os contratos só aumentaram o limite da duração de uma série (7.200 para 21.600 s), que este cenário não usa | E11 |
| V22 | 2026-12-25 | só and: Contrato `codigo/contratos/health/commands/LogWorkoutSession.v1.json` falta em and, ios, web; Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` falta em and, ios, web | — | C01: os contratos só aumentaram o limite da duração de uma série (7.200 para 21.600 s), que este cenário não usa; C02: os contratos só aumentaram o limite da duração de uma série (7.200 para 21.600 s), que este cenário não usa; C03: os contratos só aumentaram o limite da duração de uma série (7.200 para 21.600 s), que este cenário não usa; C04: os contratos só aumentaram o limite da duração de uma série (7.200 para 21.600 s), que este cenário não usa; C05: os contratos só aumentaram o limite da duração de uma série (7.200 para 21.600 s), que este cenário não usa; C06: os contratos só aumentaram o limite da duração de uma série (7.200 para 21.600 s), que este cenário não usa | E13 |
| V23 | 2026-12-25 | só web: Contrato `codigo/contratos/health/commands/LogWorkoutSession.v1.json` falta em ios, web; Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` falta em ios, web | — | C01: os contratos só aumentaram o limite da duração de uma série (7.200 para 21.600 s), que este cenário não usa; C02: os contratos só aumentaram o limite da duração de uma série (7.200 para 21.600 s), que este cenário não usa; C03: os contratos só aumentaram o limite da duração de uma série (7.200 para 21.600 s), que este cenário não usa; C04: os contratos só aumentaram o limite da duração de uma série (7.200 para 21.600 s), que este cenário não usa; C05: os contratos só aumentaram o limite da duração de uma série (7.200 para 21.600 s), que este cenário não usa; C06: os contratos só aumentaram o limite da duração de uma série (7.200 para 21.600 s), que este cenário não usa | E12 |
| V24 | 2026-12-25 | só ios: Contrato `codigo/contratos/health/commands/LogWorkoutSession.v1.json` falta em ios; Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` falta em ios | — | C01: os contratos só aumentaram o limite da duração de uma série (7.200 para 21.600 s), que este cenário não usa; C02: os contratos só aumentaram o limite da duração de uma série (7.200 para 21.600 s), que este cenário não usa; C03: os contratos só aumentaram o limite da duração de uma série (7.200 para 21.600 s), que este cenário não usa; C04: cenário ainda sem código no iPhone, entra com o PR da plataforma; C05: cenário ainda sem código no iPhone, entra com o PR da plataforma; C06: cenário ainda sem código no iPhone, entra com o PR da plataforma | E3 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
