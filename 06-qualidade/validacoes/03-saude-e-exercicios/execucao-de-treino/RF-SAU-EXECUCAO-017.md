---
id: VAL-RF-SAU-EXECUCAO-017
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: [servico-saude, web-app]
rf: RF-SAU-EXECUCAO-017
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-SAU-EXECUCAO-017 Atualizar o treino pelo resumo de um treino já salvo

Requisito: [RF-SAU-EXECUCAO-017](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-017--atualizar-o-treino-pelo-resumo-de-um-treino-já-salvo) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-017](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-017` | `f11bbb988b44ba98` | E1 |
| Cenário | `Abrir o resumo do treino salvo` | `fefb007e89e7ccf6` | E30 |
| Cenário | `Levar as mudanças para o treino` | `9ad528f3b7644db3` | E1 |
| Cenário | `Usar as cargas de hoje` | `d4669b856235f2c7` | E1 |
| Cenário | `Nenhuma opção marcada` | `3efb002a1fc53dfe` | E1 |
| Cenário | `Nada a levar` | `4aafb0bddb2ec49c` | E1 |
| Cenário | `O treino mudou depois` | `d875730c2fb52ecd` | E16 |
| Cenário | `Treino livre` | `3facaa3715135349` | E1 |
| Cenário | `Resumo de um dependente` | `3de4b68fff92e3fb` | E1 |
| Cenário | `Linhas do que muda no treino salvo` | `a45f8b400bac59f9` | E21 |
| RN | `RN-SAU-EXECUCAO-018` | `cf581a2366c10f1c` | E30 |
| Contrato | `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` | `6bd0b1161e66d3b7` | E17 |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutFromSession.v1.json` | `6ffaf81b0c8cbc9e` | E16 |
| Contrato | `codigo/contratos/health/events/WorkoutCreated.v1.json` | `0bbd9f08658010e3` | E1 |
| Contrato | `codigo/contratos/health/events/WorkoutUpdated.v1.json` | `9b541b3c6ea7d0a9` | E1 |
| Tela | `saude-e-exercicios/ResumoTreino` | `b17ec92d828d3fb7` | E30 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `Card` | `45548f5420e11dbb` | E1 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 |
| Componente | `Field` | `d52ff7b13a7cc200` | E1 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `MuscleMap` | `e811b723aa42df93` | E1 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E1 |
| Componente | `StatGroup` | `cc5cce7564c42049` | E1 |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E1 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-017` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C02 Levar as mudanças para o treino | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-treino-salvo.test.ts` | Local (Vitest) | E27 | passou |
| C03 Usar as cargas de hoje | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-treino-salvo.test.ts` | Local (Vitest) | E27 | passou |
| C06 O treino mudou depois | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-treino-salvo.test.ts` | Local (Vitest) | E27 | passou |
| C07 Treino livre | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-treino-salvo.test.ts` | Local (Vitest) | E27 | passou |
| C08 Resumo de um dependente | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-treino-salvo.test.ts` | Local (Vitest) | E27 | passou |
| C02 Levar as mudanças para o treino | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-execucao-treino-salvo.test.ts` | Local (Vitest) | E27 | passou |
| C03 Usar as cargas de hoje | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-execucao-treino-salvo.test.ts` | Local (Vitest) | E27 | passou |
| C05 Nada a levar | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-execucao-treino-salvo.test.ts` | Local (Vitest) | E27 | passou |
| C06 O treino mudou depois | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-execucao-treino-salvo.test.ts` | Local (Vitest) | E27 | passou |
| C07 Treino livre | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-execucao-treino-salvo.test.ts` | Local (Vitest) | E27 | passou |
| C08 Resumo de um dependente | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-execucao-treino-salvo.test.ts` | Local (Vitest) | E27 | passou |
| C01 Abrir o resumo do treino salvo | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-017.test.tsx` | Local (Vitest) | E26 | passou |
| C02 Levar as mudanças para o treino | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-017.test.tsx` | Local (Vitest) | E26 | passou |
| C03 Usar as cargas de hoje | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-017.test.tsx` | Local (Vitest) | E26 | passou |
| C04 Nenhuma opção marcada | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-017.test.tsx` | Local (Vitest) | E26 | passou |
| C05 Nada a levar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-017.test.tsx` | Local (Vitest) | E26 | passou |
| C06 O treino mudou depois | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-017.test.tsx` | Local (Vitest) | E26 | passou |
| C07 Treino livre | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-017.test.tsx` | Local (Vitest) | E26 | passou |
| C08 Resumo de um dependente | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-017.test.tsx` | Local (Vitest) | E26 | passou |
| C01 Abrir o resumo do treino salvo | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E26 | passou |
| C02 Levar as mudanças para o treino | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E26 | passou |
| C04 Nenhuma opção marcada | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E26 | passou |
| C07 Treino livre | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E26 | passou |
| C01 Abrir o resumo do treino salvo | sau |  | N/A — o serviço só responde o resumo; abrir e mostrar é do app |  |  |  |
| C04 Nenhuma opção marcada | sau |  | N/A — sem opção marcada o app não chama o serviço |  |  |  |
| C01 Abrir o resumo do treino salvo | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao017Test.kt` | Local (JVM, Gradle) | E25 | passou |
| C02 Levar as mudanças para o treino | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao017Test.kt` | Local (JVM, Gradle) | E25 | passou |
| C03 Usar as cargas de hoje | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao017Test.kt` | Local (JVM, Gradle) | E25 | passou |
| C04 Nenhuma opção marcada | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao017Test.kt` | Local (JVM, Gradle) | E25 | passou |
| C05 Nada a levar | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao017Test.kt` | Local (JVM, Gradle) | E25 | passou |
| C06 O treino mudou depois | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao017Test.kt` | Local (JVM, Gradle) | E25 | passou |
| C07 Treino livre | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao017Test.kt` | Local (JVM, Gradle) | E25 | passou |
| C08 Resumo de um dependente | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao017Test.kt` | Local (JVM, Gradle) | E25 | passou |
| C01 Abrir o resumo do treino salvo | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/HttpSavedSessionsTest.kt` | Local (JVM, Gradle) | E25 | passou |
| C06 O treino mudou depois | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/HttpSavedSessionsTest.kt` | Local (JVM, Gradle) | E25 | passou |
| C01 Abrir o resumo do treino salvo | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (JVM, Gradle) | E25 | passou |
| C02 Levar as mudanças para o treino | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (JVM, Gradle) | E25 | passou |
| C04 Nenhuma opção marcada | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (JVM, Gradle) | E25 | passou |
| C07 Treino livre | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (JVM, Gradle) | E25 | passou |
| C01 Abrir o resumo do treino salvo | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao017ScreenTests.swift` | Local (swift test, macOS) | E30 | passou |
| C01 Abrir o resumo do treino salvo | ios | screenshot (simulador de iPhone) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Xcode, simulador de iPhone) | E30 | passou |
| C02 Levar as mudanças para o treino | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao017ScreenTests.swift` | Local (swift test, macOS) | E30 | passou |
| C02 Levar as mudanças para o treino | ios | screenshot (simulador de iPhone) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Xcode, simulador de iPhone) | E30 | passou |
| C03 Usar as cargas de hoje | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao017ScreenTests.swift` | Local (swift test, macOS) | E30 | passou |
| C04 Nenhuma opção marcada | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao017ScreenTests.swift` | Local (swift test, macOS) | E30 | passou |
| C04 Nenhuma opção marcada | ios | screenshot (simulador de iPhone) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Xcode, simulador de iPhone) | E30 | passou |
| C05 Nada a levar | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao017ScreenTests.swift` | Local (swift test, macOS) | E30 | passou |
| C06 O treino mudou depois | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao017ScreenTests.swift` | Local (swift test, macOS) | E30 | passou |
| C07 Treino livre | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao017ScreenTests.swift` | Local (swift test, macOS) | E30 | passou |
| C07 Treino livre | ios | screenshot (simulador de iPhone) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Xcode, simulador de iPhone) | E30 | passou |
| C08 Resumo de um dependente | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao017ScreenTests.swift` | Local (swift test, macOS) | E30 | passou |
| C09 Linhas do que muda no treino salvo | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-execucao-treino-salvo.test.ts` | Local (Vitest) | E27 | passou |
| C09 Linhas do que muda no treino salvo | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao017Test.kt` | Local (JVM, Gradle) | E25 | passou |
| C09 Linhas do que muda no treino salvo | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/HttpSavedSessionsTest.kt` | Local (JVM, Gradle) | E25 | passou |
| C09 Linhas do que muda no treino salvo | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao017ScreenTests.swift` | Local (swift test, macOS) | E30 | passou |
| C09 Linhas do que muda no treino salvo | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-017.test.tsx` | Local (Vitest) | E26 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `aba48879f` | Local (Vitest; capturas no Chromium) | passou | [PR 558](https://github.com/titsch-guilherme/my-family-pal/pull/558); command-side 268, query-side 131, workouts 330; capturas do resumo já salvo de 99.7% a 100.0% |
| E2 | 2026-12-24 | `11e227fe9` | Local (Vitest; capturas no Chromium) | passou | [PR 516](https://github.com/titsch-guilherme/my-family-pal/pull/516), já na main; command-side 295, query-side 173, workouts 386; capturas do resumo já salvo refeitas no PR 516 (`00dcfc118`) |
| E3 | 2026-12-26 | `fa9f48b1ea` | Local (Vitest) | passou | [PR 808](https://github.com/titsch-guilherme/my-family-pal/pull/808); web-app: workouts 418, goals 132, ui-web 135, shell 157; servico-saude: command-side 304, query-side 181; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E4 | 2026-12-26 | `fa9f48b1ea` | Local (Vitest) | passou | [PR 808](https://github.com/titsch-guilherme/my-family-pal/pull/808); web-app: workouts 418, goals 132, ui-web 135, shell 157; servico-saude: command-side 304, query-side 181; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E5 | 2026-12-26 | `02f749d71` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | [PR 817](https://github.com/titsch-guilherme/my-family-pal/pull/817); app-android unit-jvm 910; capturas do resumo com 95% ou mais |
| E6 | 2026-12-26 | `56311cd53` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | [PR 817](https://github.com/titsch-guilherme/my-family-pal/pull/817), com a `main` e as correções das revisões do 816; app-android unit-jvm 914; 172 capturas refeitas |
| E7 | 2026-12-26 | `649fd1ea8b` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | app-ios sobre a junção do PR titsch-guilherme/my-family-pal#908: Core 152, Workouts 416, Goals 169 e capturas do 03 120 |
| E8 | 2026-12-27 | `240fb0ba80` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 912](https://github.com/titsch-guilherme/my-family-pal/pull/912), com as correções da revisão: Core 152, Workouts 452, Goals 169, capturas do 03 130 e 3 fluxos simulados |
| E9 | 2026-12-27 | `37da6c0910` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 918](https://github.com/titsch-guilherme/my-family-pal/pull/918): Workouts 468 e capturas do 03 130; o plano relê depois de levar as mudanças ao treino (DIV-2302) |
| E10 | 2026-12-27 | `89c3d9073f` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#957: servico-saude command-side 328 e query-side 184, com a r41 |
| E11 | 2026-12-27 | `89c3d9073f` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#957: web workouts 505; capturas do resumo do treino refeitas, de 99% a 100% do protótipo |
| E12 | 2026-12-28 | `56fcabdd43` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#957: servico-saude command-side 329 e query-side 184, com a correção da revisão (a repetição do pedido responde como a primeira) |
| E13 | 2026-12-27 | `a6ac1f49d0` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 955](https://github.com/titsch-guilherme/my-family-pal/pull/955), rodada r41: Core 162, Goals 201, Workouts 583, capturas do 03 137, Core no simulador 35 e 3 fluxos simulados |
| E14 | 2026-12-27 | `39e170ef61` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 955](https://github.com/titsch-guilherme/my-family-pal/pull/955), rodada r41: Workouts 586, capturas do 03 137, Core no simulador 35 e 3 fluxos simulados (o `01-montar-plano` passou na segunda rodada; na primeira, o app demorou a abrir). Core 162 e Goals 201 são de `a6ac1f49d0` |
| E15 | 2026-12-27 | `3fcb1388b0` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 955](https://github.com/titsch-guilherme/my-family-pal/pull/955), junto com a `main` do PR 913: Core 176, Workouts 589, capturas do 03 137, Core no simulador 35 e 3 fluxos simulados |
| E16 | 2026-12-28 | `48cdbd4dc4` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#960: app-android unit-jvm 1192 |
| E17 | 2026-12-31 | `7906289413` | Local (Vitest) | passou | [PR 1094](https://github.com/titsch-guilherme/my-family-pal/pull/1094): servico-saude query-side 191 e command-side 332; web workouts 511; campos opcionais novos em `workoutChanges` (SAU-P-44) |
| E18 | 2026-12-31 | `8d71f5478f` | Local (Vitest e Chromium, nuvem) | passou | [PR 1096](https://github.com/titsch-guilherme/my-family-pal/pull/1096); web-app: workouts 516, goals 189, ui-web 139; sem falha; as linhas do que muda no treino salvo (r42); capturas do resumo refeitas, acima de 95% |
| E19 | 2026-12-31 | `93373951d0` | Local (Vitest, nuvem) | passou | [PR 1096](https://github.com/titsch-guilherme/my-family-pal/pull/1096); servico-saude: command-side 332 e query-side 193, sem falha |
| E20 | 2026-12-31 | `9e28e20984` | Local (JVM, Gradle, nuvem) | passou | [PR 1115](https://github.com/titsch-guilherme/my-family-pal/pull/1115); app-android: treinos, objetivos e design system 1507, sem falha; capturas da rodada r42 refeitas, 95,9% ou mais do protótipo |
| E21 | 2026-12-31 | `c338705602` | Local (swift test no macOS; simuladores iPhone 18 Pro e 18 Pro Max) | passou | [PR 1124](https://github.com/titsch-guilherme/my-family-pal/pull/1124); r42 do 03 no iPhone |
| E22 | 2027-01-01 | `a2bbc8a33a` | Local (Vitest e Chromium, nuvem) | passou | [PR 1153](https://github.com/titsch-guilherme/my-family-pal/pull/1153); web: treinos 516, objetivos 189, ui-web 144 e teclado 70, sem falha; o aviso fica acima do botão fixo (r43, DIV-2736); capturas refeitas e comparadas com o protótipo |
| E23 | 2027-01-01 | `6a5f16ec69` | Local (JVM, Gradle, nuvem) | passou | [PR 1151](https://github.com/titsch-guilherme/my-family-pal/pull/1151); app-android: treinos, objetivos e design system 1532, sem falha; o aviso fica acima do botão fixo (r43, DIV-2736); capturas da tela refeitas e comparadas com o protótipo |
| E24 | 2027-01-01 | `9e46a2c129` | Local (swift test no macOS; simuladores iPhone 18 Pro e 18 Pro Max) | passou | [PR 1157](https://github.com/titsch-guilherme/my-family-pal/pull/1157); app-ios: treinos 643, sem falha; o aviso fica acima do botão fixo (r43, DIV-2736); capturas da tela comparadas com o protótipo |
| E25 | 2027-01-01 | `344acd8181` | Local (JVM, Gradle, nuvem) | passou | [PR 1238](https://github.com/titsch-guilherme/my-family-pal/pull/1238); app-android: treinos, objetivos e design system 1575, sem falha; rodada r46 do 03 no Android; capturas das telas refeitas e comparadas com o protótipo |
| E26 | 2027-01-01 | `344acd8181` | Local (Vitest e Chromium, nuvem) | passou | [PR 1238](https://github.com/titsch-guilherme/my-family-pal/pull/1238); web: treinos 571, objetivos 199 e ui-web 144, sem falha; rodada r46 do 03 no web; capturas das telas refeitas em `550a979a48` e comparadas com o protótipo; jornada 03/15 passou contra dev, com o módulo de treinos desta branch |
| E27 | 2027-01-01 | `6c37a2505a` | Local (Vitest, nuvem) | passou | [PR 1238](https://github.com/titsch-guilherme/my-family-pal/pull/1238); servico-saude: command-side 334 e query-side 193; api-agente 1167, sem falha; o serviço e o assistente não mudaram nesta rodada |
| E28 | 2027-01-01 | `3de920c8f3` | Dev (Maestro, emulador Android) | passou | [PR 1238](https://github.com/titsch-guilherme/my-family-pal/pull/1238); jornada 03/70 contra dev, na primeira tentativa |
| E29 | 2027-01-01 | `1853cf598a` | Dev (Playwright, nuvem) | passou | [PR 1238](https://github.com/titsch-guilherme/my-family-pal/pull/1238); as 14 jornadas web do 03 contra o serviço de dev, com o módulo de treinos desta branch servido no navegador |
| E30 | 2027-01-01 | `c45d917e32` | Local (swift test no macOS; simuladores de iPhone) | passou | [PR 1244](https://github.com/titsch-guilherme/my-family-pal/pull/1244); app-ios: core 217, treinos 651 e objetivos 216, core no simulador 89, sem falha; 147 capturas do 03, repetidas em `31a26fa82c`, e as da rodada r46 comparadas com o protótipo; fluxos Mock 3 de 3 na segunda tentativa (na primeira, um parou na abertura do app, com a tela de entrada já visível) |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-24 | validação inicial | C01, C02, C03, C04, C05, C06, C07, C08 | — | E1 |
| V2 | 2026-12-25 | só sau, web: Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` 14b4cd5d→4bb5e470; Tela `saude-e-exercicios/ResumoTreino` 17ff394d→3cdc9d50 | C01, C02, C03, C04, C05, C06, C07, C08 | — | E2 |
| V3 | 2026-12-27 | só sau: Cenário `O treino mudou depois` d270f426→d875730c; RN `RN-SAU-EXECUCAO-018` c8e2ee06→58e46de0; Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` 4bb5e470→db14dfc5; Contrato `codigo/contratos/health/commands/UpdateWorkoutFromSession.v1.json` ff07e123→6ffaf81b | C01, C02, C03, C04, C05, C06, C07, C08 | — | E10 |
| V4 | 2026-12-27 | só web: Cenário `O treino mudou depois` falta em and, ios, web; RN `RN-SAU-EXECUCAO-018` falta em and, ios, web; Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` falta em and, ios, web; Contrato `codigo/contratos/health/commands/UpdateWorkoutFromSession.v1.json` falta em and, ios, web | C01, C02, C03, C04, C05, C06, C07, C08 | — | E11 |
| V5 | 2026-12-27 | só ios: Cenário `O treino mudou depois` falta em and, ios; RN `RN-SAU-EXECUCAO-018` falta em and, ios; Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` falta em and, ios; Contrato `codigo/contratos/health/commands/UpdateWorkoutFromSession.v1.json` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08 | — | E14 |
| V6 | 2026-12-28 | só and: Cenário `O treino mudou depois` falta em and; RN `RN-SAU-EXECUCAO-018` falta em and; Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` falta em and; Contrato `codigo/contratos/health/commands/UpdateWorkoutFromSession.v1.json` falta em and | C01, C02, C03, C04, C05, C06, C07, C08 | — | E16 |
| V7 | 2026-12-31 | só and: Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` db14dfc5→6bd0b116 | — | C01: o cenário não mudou, o contrato só ganhou campos opcionais que o app ignora, e os que ele lê seguem com o mesmo formato (DIV-2610); C02: o cenário não mudou, o contrato só ganhou campos opcionais que o app ignora, e os que ele lê seguem com o mesmo formato (DIV-2610); C03: o cenário não mudou, o contrato só ganhou campos opcionais que o app ignora, e os que ele lê seguem com o mesmo formato (DIV-2610); C04: o cenário não mudou, o contrato só ganhou campos opcionais que o app ignora, e os que ele lê seguem com o mesmo formato (DIV-2610); C05: o cenário não mudou, o contrato só ganhou campos opcionais que o app ignora, e os que ele lê seguem com o mesmo formato (DIV-2610); C06: o cenário não mudou, o contrato só ganhou campos opcionais que o app ignora, e os que ele lê seguem com o mesmo formato (DIV-2610); C07: o cenário não mudou, o contrato só ganhou campos opcionais que o app ignora, e os que ele lê seguem com o mesmo formato (DIV-2610); C08: o cenário não mudou, o contrato só ganhou campos opcionais que o app ignora, e os que ele lê seguem com o mesmo formato (DIV-2610) | E17 |
| V8 | 2026-12-31 | só ios: Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` falta em ios, sau, web | — | C01: o cenário não mudou, o contrato só ganhou campos opcionais que o app ignora, e os que ele lê seguem com o mesmo formato (DIV-2610); C02: o cenário não mudou, o contrato só ganhou campos opcionais que o app ignora, e os que ele lê seguem com o mesmo formato (DIV-2610); C03: o cenário não mudou, o contrato só ganhou campos opcionais que o app ignora, e os que ele lê seguem com o mesmo formato (DIV-2610); C04: o cenário não mudou, o contrato só ganhou campos opcionais que o app ignora, e os que ele lê seguem com o mesmo formato (DIV-2610); C05: o cenário não mudou, o contrato só ganhou campos opcionais que o app ignora, e os que ele lê seguem com o mesmo formato (DIV-2610); C06: o cenário não mudou, o contrato só ganhou campos opcionais que o app ignora, e os que ele lê seguem com o mesmo formato (DIV-2610); C07: o cenário não mudou, o contrato só ganhou campos opcionais que o app ignora, e os que ele lê seguem com o mesmo formato (DIV-2610); C08: o cenário não mudou, o contrato só ganhou campos opcionais que o app ignora, e os que ele lê seguem com o mesmo formato (DIV-2610) | E17 |
| V9 | 2026-12-31 | só sau: Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` falta em sau, web | C01, C02, C03, C04, C05, C06, C07, C08 | — | E17 |
| V10 | 2026-12-31 | só web: Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` falta em web | C03, C05, C06, C08 | C01: os testes rodaram de novo na E17, e a captura compara com a tela ResumoTreino, que não mudou; C02: os testes rodaram de novo na E17, e a captura compara com a tela ResumoTreino, que não mudou; C04: os testes rodaram de novo na E17, e a captura compara com a tela ResumoTreino, que não mudou; C07: os testes rodaram de novo na E17, e a captura compara com a tela ResumoTreino, que não mudou | E17 |
| V11 | 2026-12-31 | só web: Cenário `Linhas do que muda no treino salvo` novo; RN `RN-SAU-EXECUCAO-018` 58e46de0→7c4b7d13; Tela `saude-e-exercicios/ResumoTreino` 3cdc9d50→53a6e618 | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E18 |
| V12 | 2026-12-31 | só sau: Cenário `Linhas do que muda no treino salvo` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-018` falta em and, ios, sau; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E19 |
| V13 | 2026-12-31 | só and: Cenário `Linhas do que muda no treino salvo` falta em and, ios; RN `RN-SAU-EXECUCAO-018` falta em and, ios; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E20 |
| V14 | 2026-12-31 | só ios: Cenário `Linhas do que muda no treino salvo` falta em ios; RN `RN-SAU-EXECUCAO-018` falta em ios; Tela `saude-e-exercicios/ResumoTreino` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E21 |
| V15 | 2027-01-01 | só web: Tela `saude-e-exercicios/ResumoTreino` 53a6e618→b9df7465 | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E22 |
| V16 | 2027-01-01 | só and: Tela `saude-e-exercicios/ResumoTreino` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E23 |
| V17 | 2027-01-01 | só ios: Tela `saude-e-exercicios/ResumoTreino` b9df7465→6fdf2717 | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E24 |
| V18 | 2027-01-01 | só and, web: Tela `saude-e-exercicios/ResumoTreino` falta em and, web | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C04: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C05: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C06: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C07: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C08: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C09: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E23 |
| V19 | 2027-01-01 | só web: Cenário `Abrir o resumo do treino salvo` 9b1787e0→fefb007e; RN `RN-SAU-EXECUCAO-018` 7c4b7d13→cf581a23; Tela `saude-e-exercicios/ResumoTreino` 6fdf2717→b17ec92d | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E26 |
| V20 | 2027-01-01 | só and: Cenário `Abrir o resumo do treino salvo` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-018` falta em and, ios, sau; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E25 |
| V21 | 2027-01-01 | só sau: Cenário `Abrir o resumo do treino salvo` falta em ios, sau; RN `RN-SAU-EXECUCAO-018` falta em ios, sau; Tela `saude-e-exercicios/ResumoTreino` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E27 |
| V22 | 2027-01-01 | só ios: Cenário `Abrir o resumo do treino salvo` falta em ios; RN `RN-SAU-EXECUCAO-018` falta em ios; Tela `saude-e-exercicios/ResumoTreino` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E30 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

No Android e no iPhone, a tela abre por "Abrir resumo" do assistente. No Android, a jornada `03/70` a percorre contra dev desde 2027-01-01. No iPhone, a conversa do assistente ainda não está no app ligado a dev, e as jornadas esperam por ela (`DEC-2434`).
