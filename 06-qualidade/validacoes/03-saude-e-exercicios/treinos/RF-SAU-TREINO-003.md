---
id: VAL-RF-SAU-TREINO-003
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-TREINO-003
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-SAU-TREINO-003 Criar treino

Requisito: [RF-SAU-TREINO-003](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-003--criar-treino) · capacidade `treinos` · matriz: [RF-SAU-TREINO-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-SAU-TREINO-003` | `83b870e3d85c32d0` | E12 | — |
| Cenário | `Treino válido` | `06bf199185f64b8a` | E2 | — |
| Cenário | `Exercício por duração` | `046b04b6f076ffb7` | E2 | — |
| Cenário | `Treino sem exercícios` | `ddccb995137a7e29` | E2 | — |
| Cenário | `Dependente com conta vinculada` | `38643ce06bf2b962` | E2 | — |
| Cenário | `Nome antes dos exercícios (pedido de 2026-12-15, TRE-07)` | `c5ae89b6da3a0535` | E12 | — |
| Cenário | `Entra no plano por padrão (decidido em 2026-12-15, TRE-06)` | `7ecf58e137e84c2a` | E12 | — |
| Cenário | `Dia da semana no plano semanal` | `66a361e2b19b3332` | E12 | — |
| Cenário | `Treino livre` | `5a5fbeb43b3427f8` | E12 | — |
| Cenário | `Sem plano de treino ativo` | `e9ab544e139eddca` | E12 | — |
| RN | `RN-SAU-TREINO-001` | `e685180e084c1b63` | E2 | — |
| RN | `RN-SAU-TREINO-003` | `46570656b9876072` | E17 | — |
| RN | `RN-SAU-TREINO-004` | `3ad99b820b294a25` | E2 | — |
| RN | `RN-SAU-TREINO-017` | `dd109eaf1382e1d0` | E12 | — |
| Contrato | `codigo/contratos/health/commands/CreateWorkout.v1.json` | `719619f9667366e0` | E17 | — |
| Contrato | `codigo/contratos/health/events/WorkoutCreated.v1.json` | `0bbd9f08658010e3` | E2 | — |
| Tela | `saude-e-exercicios/BibliotecaExercicios` | `bea0fa993b7317ba` | E26 | and, web |
| Tela | `saude-e-exercicios/TreinosPlano` | `7ef133d312f366b2` | E23 | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E11 | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 | — |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `Card` | `45548f5420e11dbb` | E12 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E12 | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E2 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 | — |
| Componente | `MuscleMap` | `e811b723aa42df93` | E2 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E11 | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 | — |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E11 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E11 | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | E17 | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 | — |
| Fluxo | `saude-e-exercicios/01-montar-plano` | `4255142c4160cce7` | E2 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-TREINO-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Treino válido | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E23 | passou |
| C01 Treino válido | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino003Test.kt` | CI ci-app-android (JVM) | E22 | passou |
| C01 Treino válido | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-003.test.tsx` | Local (Vitest) | E23 | passou |
| C02 Exercício por duração | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E23 | passou |
| C02 Exercício por duração | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino003Test.kt` | CI ci-app-android (JVM) | E22 | passou |
| C02 Exercício por duração | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-003.test.tsx` | Local (Vitest) | E23 | passou |
| C03 Treino sem exercícios | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E23 | passou |
| C03 Treino sem exercícios | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino003Test.kt` | CI ci-app-android (JVM) | E22 | passou |
| C03 Treino sem exercícios | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-003.test.tsx` | Local (Vitest) | E23 | passou |
| C04 Dependente com conta vinculada | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E23 | passou |
| C04 Dependente com conta vinculada | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino003Test.kt` | CI ci-app-android (JVM) | E22 | passou |
| C04 Dependente com conta vinculada | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-003.test.tsx` | Local (Vitest) | E23 | passou |
| C01 Treino válido | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino003Tests.swift` | Local (swift test, macOS) | E26 | passou |
| C01 Treino válido | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino003ScreenTests.swift` | Local (swift test, macOS) | E26 | passou |
| C02 Exercício por duração | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino003Tests.swift` | Local (swift test, macOS) | E26 | passou |
| C02 Exercício por duração | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino003ScreenTests.swift` | Local (swift test, macOS) | E26 | passou |
| C03 Treino sem exercícios | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino003Tests.swift` | Local (swift test, macOS) | E26 | passou |
| C03 Treino sem exercícios | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino003ScreenTests.swift` | Local (swift test, macOS) | E26 | passou |
| C04 Dependente com conta vinculada | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino003Tests.swift` | Local (swift test, macOS) | E26 | passou |
| C04 Dependente com conta vinculada | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino003ScreenTests.swift` | Local (swift test, macOS) | E26 | passou |
| C01 Treino válido | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | CI ci-app-android (JVM) | E22 | passou |
| C02 Exercício por duração | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | CI ci-app-android (JVM) | E22 | passou |
| C03 Treino sem exercícios | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | CI ci-app-android (JVM) | E22 | passou |
| C03 Treino sem exercícios | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E25 | passou |
| C04 Dependente com conta vinculada | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | CI ci-app-android (JVM) | E22 | passou |
| C05 Nome antes dos exercícios (pedido de 2026-12-15, TRE-07) | sau | N/A | N/A — sem camada do serviço na tabela de casos: é só da tela | — | — | — |
| C05 Nome antes dos exercícios (pedido de 2026-12-15, TRE-07) | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/NewWorkoutScreenTest.kt` | Local (JVM, Gradle) | E22 | passou |
| C05 Nome antes dos exercícios (pedido de 2026-12-15, TRE-07) | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-003.test.tsx` | Local (Vitest) | E23 | passou |
| C05 Nome antes dos exercícios (pedido de 2026-12-15, TRE-07) | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E23 | passou |
| C05 Nome antes dos exercícios (pedido de 2026-12-15, TRE-07) | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/NewWorkoutTests.swift` | Local (swift test, macOS) | E26 | passou |
| C06 Entra no plano por padrão (decidido em 2026-12-15, TRE-06) | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E23 | passou |
| C06 Entra no plano por padrão (decidido em 2026-12-15, TRE-06) | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/NewWorkoutScreenTest.kt` | Local (JVM, Gradle) | E22 | passou |
| C06 Entra no plano por padrão (decidido em 2026-12-15, TRE-06) | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-003.test.tsx` | Local (Vitest) | E23 | passou |
| C06 Entra no plano por padrão (decidido em 2026-12-15, TRE-06) | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/NewWorkoutTests.swift` | Local (swift test, macOS) | E26 | passou |
| C07 Dia da semana no plano semanal | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E23 | passou |
| C07 Dia da semana no plano semanal | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/NewWorkoutScreenTest.kt` | Local (JVM, Gradle) | E22 | passou |
| C07 Dia da semana no plano semanal | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-003.test.tsx` | Local (Vitest) | E23 | passou |
| C07 Dia da semana no plano semanal | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E23 | passou |
| C07 Dia da semana no plano semanal | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/NewWorkoutTests.swift` | Local (swift test, macOS) | E26 | passou |
| C08 Treino livre | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E23 | passou |
| C08 Treino livre | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/NewWorkoutScreenTest.kt` | Local (JVM, Gradle) | E22 | passou |
| C08 Treino livre | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-003.test.tsx` | Local (Vitest) | E23 | passou |
| C08 Treino livre | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/NewWorkoutTests.swift` | Local (swift test, macOS) | E26 | passou |
| C09 Sem plano de treino ativo | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E23 | passou |
| C09 Sem plano de treino ativo | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/NewWorkoutScreenTest.kt` | Local (JVM, Gradle) | E22 | passou |
| C09 Sem plano de treino ativo | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-003.test.tsx` | Local (Vitest) | E23 | passou |
| C09 Sem plano de treino ativo | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E23 | passou |
| C09 Sem plano de treino ativo | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/NewWorkoutTests.swift` | Local (swift test, macOS) | E26 | passou |
| C08 Treino livre | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/03-saude-e-exercicios/67-registro-rapido-e-treino-livre-ios.yaml` | dev (simulador de iPhone) | E27 | passou |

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
| E9 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E10 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E11 | 2026-12-18 | `5d40d6211` | Local macOS: swift test (Workouts 171) e JVM (Gradle 685) | passou | PR titsch-guilherme/my-family-pal#318 |
| E12 | 2026-12-18 | `0f3a8b3cb` | Local macOS: Vitest (serviço, web-app), JVM (Gradle) e xcodebuild (simulador) | passou | PR titsch-guilherme/my-family-pal#318: depois da main com o Card novo; serviço 226, web workouts 248, ui-web 88, Android 685, iOS Workouts 171 |
| E13 | 2026-12-23 | `4a103ffa3` | Local Linux (nuvem): Vitest (serviço: command-side 245, query-side 100; web-app: workouts 301, goals 116, ui-web 92), teclado e capturas no Chromium | passou | branch `claude/treinos-novo-treino` (TRE-06 a TRE-09 e TRE-12 no serviço e no web); PR a abrir |
| E14 | 2026-12-23 | `463103d43` | Local Linux (nuvem): Vitest (web-app: workouts 304, goals 116, ui-web 92), teclado 16 e capturas no Chromium | passou | branch `claude/lugar-recusado-no-plano` (lugar do plano recusado pelo serviço, C06 e C07 no web); PR a abrir |
| E15 | 2026-12-25 | `fb57dec31` | Local Linux (nuvem): Vitest (serviço: command-side 295, query-side 173; web-app: workouts 388, goals 119, ui-web 133), teclado 16 e capturas no Chromium | passou | [PR 658](https://github.com/titsch-guilherme/my-family-pal/pull/658) |
| E16 | 2026-12-25 | `41ff5dcc4` | CI ci-app-android (JVM, na `main`) | passou | [run 51693362647](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51693362647); anterior ao PR 516, que só mudou o teto da duração no contrato (7200 para 21600 s); o app ainda limita a 7200 s até receber os exercícios por tempo |
| E17 | 2026-12-24 | `dbccb5e13` | Local (swift test, macOS) | passou | [PR 598](https://github.com/titsch-guilherme/my-family-pal/pull/598); Workouts 262; anterior ao PR 516, que só mudou o teto da duração no contrato (7200 para 21600 s); o app não limita a duração |
| E18 | 2026-12-26 | `e2c1df03e` | Local (swift test, macOS) | passou | [PR 802](https://github.com/titsch-guilherme/my-family-pal/pull/802), `main` em `e2c1df03e`: Workouts 267, Goals 105 |
| E19 | 2026-12-26 | `9ff8eae78` | Local Linux (nuvem): JVM (Gradle, Roborazzi) e Vitest | passou | [PR 810](https://github.com/titsch-guilherme/my-family-pal/pull/810); app-android unit-jvm 882; serviço de saúde 302 e 179, web-app workouts 411 |
| E20 | 2026-12-26 | `567e81c57` | Local (swift test, macOS; capturas no simulador iPhone 18 Pro Max) | passou | [PR 839](https://github.com/titsch-guilherme/my-family-pal/pull/839); app-ios workouts 319 testes e 240 capturas da tela de treinos |
| E21 | 2026-12-28 | `ffd3225ee2` | Local (swift test, macOS e simulador) | passou | PR titsch-guilherme/my-family-pal#933, com a r41 do PR 955: Core 176, Workouts 608 e Goals 201; no simulador, 138 testes de tela do 03 e 35 do Core. Nenhuma falha |
| E22 | 2026-12-28 | `cc986b4cc5` | CI ci-app-android (JVM, na `main`) | passou | [run 52204035401](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52204035401); o PR 933 não muda o Android. Local, em `86df9ba54b` (PR 960, com a main e o 933): 03 unit-jvm 1195/0 e 136 capturas de ExecucaoTreino e TreinosPlano contra os protótipos atuais, mínimo de 95,1% |
| E23 | 2026-12-28 | `56fcabdd43` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#957; web e serviço depois da r41 (DIV-2117, DIV-2187): workouts 505, goals 176, ui-web 135, command-side 329, query-side 184 |
| E24 | 2026-12-28 | `4d1bc8f8dd` | dev (Maestro, simulador de iPhone) | passou | [PR 987](https://github.com/titsch-guilherme/my-family-pal/pull/987): jornada 03/67; app Dev do lote `83621a4a` (DEC-2435), com o código de Saúde da `main` mais a ligação com o Início |
| E25 | 2026-12-30 | `9242a4904c` | Local (Vitest) | passou | [PR 1037](https://github.com/titsch-guilherme/my-family-pal/pull/1037); api-agente: 741 testes, sem falha |
| E26 | 2026-12-31 | `c338705602` | Local (swift test no macOS; simuladores iPhone 18 Pro e 18 Pro Max) | passou | [PR 1124](https://github.com/titsch-guilherme/my-family-pal/pull/1124); r42 do 03 no iPhone |
| E27 | 2026-12-31 | `a74b959c1a` | Dev (Maestro, simuladores de iPhone) | passou | [PR 1124](https://github.com/titsch-guilherme/my-family-pal/pull/1124); jornada 03/67 contra dev |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04 | — | E2 |
| V2 | 2026-12-16 | Tela `saude-e-exercicios/BibliotecaExercicios` 2d2bab5f→05b121d4; Tela `saude-e-exercicios/TreinosPlano` 82701b1a→08eaf45a | C01, C02, C03, C04 | — | E3 |
| V3 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` defd01bc→041a970c; Tela `saude-e-exercicios/BibliotecaExercicios` 05b121d4→e66aab34; Componente `SetRow` 9b27b89f→7ca14cad | C01, C02, C03, C04 | — | E4 |
| V4 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Componente `ActionDock` 8b6041c4→d67f7589; Componente `NavigationRail` 4feab192→6018bfc4; Componente `SetRow` falta em and, ios; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03, C04 | — | E5 |
| V5 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` e66aab34→17035746; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02, C03, C04 | — | E6 |
| V6 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` 17035746→6186bb39; Tela `saude-e-exercicios/TreinosPlano` 08eaf45a→b6970de6; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02, C03, C04 | — | E7 |
| V7 | 2026-12-17 | só and: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02, C03, C04 | — | E9 |
| V8 | 2026-12-18 | só and, ios: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios; Tela `saude-e-exercicios/TreinosPlano` falta em ios; Componente `ActionDock` falta em ios; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios | C01, C02, C03, C04 | — | E11 |
| V9 | 2026-12-18 | só and, ios, sau, web: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em sau; Componente `Card` b0220584→45548f54 | C01, C02, C03, C04 | — | E12 |
| V10 | 2026-12-23 | só web: RF `RF-SAU-TREINO-003` 47d618f0→83b870e3; Cenário `Nome antes dos exercícios (pedido de 2026-12-15, TRE-07)` novo; Cenário `Entra no plano por padrão (decidido em 2026-12-15, TRE-06)` novo; Cenário `Dia da semana no plano semanal` novo; Cenário `Treino livre` novo; Cenário `Sem plano de treino ativo` novo; RN `RN-SAU-TREINO-017` novo; Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` 041a970c→9394534f; Tela `saude-e-exercicios/BibliotecaExercicios` 6186bb39→ce079c51; Tela `saude-e-exercicios/TreinosPlano` b6970de6→ae9fbef8; Componente `Chip` e8dd6477→7b4bc821 | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E13 |
| V11 | 2026-12-23 | só sau: RF `RF-SAU-TREINO-003` falta em and, ios, sau; Cenário `Nome antes dos exercícios (pedido de 2026-12-15, TRE-07)` falta em and, ios, sau; Cenário `Entra no plano por padrão (decidido em 2026-12-15, TRE-06)` falta em and, ios, sau; Cenário `Dia da semana no plano semanal` falta em and, ios, sau; Cenário `Treino livre` falta em and, ios, sau; Cenário `Sem plano de treino ativo` falta em and, ios, sau; RN `RN-SAU-TREINO-017` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `Chip` falta em and, ios | C01, C02, C03, C04, C06, C07, C08, C09 | C05: só da tela, sem camada do serviço | E13 |
| V12 | 2026-12-23 | só and: RF `RF-SAU-TREINO-003` falta em and, ios; Cenário `Nome antes dos exercícios (pedido de 2026-12-15, TRE-07)` falta em and, ios; Cenário `Entra no plano por padrão (decidido em 2026-12-15, TRE-06)` falta em and, ios; Cenário `Dia da semana no plano semanal` falta em and, ios; Cenário `Treino livre` falta em and, ios; Cenário `Sem plano de treino ativo` falta em and, ios; RN `RN-SAU-TREINO-017` falta em and, ios; Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, ios; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `Chip` falta em and, ios | — | C01: o cenário não mudou, e o código deste app também não; C02: o cenário não mudou, e o código deste app também não; C03: o cenário não mudou, e o código deste app também não; C04: o cenário não mudou, e o código deste app também não; C05: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C06: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C07: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C08: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C09: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma | E12 |
| V13 | 2026-12-23 | só ios: RF `RF-SAU-TREINO-003` falta em ios; Cenário `Nome antes dos exercícios (pedido de 2026-12-15, TRE-07)` falta em ios; Cenário `Entra no plano por padrão (decidido em 2026-12-15, TRE-06)` falta em ios; Cenário `Dia da semana no plano semanal` falta em ios; Cenário `Treino livre` falta em ios; Cenário `Sem plano de treino ativo` falta em ios; RN `RN-SAU-TREINO-017` falta em ios; Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em ios; Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios; Tela `saude-e-exercicios/TreinosPlano` falta em ios; Componente `Chip` falta em ios | — | C01: o cenário não mudou, e o código deste app também não; C02: o cenário não mudou, e o código deste app também não; C03: o cenário não mudou, e o código deste app também não; C04: o cenário não mudou, e o código deste app também não; C05: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C06: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C07: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C08: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C09: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma | E12 |
| V14 | 2026-12-23 | só web: Tela `saude-e-exercicios/BibliotecaExercicios` ce079c51→4daa60d8 | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E13 |
| V15 | 2026-12-23 | só and: Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios | — | C01: só mudou, no protótipo, a altura da dica do atalho (DIV-534) e o código deste app não mudou; C02: só mudou, no protótipo, a altura da dica do atalho (DIV-534) e o código deste app não mudou; C03: só mudou, no protótipo, a altura da dica do atalho (DIV-534) e o código deste app não mudou; C04: só mudou, no protótipo, a altura da dica do atalho (DIV-534) e o código deste app não mudou; C05: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C06: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C07: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C08: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C09: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma | E12 |
| V16 | 2026-12-23 | só ios: Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios | — | C01: só mudou, no protótipo, a altura da dica do atalho (DIV-534) e o código deste app não mudou; C02: só mudou, no protótipo, a altura da dica do atalho (DIV-534) e o código deste app não mudou; C03: só mudou, no protótipo, a altura da dica do atalho (DIV-534) e o código deste app não mudou; C04: só mudou, no protótipo, a altura da dica do atalho (DIV-534) e o código deste app não mudou; C05: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C06: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C07: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C08: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C09: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma | E12 |
| V17 | 2026-12-25 | só sau, web: RN `RN-SAU-TREINO-003` 10c61064→46570656; Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` 9394534f→719619f9; Tela `saude-e-exercicios/BibliotecaExercicios` 4daa60d8→74642d7f; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E15 |
| V18 | 2026-12-25 | só and: RN `RN-SAU-TREINO-003` falta em and, ios; Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, ios; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Componente `Snackbar` falta em and, ios | C01, C02, C03, C04 | C05: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C06: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C07: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C08: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C09: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma | E16 |
| V19 | 2026-12-25 | só ios: RN `RN-SAU-TREINO-003` falta em ios; Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em ios; Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios; Componente `Snackbar` falta em ios | C01, C02, C03, C04 | C05: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C06: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C07: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C08: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma; C09: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma | E17 |
| V20 | 2026-12-27 | só ios: Tela `saude-e-exercicios/BibliotecaExercicios` 74642d7f→055145cd; Tela `saude-e-exercicios/TreinosPlano` ae9fbef8→7ef133d3 | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E21 |
| V21 | 2026-12-27 | só and: Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, web; Tela `saude-e-exercicios/TreinosPlano` falta em and, web | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E22 |
| V22 | 2026-12-27 | só sau, web: Tela `saude-e-exercicios/BibliotecaExercicios` falta em web; Tela `saude-e-exercicios/TreinosPlano` falta em web | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E23 |
| V23 | 2026-12-31 | só ios: Tela `saude-e-exercicios/BibliotecaExercicios` 055145cd→bea0fa99 | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E26 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
