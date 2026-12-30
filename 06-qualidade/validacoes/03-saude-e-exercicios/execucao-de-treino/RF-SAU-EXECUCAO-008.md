---
id: VAL-RF-SAU-EXECUCAO-008
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-EXECUCAO-008
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-30
---

# Validação — RF-SAU-EXECUCAO-008 Salvar ou descartar a sessão e atualizar o treino

Requisito: [RF-SAU-EXECUCAO-008](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-008--salvar-ou-descartar-a-sessão-e-atualizar-o-treino) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-008` | `ede183d3ef62985d` | E2 | — |
| Cenário | `Salvar` | `9a70d4e952fd73c6` | E2 | — |
| Cenário | `Atualizar o treino com as mudanças` | `a3d4f2f930960b48` | E2 | — |
| Cenário | `Atualizar as cargas alvo` | `82bfbc8f1b0076ea` | E2 | — |
| Cenário | `Descartar` | `7b1d6d1b019d44b2` | E2 | — |
| Cenário | `Sem séries` | `981969d85e25462b` | E2 | — |
| Cenário | `Voltar depois de salvar` | `ad94cc11296ee777` | E22 | — |
| Cenário | `O treino mudou durante a sessão` | `8c6e7987a92ed432` | E39 | — |
| RN | `RN-SAU-EXECUCAO-001` | `b06842825779a6a3` | E22 | — |
| RN | `RN-SAU-EXECUCAO-006` | `7ad015706cd0ac3e` | E39 | — |
| RN | `RN-SAU-EXECUCAO-008` | `03684589299e1f45` | E22 | — |
| Contrato | `codigo/contratos/health/commands/DiscardWorkoutSession.v1.json` | `89f247d70bff0eef` | E2 | — |
| Contrato | `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` | `4c074622ef306f61` | E41 | agente, and, ios |
| Contrato | `codigo/contratos/health/commands/UpdateWorkout.v1.json` | `836b0155e6692602` | E22 | — |
| Contrato | `codigo/contratos/health/events/WorkoutSessionCompleted.v1.json` | `c84a0edbc907edb6` | E2 | — |
| Contrato | `codigo/contratos/health/events/WorkoutSessionDiscarded.v1.json` | `3bf3f731fbe97c08` | E2 | — |
| Tela | `saude-e-exercicios/ResumoTreino` | `3cdc9d509be9fcc2` | E22 | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E22 | — |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `Card` | `45548f5420e11dbb` | E22 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E2 | — |
| Componente | `MuscleMap` | `e811b723aa42df93` | E2 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E22 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E22 | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | E22 | — |
| Componente | `StatGroup` | `cc5cce7564c42049` | E2 | — |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E22 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 | — |
| Fluxo | `saude-e-exercicios/02-fazer-treino-guiado` | `7c5fc2e98682dd63` | E22 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Salvar | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E41 | passou |
| C01 Salvar | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao008Test.kt` | Local (JVM, Gradle) | E39 | passou |
| C02 Atualizar o treino com as mudanças | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E41 | passou |
| C02 Atualizar o treino com as mudanças | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao008Test.kt` | Local (JVM, Gradle) | E39 | passou |
| C03 Atualizar as cargas alvo | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E41 | passou |
| C03 Atualizar as cargas alvo | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao008Test.kt` | Local (JVM, Gradle) | E39 | passou |
| C04 Descartar | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E41 | passou |
| C04 Descartar | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/capturas/sessao/SessionScreenshotTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C05 Sem séries | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E41 | passou |
| C05 Sem séries | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao008Test.kt` | Local (JVM, Gradle) | E39 | passou |
| C01 Salvar | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao008Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E37 | passou |
| C02 Atualizar o treino com as mudanças | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao008Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E37 | passou |
| C02 Atualizar o treino com as mudanças | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao008Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E37 | passou |
| C03 Atualizar as cargas alvo | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao008Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E37 | passou |
| C03 Atualizar as cargas alvo | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao008Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E37 | passou |
| C04 Descartar | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E37 | passou |
| C04 Descartar | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao008Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E37 | passou |
| C05 Sem séries | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao008Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E37 | passou |
| C05 Sem séries | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao008Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E37 | passou |
| C01 Salvar | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionWithoutNetworkTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C01 Salvar | ios | unitário (modelo + serviço em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/SessionWithoutNetworkTests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E37 | passou |
| C01 Salvar | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao008Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E37 | passou |
| C06 Voltar depois de salvar | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C01 Salvar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-008.test.tsx` | Local (Vitest) | E41 | passou |
| C02 Atualizar o treino com as mudanças | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-008.test.tsx` | Local (Vitest) | E41 | passou |
| C03 Atualizar as cargas alvo | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-008.test.tsx` | Local (Vitest) | E41 | passou |
| C04 Descartar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-008.test.tsx` | Local (Vitest) | E41 | passou |
| C05 Sem séries | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-008.test.tsx` | Local (Vitest) | E41 | passou |
| C06 Voltar depois de salvar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-008.test.tsx` | Local (Vitest) | E41 | passou |
| C06 Voltar depois de salvar | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao008Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E37 | passou |
| C04 Descartar | and | screenshot (Roborazzi, comparado ao protótipo) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/capturas/sessao/SessionScreenshotTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C01 Salvar | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SummaryScreenTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C01 Salvar | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E40 | passou |
| C02 Atualizar o treino com as mudanças | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SummaryScreenTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C03 Atualizar as cargas alvo | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SummaryScreenTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C04 Descartar | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao008Test.kt` | Local (JVM, Gradle) | E39 | passou |
| C04 Descartar | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SummaryScreenTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C05 Sem séries | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SummaryScreenTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C06 Voltar depois de salvar | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SummaryScreenTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C07 O treino mudou durante a sessão | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E41 | passou |
| C07 O treino mudou durante a sessão | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-008.test.tsx` | Local (Vitest) | E41 | passou |
| C07 O treino mudou durante a sessão | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao008Test.kt` | Local (JVM, Gradle) | E39 | passou |
| C07 O treino mudou durante a sessão | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SummaryScreenTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C07 O treino mudou durante a sessão | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/HttpHealthStoreTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C07 O treino mudou durante a sessão | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao008Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E37 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-16 | `b334702e` | Local macOS: Vitest (web-app), Gradle JVM (Android) e swift test (iOS) | passou | branch `claude/project-thread-rpm9r1` (primeira rodada de feedbacks, etapa A do módulo 03, DEC-524); ainda sem PR. Suítes: web-app 154, Android 446 JVM, iOS 151; todas passaram |
| E4 | 2026-12-17 | `59386656a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E5 | 2026-12-17 | `4102529b2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#263 |
| E6 | 2026-12-17 | `bcc8d40f4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E7 | 2026-12-17 | `29e205198` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#263 |
| E8 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E9 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E10 | 2026-12-17 | `d06d8e0eb` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#284 |
| E11 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E12 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E13 | 2026-12-17 | `1af13be4e` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#293 |
| E14 | 2026-12-17 | `5124bd9be` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E15 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E16 | 2026-12-24 | `aba48879f` | Local (Vitest) | passou | [PR 558](https://github.com/titsch-guilherme/my-family-pal/pull/558); command-side 268, query-side 131, workouts 330 |
| E17 | 2026-12-24 | `29996f5fc` | Local (JVM, Gradle) | passou | [PR 558](https://github.com/titsch-guilherme/my-family-pal/pull/558); suíte unit-jvm 784, na nuvem; o PR não muda código do Android |
| E18 | 2026-12-24 | `11e227fe9` | Local (Vitest) | passou | [PR 516](https://github.com/titsch-guilherme/my-family-pal/pull/516), já na main; command-side 295, query-side 173, workouts 386 |
| E19 | 2026-12-26 | `fa9f48b1ea` | Local (Vitest) | passou | [PR 808](https://github.com/titsch-guilherme/my-family-pal/pull/808); web-app: workouts 418, goals 132, ui-web 135, shell 157; servico-saude: command-side 304, query-side 181; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E20 | 2026-12-26 | `fa9f48b1ea` | Local (Vitest) | passou | [PR 808](https://github.com/titsch-guilherme/my-family-pal/pull/808); web-app: workouts 418, goals 132, ui-web 135, shell 157; servico-saude: command-side 304, query-side 181; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E21 | 2026-12-26 | `d42ec084b` | CI ci-app-android (JVM, na `main`) | passou | [run 51869303169](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51869303169); todos os módulos, antes do PR 808, que não muda o Android |
| E22 | 2026-12-26 | `a4da8f76c` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 840](https://github.com/titsch-guilherme/my-family-pal/pull/840); app-ios: Core 131, Workouts 278, Goals 105, capturas do 03 95 |
| E23 | 2026-12-26 | `46c5a4a78` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 840](https://github.com/titsch-guilherme/my-family-pal/pull/840); app-ios: Core 131, depois das correções da revisão: Workouts 280, Goals 105, capturas do 03 95 |
| E24 | 2026-12-26 | `865d20b63` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 840](https://github.com/titsch-guilherme/my-family-pal/pull/840) com a main de 2026-12-26: Core 131, Workouts 280, Goals 105, capturas do 03 95 |
| E25 | 2026-12-26 | `204ca5aa0` | CI (Vitest) | passou | [ci-servicos](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51930497034), com o serviço e os contratos iguais aos da main trazida |
| E26 | 2026-12-26 | `25a26ce54a` | Local (Vitest, nuvem) | passou | [PR 859](https://github.com/titsch-guilherme/my-family-pal/pull/859): workouts 448; o módulo de treinos, os pacotes e os contratos são iguais aos da main trazida |
| E27 | 2026-12-26 | `204ca5aa0` | CI (JVM, Gradle) | passou | [ci-app-android](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51930497082), com o Android igual ao da main trazida |
| E28 | 2026-12-27 | `07aaef1a6` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | branch `claude/rodada-saude-ios`, os 13 PRs do iPhone juntos (DEC-2100); app-ios: Core 151, Workouts 406, Goals 169, capturas do 03 116, Core no simulador 32 |
| E29 | 2026-12-27 | `37da6c0910` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 918](https://github.com/titsch-guilherme/my-family-pal/pull/918): Workouts 468 e capturas do 03 130; o plano mostra o treino mudado logo depois de salvar (DIV-2301 e DIV-2302) |
| E30 | 2026-12-27 | `89c3d9073f` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#957: servico-saude command-side 328 e query-side 184, com a r41 |
| E31 | 2026-12-27 | `89c3d9073f` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#957: web workouts 505; capturas do resumo do treino refeitas, de 99% a 100% do protótipo |
| E32 | 2026-12-28 | `56fcabdd43` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#957: servico-saude command-side 329 e query-side 184, com a correção da revisão (a repetição do pedido responde como a primeira) |
| E33 | 2026-12-27 | `a6ac1f49d0` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 955](https://github.com/titsch-guilherme/my-family-pal/pull/955), rodada r41: Core 162, Goals 201, Workouts 583, capturas do 03 137, Core no simulador 35 e 3 fluxos simulados |
| E34 | 2026-12-27 | `e28cdb0f2d` | dev (Maestro, simulador de iPhone) | falhou | [PR 955](https://github.com/titsch-guilherme/my-family-pal/pull/955): jornada 03/07, primeira rodada; o toque num exercício do plano não o abriu (causa provável: DIV-2335) |
| E35 | 2026-12-27 | `e28cdb0f2d` | dev (Maestro, simulador de iPhone) | passou | [PR 955](https://github.com/titsch-guilherme/my-family-pal/pull/955): jornada 03/07, nas duas repetições |
| E36 | 2026-12-27 | `39e170ef61` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 955](https://github.com/titsch-guilherme/my-family-pal/pull/955), rodada r41: Workouts 586, capturas do 03 137, Core no simulador 35 e 3 fluxos simulados (o `01-montar-plano` passou na segunda rodada; na primeira, o app demorou a abrir). Core 162 e Goals 201 são de `a6ac1f49d0` |
| E37 | 2026-12-27 | `3fcb1388b0` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 955](https://github.com/titsch-guilherme/my-family-pal/pull/955), junto com a `main` do PR 913: Core 176, Workouts 589, capturas do 03 137, Core no simulador 35 e 3 fluxos simulados |
| E38 | 2026-12-27 | `0dd9ad649e` | dev (Maestro, simulador de iPhone) | passou | [PR 955](https://github.com/titsch-guilherme/my-family-pal/pull/955), na árvore do lote com o PR 933 (DEC-2382): jornada 03/07 |
| E39 | 2026-12-28 | `48cdbd4dc4` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#960: app-android unit-jvm 1192 |
| E40 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |
| E41 | 2026-12-30 | `d3ecf846f2` | Local (Vitest e Chromium, nuvem) | passou | DIV-2349: servico-saude command-side 332 e query-side 186; web workouts 507 e teclado 25; capturas web do resumo do treino refeitas, de 99,2% a 100% do protótipo |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04, C05 | — | E2 |
| V2 | 2026-12-17 | só web: Cenário `Voltar depois de salvar` novo; RN `RN-SAU-EXECUCAO-001` 91910af9→b0684282; RN `RN-SAU-EXECUCAO-006` 2e982da6→7d9bb3ea; RN `RN-SAU-EXECUCAO-008` 977504f8→03684589; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 55a1f095→66b64dc0; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` c4869c53→a7987878; Tela `saude-e-exercicios/ResumoTreino` 2d363f83→2da0fd57; Componente `StepProgress` novo; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` b75e6d90→7c5fc2e9 | C01, C02, C03, C04, C05, C06 | — | E8 |
| V3 | 2026-12-17 | só web: Cenário `Voltar depois de salvar` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-001` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-006` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-008` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `ActionDock` 8b6041c4→d67f7589; Componente `NavigationRail` 4feab192→6018bfc4; Componente `Sheet` d93df143→3bc0c698; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E9 |
| V4 | 2026-12-17 | só sau: Cenário `Voltar depois de salvar` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-001` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-006` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-008` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E10 |
| V5 | 2026-12-17 | só and: Cenário `Voltar depois de salvar` falta em and, ios; RN `RN-SAU-EXECUCAO-001` falta em and, ios; RN `RN-SAU-EXECUCAO-006` falta em and, ios; RN `RN-SAU-EXECUCAO-008` falta em and, ios; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E14 |
| V6 | 2026-12-24 | só sau, web: Cenário `Voltar depois de salvar` falta em ios; RN `RN-SAU-EXECUCAO-001` falta em ios; RN `RN-SAU-EXECUCAO-006` falta em ios; RN `RN-SAU-EXECUCAO-008` falta em ios; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em ios; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em ios; Tela `saude-e-exercicios/ResumoTreino` 2da0fd57→17ff394d; Componente `ActionDock` falta em ios; Componente `Card` b0220584→45548f54; Componente `NavigationRail` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` 40edabe7→4043294f; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03, C04, C05, C06 | — | E16 |
| V7 | 2026-12-24 | só and: Cenário `Voltar depois de salvar` falta em ios; RN `RN-SAU-EXECUCAO-001` falta em ios; RN `RN-SAU-EXECUCAO-006` falta em ios; RN `RN-SAU-EXECUCAO-008` falta em ios; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em ios; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em ios; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `ActionDock` falta em ios; Componente `Card` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em and, ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03, C04, C05, C06 | — | E17 |
| V8 | 2026-12-25 | só sau, web: Cenário `Voltar depois de salvar` falta em ios; RN `RN-SAU-EXECUCAO-001` falta em ios; RN `RN-SAU-EXECUCAO-006` falta em ios; RN `RN-SAU-EXECUCAO-008` falta em ios; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 66b64dc0→79375315; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` a7987878→836b0155; Tela `saude-e-exercicios/ResumoTreino` 17ff394d→3cdc9d50; Componente `ActionDock` falta em ios; Componente `Card` falta em ios; Componente `NavigationRail` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03, C04, C05, C06 | — | E18 |
| V9 | 2026-12-25 | só and: Cenário `Voltar depois de salvar` falta em ios; RN `RN-SAU-EXECUCAO-001` falta em ios; RN `RN-SAU-EXECUCAO-006` falta em ios; RN `RN-SAU-EXECUCAO-008` falta em ios; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `ActionDock` falta em ios; Componente `Card` falta em ios; Componente `NavigationRail` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | — | C01: o cenário não mudou, os dois contratos só ganham um máximo maior de duração, e o ResumoTreino mudou no PR 492 (DIV-521 e DIV-522, estados semRecorde e semRede), para o que este app já fazia; C02: o cenário não mudou, os dois contratos só ganham um máximo maior de duração, e o ResumoTreino mudou no PR 492 (DIV-521 e DIV-522, estados semRecorde e semRede), para o que este app já fazia; C03: o cenário não mudou, os dois contratos só ganham um máximo maior de duração, e o ResumoTreino mudou no PR 492 (DIV-521 e DIV-522, estados semRecorde e semRede), para o que este app já fazia; C04: o cenário não mudou, os dois contratos só ganham um máximo maior de duração, e o ResumoTreino mudou no PR 492 (DIV-521 e DIV-522, estados semRecorde e semRede), para o que este app já fazia; C05: o cenário não mudou, os dois contratos só ganham um máximo maior de duração, e o ResumoTreino mudou no PR 492 (DIV-521 e DIV-522, estados semRecorde e semRede), para o que este app já fazia; C06: o cenário não mudou, os dois contratos só ganham um máximo maior de duração, e o ResumoTreino mudou no PR 492 (DIV-521 e DIV-522, estados semRecorde e semRede), para o que este app já fazia | E18 |
| V10 | 2026-12-26 | só sau: Cenário `Voltar depois de salvar` falta em ios; RN `RN-SAU-EXECUCAO-001` falta em ios; RN `RN-SAU-EXECUCAO-006` falta em ios; RN `RN-SAU-EXECUCAO-008` falta em ios; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 79375315→34c7936a; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em ios; Tela `saude-e-exercicios/ResumoTreino` falta em ios; Componente `ActionDock` falta em ios; Componente `Card` falta em ios; Componente `NavigationRail` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03, C04, C05, C06 | — | E19 |
| V11 | 2026-12-26 | só web: Cenário `Voltar depois de salvar` falta em ios; RN `RN-SAU-EXECUCAO-001` falta em ios; RN `RN-SAU-EXECUCAO-006` falta em ios; RN `RN-SAU-EXECUCAO-008` falta em ios; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios, web; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em ios; Tela `saude-e-exercicios/ResumoTreino` falta em ios; Componente `ActionDock` falta em ios; Componente `Card` falta em ios; Componente `NavigationRail` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03, C04, C05, C06 | — | E20 |
| V12 | 2026-12-26 | só and: Cenário `Voltar depois de salvar` falta em ios; RN `RN-SAU-EXECUCAO-001` falta em ios; RN `RN-SAU-EXECUCAO-006` falta em ios; RN `RN-SAU-EXECUCAO-008` falta em ios; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em ios; Tela `saude-e-exercicios/ResumoTreino` falta em ios; Componente `ActionDock` falta em ios; Componente `Card` falta em ios; Componente `NavigationRail` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03, C04, C05, C06 | — | E21 |
| V13 | 2026-12-26 | só ios: Cenário `Voltar depois de salvar` falta em ios; RN `RN-SAU-EXECUCAO-001` falta em ios; RN `RN-SAU-EXECUCAO-006` 7d9bb3ea→39b6ba43; RN `RN-SAU-EXECUCAO-008` falta em ios; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em ios; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em ios; Tela `saude-e-exercicios/ResumoTreino` falta em ios; Componente `ActionDock` falta em ios; Componente `Card` falta em ios; Componente `NavigationRail` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03, C04, C05, C06 | — | E22 |
| V14 | 2026-12-26 | só sau: RN `RN-SAU-EXECUCAO-006` falta em and, sau, web | — | C01: o cenário não mudou, a regra ganha a troca com séries já feitas, provada nos casos C09 a C12 do RF-SAU-EXECUCAO-005, onde está pendente nos apps e no web (DIV-1584); C02: o cenário não mudou, a regra ganha a troca com séries já feitas, provada nos casos C09 a C12 do RF-SAU-EXECUCAO-005, onde está pendente nos apps e no web (DIV-1584); C03: o cenário não mudou, a regra ganha a troca com séries já feitas, provada nos casos C09 a C12 do RF-SAU-EXECUCAO-005, onde está pendente nos apps e no web (DIV-1584); C04: o cenário não mudou, a regra ganha a troca com séries já feitas, provada nos casos C09 a C12 do RF-SAU-EXECUCAO-005, onde está pendente nos apps e no web (DIV-1584); C05: o cenário não mudou, a regra ganha a troca com séries já feitas, provada nos casos C09 a C12 do RF-SAU-EXECUCAO-005, onde está pendente nos apps e no web (DIV-1584); C06: o cenário não mudou, a regra ganha a troca com séries já feitas, provada nos casos C09 a C12 do RF-SAU-EXECUCAO-005, onde está pendente nos apps e no web (DIV-1584) | E19 |
| V15 | 2026-12-26 | só web: RN `RN-SAU-EXECUCAO-006` falta em and, web | — | C01: o cenário não mudou, a regra ganha a troca com séries já feitas, provada nos casos C09 a C12 do RF-SAU-EXECUCAO-005, onde está pendente nos apps e no web (DIV-1584); C02: o cenário não mudou, a regra ganha a troca com séries já feitas, provada nos casos C09 a C12 do RF-SAU-EXECUCAO-005, onde está pendente nos apps e no web (DIV-1584); C03: o cenário não mudou, a regra ganha a troca com séries já feitas, provada nos casos C09 a C12 do RF-SAU-EXECUCAO-005, onde está pendente nos apps e no web (DIV-1584); C04: o cenário não mudou, a regra ganha a troca com séries já feitas, provada nos casos C09 a C12 do RF-SAU-EXECUCAO-005, onde está pendente nos apps e no web (DIV-1584); C05: o cenário não mudou, a regra ganha a troca com séries já feitas, provada nos casos C09 a C12 do RF-SAU-EXECUCAO-005, onde está pendente nos apps e no web (DIV-1584); C06: o cenário não mudou, a regra ganha a troca com séries já feitas, provada nos casos C09 a C12 do RF-SAU-EXECUCAO-005, onde está pendente nos apps e no web (DIV-1584) | E20 |
| V16 | 2026-12-26 | só and: RN `RN-SAU-EXECUCAO-006` falta em and | — | C01: o cenário não mudou, a regra ganha a troca com séries já feitas, provada nos casos C09 a C12 do RF-SAU-EXECUCAO-005, onde está pendente nos apps e no web (DIV-1584); C02: o cenário não mudou, a regra ganha a troca com séries já feitas, provada nos casos C09 a C12 do RF-SAU-EXECUCAO-005, onde está pendente nos apps e no web (DIV-1584); C03: o cenário não mudou, a regra ganha a troca com séries já feitas, provada nos casos C09 a C12 do RF-SAU-EXECUCAO-005, onde está pendente nos apps e no web (DIV-1584); C04: o cenário não mudou, a regra ganha a troca com séries já feitas, provada nos casos C09 a C12 do RF-SAU-EXECUCAO-005, onde está pendente nos apps e no web (DIV-1584); C05: o cenário não mudou, a regra ganha a troca com séries já feitas, provada nos casos C09 a C12 do RF-SAU-EXECUCAO-005, onde está pendente nos apps e no web (DIV-1584); C06: o cenário não mudou, a regra ganha a troca com séries já feitas, provada nos casos C09 a C12 do RF-SAU-EXECUCAO-005, onde está pendente nos apps e no web (DIV-1584) | E21 |
| V17 | 2026-12-26 | só sau: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 34c7936a→3ad63a83 | C01, C02, C03, C04, C05, C06 | — | E25 |
| V18 | 2026-12-26 | só web: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios, web | C01, C02, C03, C04, C05, C06 | — | E26 |
| V19 | 2026-12-26 | só and: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E27 |
| V20 | 2026-12-26 | só ios: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em ios | C01, C02, C03, C04, C05, C06 | — | E24 |
| V21 | 2026-12-27 | só sau: Cenário `O treino mudou durante a sessão` novo; RN `RN-SAU-EXECUCAO-006` 39b6ba43→7ad01570; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 3ad63a83→82987065 | C01, C02, C03, C04, C05, C06, C07 | — | E30 |
| V22 | 2026-12-27 | só web: Cenário `O treino mudou durante a sessão` falta em and, ios, web; RN `RN-SAU-EXECUCAO-006` falta em and, ios, web; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios, web | C01, C02, C03, C04, C05, C06, C07 | — | E31 |
| V23 | 2026-12-27 | só ios: Cenário `O treino mudou durante a sessão` falta em and, ios; RN `RN-SAU-EXECUCAO-006` falta em and, ios; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios | C01, C02, C03, C04, C05, C06, C07 | — | E36 |
| V24 | 2026-12-28 | só and: Cenário `O treino mudou durante a sessão` falta em and; RN `RN-SAU-EXECUCAO-006` falta em and; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and | C01, C02, C03, C04, C05, C06, C07 | — | E39 |
| V25 | 2026-12-30 | só sau, web: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 82987065→4c074622 | C01, C02, C03, C04, C05, C06, C07 | — | E41 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
