---
id: VAL-RF-SAU-EXECUCAO-007
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app]
rf: RF-SAU-EXECUCAO-007
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-26
---

# Validação — RF-SAU-EXECUCAO-007 Resumo do treino concluído

Requisito: [RF-SAU-EXECUCAO-007](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-007--resumo-do-treino-concluído) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-007](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-007` | `85c4fae4b1c66f0e` | E2 |
| Cenário | `Resumo` | `9b56a52b92e8b242` | E17 |
| Cenário | `Recordes em destaque` | `f3cdc0b02f1cf2f9` | E2 |
| Cenário | `Séries não feitas` | `75be57b1a2ea8e07` | E17 |
| Cenário | `Volume com halteres` | `4675e39aa8505b2a` | E2 |
| Cenário | `Ir ao resumo e voltar` | `748cc12581f7577b` | E17 |
| Cenário | `Corrigir uma série no resumo` | `902c0c3544ca7f96` | E17 |
| RN | `RN-SAU-EXECUCAO-007` | `0e2a457d6dae9b1e` | E2 |
| RN | `RN-SAU-EXECUCAO-008` | `03684589299e1f45` | E17 |
| Contrato | `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` | `34c7936a66c74a7e` | E25 |
| Contrato | `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` | `4bb5e4704b427a84` | E19 |
| Contrato | `codigo/contratos/health/queries/ListPersonalRecords.v1.json` | `d93e8e249e338abd` | E18 |
| Contrato | `codigo/contratos/health/events/WorkoutSessionCompleted.v1.json` | `c84a0edbc907edb6` | E2 |
| Tela | `saude-e-exercicios/ExecucaoTreino` | `bf699a3a9f545954` | E25 |
| Tela | `saude-e-exercicios/ResumoTreino` | `3cdc9d509be9fcc2` | E19 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E14 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `45548f5420e11dbb` | E18 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E18 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E14 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E14 |
| Componente | `MuscleMap` | `e811b723aa42df93` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E14 |
| Componente | `RestTimer` | `863e1849bde4e57a` | E14 |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E14 |
| Componente | `SetTimer` | `d827be00628b4d1f` | E19 |
| Componente | `Sheet` | `3bc0c698c67722db` | E14 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E19 |
| Componente | `StatGroup` | `cc5cce7564c42049` | E2 |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E14 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |
| Fluxo | `saude-e-exercicios/02-fazer-treino-guiado` | `7c5fc2e98682dd63` | E14 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-007` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Resumo | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E23 | passou |
| C01 Resumo | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/capturas/sessao/SessionScreenshotTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C02 Recordes em destaque | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E23 | passou |
| C02 Recordes em destaque | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao007Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C03 Séries não feitas | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E23 | passou |
| C03 Séries não feitas | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao007Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C04 Volume com halteres | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E23 | passou |
| C04 Volume com halteres | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao007Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C01 Resumo | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local | E27 | passou |
| C01 Resumo | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao007Tests.swift` | Local (swift test, macOS) | E27 | passou |
| C02 Recordes em destaque | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao007Tests.swift` | Local (swift test, macOS) | E27 | passou |
| C02 Recordes em destaque | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao007Tests.swift` | Local (swift test, macOS) | E27 | passou |
| C03 Séries não feitas | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao007Tests.swift` | Local (swift test, macOS) | E27 | passou |
| C03 Séries não feitas | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao007Tests.swift` | Local (swift test, macOS) | E27 | passou |
| C04 Volume com halteres | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao007Tests.swift` | Local (swift test, macOS) | E27 | passou |
| C04 Volume com halteres | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao007Tests.swift` | Local (swift test, macOS) | E27 | passou |
| C05 Ir ao resumo e voltar | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C06 Corrigir uma série no resumo | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C01 Resumo | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-007.test.tsx` | Local (Vitest) | E25 | passou |
| C02 Recordes em destaque | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-007.test.tsx` | Local (Vitest) | E25 | passou |
| C03 Séries não feitas | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-007.test.tsx` | Local (Vitest) | E25 | passou |
| C04 Volume com halteres | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-007.test.tsx` | Local (Vitest) | E25 | passou |
| C05 Ir ao resumo e voltar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-007.test.tsx` | Local (Vitest) | E25 | passou |
| C05 Ir ao resumo e voltar | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao007Tests.swift` | Local (swift test, macOS) | E27 | passou |
| C06 Corrigir uma série no resumo | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-007.test.tsx` | Local (Vitest) | E25 | passou |
| C06 Corrigir uma série no resumo | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/session-rules.test.ts` | Local (Vitest) | E25 | passou |
| C06 Corrigir uma série no resumo | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao007Tests.swift` | Local (swift test, macOS) | E27 | passou |
| C06 Corrigir uma série no resumo | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao007Tests.swift` | Local (swift test, macOS) | E27 | passou |
| C06 Corrigir uma série no resumo | ios | screenshot (comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E27 | passou |
| C01 Resumo | and | screenshot (Roborazzi, comparado ao protótipo) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/capturas/sessao/SessionScreenshotTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C01 Resumo | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao007Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C01 Resumo | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SummaryScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C02 Recordes em destaque | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SummaryScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C03 Séries não feitas | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SummaryScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C04 Volume com halteres | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SummaryScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C05 Ir ao resumo e voltar | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SummaryScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C06 Corrigir uma série no resumo | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionRulesUnitTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C06 Corrigir uma série no resumo | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SummaryScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C04 Volume com halteres | agente | unidade | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E23 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-17 | `59386656a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E4 | 2026-12-17 | `3228952b4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E5 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E6 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E7 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E8 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E9 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E10 | 2026-12-17 | `28979a486` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E11 | 2026-12-17 | `5124bd9be` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E12 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E13 | 2026-12-19 | `a0e28a725` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E14 | 2026-12-20 | `761be8b3c` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E15 | 2026-12-20 | `4878eda03` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E16 | 2026-12-20 | `553ad3d64` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#384 |
| E17 | 2026-12-20 | `4878eda03` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#384 |
| E18 | 2026-12-23 | `8e6e2b2d5` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#384 |
| E19 | 2026-12-23 | `51b781613` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E20 | 2026-12-24 | `aba48879f` | Local (Vitest) | passou | [PR 558](https://github.com/titsch-guilherme/my-family-pal/pull/558); command-side 268, query-side 131, workouts 330 |
| E21 | 2026-12-24 | `29996f5fc` | Local (JVM, Gradle) | passou | [PR 558](https://github.com/titsch-guilherme/my-family-pal/pull/558); suíte unit-jvm 784, na nuvem; o PR não muda código do Android |
| E22 | 2026-12-24 | `e78e94d5b` | Local Linux (nuvem): Vitest (serviço: command-side 279, query-side 148; web-app: workouts 380, goals 119, ui-web 133; api-agente 606), teclado e 73 capturas no Chromium (as capturas em `f4604019a`, sem mudança no web depois) | passou | PR my-family-pal#516 |
| E23 | 2026-12-24 | `45c5ad551` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#444; main mais nova: workouts 392, goals 119, ui-web 133, teclado 16, command-side 295, query-side 173, api-agente 607; 55 capturas web |
| E24 | 2026-12-24 | `45c5ad551` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#444; main mais nova: unit-jvm e Roborazzi do módulo 03, 793 testes; Maestro 2 e E2E 10 no emulador |
| E25 | 2026-12-25 | `8b25080ea` | Local (Vitest e capturas do web, nuvem) | passou | PR titsch-guilherme/my-family-pal#765; deslizar para a direita não sai mais da execução (DIV-2015): workouts 406, ui-web 135, teclado 16 |
| E26 | 2026-12-26 | `a4da8f76c` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 840](https://github.com/titsch-guilherme/my-family-pal/pull/840); app-ios: Core 131, Workouts 278, Goals 105, capturas do 03 95 |
| E27 | 2026-12-26 | `46c5a4a78` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 840](https://github.com/titsch-guilherme/my-family-pal/pull/840); app-ios: Core 131, depois das correções da revisão: Workouts 280, Goals 105, capturas do 03 95 |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04 | — | E2 |
| V2 | 2026-12-17 | só web: Cenário `Resumo` fb21282b→9b56a52b; Cenário `Séries não feitas` 7afc2a6b→75be57b1; Cenário `Ir ao resumo e voltar` novo; Cenário `Corrigir uma série no resumo` novo; RN `RN-SAU-EXECUCAO-008` 977504f8→03684589; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 55a1f095→66b64dc0; Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` 99c07256→4b18825e; Tela `saude-e-exercicios/ExecucaoTreino` novo; Tela `saude-e-exercicios/ResumoTreino` 2d363f83→2da0fd57; Componente `Chip` novo; Componente `EmptyState` novo; Componente `ListItem` novo; Componente `RestTimer` novo; Componente `SetRow` novo; Componente `StepProgress` novo; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` b75e6d90→7c5fc2e9 | C01, C02, C03, C04, C05, C06 | — | E5 |
| V3 | 2026-12-17 | só web: Cenário `Resumo` falta em and, ios, sau; Cenário `Séries não feitas` falta em and, ios, sau; Cenário `Ir ao resumo e voltar` falta em and, ios, sau; Cenário `Corrigir uma série no resumo` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-008` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `ActionDock` 8b6041c4→d67f7589; Componente `Chip` falta em and, ios; Componente `EmptyState` falta em and, ios; Componente `ListItem` falta em and, ios; Componente `NavigationRail` 4feab192→6018bfc4; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` d93df143→3bc0c698; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E6 |
| V4 | 2026-12-17 | só web: Cenário `Resumo` falta em and, ios, sau; Cenário `Séries não feitas` falta em and, ios, sau; Cenário `Ir ao resumo e voltar` falta em and, ios, sau; Cenário `Corrigir uma série no resumo` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-008` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` a8eae146→312d0c84; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `Chip` falta em and, ios; Componente `EmptyState` falta em and, ios; Componente `ListItem` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E7 |
| V5 | 2026-12-17 | só and: Cenário `Resumo` falta em and, ios, sau; Cenário `Séries não feitas` falta em and, ios, sau; Cenário `Ir ao resumo e voltar` falta em and, ios, sau; Cenário `Corrigir uma série no resumo` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-008` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `Chip` falta em and, ios; Componente `EmptyState` falta em and, ios; Componente `ListItem` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E10 |
| V6 | 2026-12-19 | só ios: Cenário `Resumo` falta em ios, sau; Cenário `Séries não feitas` falta em ios, sau; Cenário `Ir ao resumo e voltar` falta em ios, sau; Cenário `Corrigir uma série no resumo` falta em ios, sau; RN `RN-SAU-EXECUCAO-008` falta em ios, sau; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em ios, sau; Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` falta em ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios; Tela `saude-e-exercicios/ResumoTreino` falta em ios; Componente `ActionDock` falta em ios; Componente `Card` b0220584→45548f54; Componente `Chip` falta em ios; Componente `EmptyState` falta em ios; Componente `ListItem` falta em ios; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03, C04, C05 | C06: corrigir uma série no resumo ainda não existe no iPhone e fica para o PR do resumo no iPhone (DEC-655) | E14 |
| V7 | 2026-12-20 | só web: Cenário `Resumo` falta em sau; Cenário `Séries não feitas` falta em sau; Cenário `Ir ao resumo e voltar` falta em sau; Cenário `Corrigir uma série no resumo` falta em sau; RN `RN-SAU-EXECUCAO-008` falta em sau; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em sau; Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` 4b18825e→bcb39113; Contrato `codigo/contratos/health/queries/ListPersonalRecords.v1.json` 8e39c5b8→d93e8e24; Tela `saude-e-exercicios/ExecucaoTreino` 312d0c84→287139c1; Tela `saude-e-exercicios/ResumoTreino` 2da0fd57→caf2074f; Componente `Card` falta em and, web; Componente `Chip` e8dd6477→7b4bc821 | C01, C02, C03, C04, C05, C06 | — | E16 |
| V8 | 2026-12-20 | só sau: Cenário `Resumo` falta em sau; Cenário `Séries não feitas` falta em sau; Cenário `Ir ao resumo e voltar` falta em sau; Cenário `Corrigir uma série no resumo` falta em sau; RN `RN-SAU-EXECUCAO-008` falta em sau; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em sau; Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/queries/ListPersonalRecords.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `Card` falta em and; Componente `Chip` falta em and, ios | C01, C02, C03, C04 | C05: N/A no serviço, acontece no aparelho; C06: N/A no serviço, acontece no aparelho | E17 |
| V9 | 2026-12-20 | só ios: Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` falta em and, ios; Contrato `codigo/contratos/health/queries/ListPersonalRecords.v1.json` falta em and, ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `Card` falta em and; Componente `Chip` falta em and, ios | C01, C02, C03, C04, C05 | C06: corrigir série no resumo do iPhone adiado para o PR do resumo (DEC-655) | E15 |
| V10 | 2026-12-23 | só and: Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` falta em and; Contrato `codigo/contratos/health/queries/ListPersonalRecords.v1.json` falta em and; Tela `saude-e-exercicios/ExecucaoTreino` falta em and; Tela `saude-e-exercicios/ResumoTreino` falta em and; Componente `Card` falta em and; Componente `Chip` falta em and | C01, C02, C03, C04, C05, C06 | — | E18 |
| V11 | 2026-12-24 | só sau, web: Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` bcb39113→14b4cd5d; Tela `saude-e-exercicios/ExecucaoTreino` 287139c1→ab4aadcd; Tela `saude-e-exercicios/ResumoTreino` caf2074f→17ff394d; Componente `SetTimer` novo; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03, C04, C05, C06 | — | E20 |
| V12 | 2026-12-24 | só and: Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` falta em and, ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `SetTimer` falta em and, ios; Componente `Snackbar` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E21 |
| V13 | 2026-12-24 | só agente, sau, web: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 66b64dc0→79375315; Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` 14b4cd5d→4bb5e470; Tela `saude-e-exercicios/ExecucaoTreino` ab4aadcd→ba7ab227; Tela `saude-e-exercicios/ResumoTreino` 17ff394d→3cdc9d50; Componente `SetTimer` falta em ios; Componente `Snackbar` falta em ios | C01, C02, C03, C04, C05, C06 | — | E22 |
| V14 | 2026-12-24 | só and: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios; Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` falta em and, ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `SetTimer` falta em ios; Componente `Snackbar` falta em ios | — | C01: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma, o ResumoTreino só ganhou os estados do treino já salvo (RF-SAU-EXECUCAO-017) e as correções para o que os apps já fazem (DEC-1020); C02: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma, o ResumoTreino só ganhou os estados do treino já salvo (RF-SAU-EXECUCAO-017) e as correções para o que os apps já fazem (DEC-1020); C03: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma, o ResumoTreino só ganhou os estados do treino já salvo (RF-SAU-EXECUCAO-017) e as correções para o que os apps já fazem (DEC-1020); C04: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma, o ResumoTreino só ganhou os estados do treino já salvo (RF-SAU-EXECUCAO-017) e as correções para o que os apps já fazem (DEC-1020); C05: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma, o ResumoTreino só ganhou os estados do treino já salvo (RF-SAU-EXECUCAO-017) e as correções para o que os apps já fazem (DEC-1020); C06: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma, o ResumoTreino só ganhou os estados do treino já salvo (RF-SAU-EXECUCAO-017) e as correções para o que os apps já fazem (DEC-1020) | E21 |
| V15 | 2026-12-24 | só ios: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em ios; Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` falta em ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios; Tela `saude-e-exercicios/ResumoTreino` falta em ios; Componente `SetTimer` falta em ios; Componente `Snackbar` falta em ios | — | C01: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma, o ResumoTreino só ganhou os estados do treino já salvo (RF-SAU-EXECUCAO-017) e as correções para o que os apps já fazem (DEC-1020); C02: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma, o ResumoTreino só ganhou os estados do treino já salvo (RF-SAU-EXECUCAO-017) e as correções para o que os apps já fazem (DEC-1020); C03: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma, o ResumoTreino só ganhou os estados do treino já salvo (RF-SAU-EXECUCAO-017) e as correções para o que os apps já fazem (DEC-1020); C04: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma, o ResumoTreino só ganhou os estados do treino já salvo (RF-SAU-EXECUCAO-017) e as correções para o que os apps já fazem (DEC-1020); C05: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma, o ResumoTreino só ganhou os estados do treino já salvo (RF-SAU-EXECUCAO-017) e as correções para o que os apps já fazem (DEC-1020); C06: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma, o ResumoTreino só ganhou os estados do treino já salvo (RF-SAU-EXECUCAO-017) e as correções para o que os apps já fazem (DEC-1020) | E19 |
| V16 | 2026-12-26 | só ios: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 79375315→34c7936a; Tela `saude-e-exercicios/ExecucaoTreino` ba7ab227→bf699a3a | C01, C02, C03, C04, C05, C06 | — | E26 |
| V17 | 2026-12-26 | só agente, sau: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em agente, and, sau, web; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, web | — | C01: o cenário não mudou, o contrato só ganha o campo opcional replacesExerciseId, e a tela só muda o ícone e a linha do exercício por tempo; C02: o cenário não mudou, o contrato só ganha o campo opcional replacesExerciseId, e a tela só muda o ícone e a linha do exercício por tempo; C03: o cenário não mudou, o contrato só ganha o campo opcional replacesExerciseId, e a tela só muda o ícone e a linha do exercício por tempo; C04: o cenário não mudou, o contrato só ganha o campo opcional replacesExerciseId, e a tela só muda o ícone e a linha do exercício por tempo; C05: o cenário não mudou, o contrato só ganha o campo opcional replacesExerciseId, e a tela só muda o ícone e a linha do exercício por tempo; C06: o cenário não mudou, o contrato só ganha o campo opcional replacesExerciseId, e a tela só muda o ícone e a linha do exercício por tempo | E23 |
| V18 | 2026-12-26 | só and: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, web; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, web | — | C01: o cenário não mudou, o contrato só ganha o campo opcional replacesExerciseId, e a tela só muda o ícone e a linha do exercício por tempo; C02: o cenário não mudou, o contrato só ganha o campo opcional replacesExerciseId, e a tela só muda o ícone e a linha do exercício por tempo; C03: o cenário não mudou, o contrato só ganha o campo opcional replacesExerciseId, e a tela só muda o ícone e a linha do exercício por tempo; C04: o cenário não mudou, o contrato só ganha o campo opcional replacesExerciseId, e a tela só muda o ícone e a linha do exercício por tempo; C05: o cenário não mudou, o contrato só ganha o campo opcional replacesExerciseId, e a tela só muda o ícone e a linha do exercício por tempo; C06: o cenário não mudou, o contrato só ganha o campo opcional replacesExerciseId, e a tela só muda o ícone e a linha do exercício por tempo | E24 |
| V19 | 2026-12-26 | só web: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em web; Tela `saude-e-exercicios/ExecucaoTreino` falta em web | — | C01: o cenário não mudou, o contrato só ganha o campo opcional replacesExerciseId, e a tela só muda o ícone e a linha do exercício por tempo; C02: o cenário não mudou, o contrato só ganha o campo opcional replacesExerciseId, e a tela só muda o ícone e a linha do exercício por tempo; C03: o cenário não mudou, o contrato só ganha o campo opcional replacesExerciseId, e a tela só muda o ícone e a linha do exercício por tempo; C04: o cenário não mudou, o contrato só ganha o campo opcional replacesExerciseId, e a tela só muda o ícone e a linha do exercício por tempo; C05: o cenário não mudou, o contrato só ganha o campo opcional replacesExerciseId, e a tela só muda o ícone e a linha do exercício por tempo; C06: o cenário não mudou, o contrato só ganha o campo opcional replacesExerciseId, e a tela só muda o ícone e a linha do exercício por tempo | E25 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
