---
id: VAL-RF-SAU-TREINO-010
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-TREINO-010
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-SAU-TREINO-010 Plano de treino por estrutura (ciclo com folgas)

Requisito: [RF-SAU-TREINO-010](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-010--plano-de-treino-por-estrutura-ciclo-com-folgas) · capacidade `treinos` · matriz: [RF-SAU-TREINO-010](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-TREINO-010` | `3039c01115092cdc` | E3 |
| Cenário | `Plano por estrutura com folgas` | `273bbd79b950c641` | E2 |
| Cenário | `Exemplos de estrutura` | `f7bf94df235a0954` | E2 |
| Cenário | `ciclo de <tamanho> dias` | `b8d3ee96e3a887c7` | E2 |
| Cenário | `Próximo treino pula a folga` | `e7c41fff5b53a18e` | E2 |
| Cenário | `Dias livres` | `17d110675b524806` | E2 |
| Cenário | `Volta ao início` | `e511797cab4ee147` | E2 |
| Cenário | `Reordenar o ciclo` | `5bc5fb5205676a7e` | E2 |
| Cenário | `Trocar o modelo do plano` | `8114cf2d72fff74f` | E2 |
| Cenário | `Criar plano de treino (pedido de 2026-12-15, TRE-08 e TRE-09)` | `9ba6596d0e845883` | E3 |
| RN | `RN-SAU-TREINO-010` | `1642deefcbd2beff` | E3 |
| Contrato | `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` | `0e14380ce99876bb` | E13 |
| Contrato | `codigo/contratos/health/commands/SetWorkoutPlan.v1.json` | `0c20c35c5508d8c7` | E2 |
| Contrato | `codigo/contratos/health/events/WorkoutPlanSet.v1.json` | `6a494985392176fd` | E2 |
| Tela | `saude-e-exercicios/TreinosPlano` | `dc8a5ff9b3757f6d` | E21 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E3 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E3 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E3 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E3 |
| Componente | `Sheet` | `3bc0c698c67722db` | E3 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E13 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |
| Fluxo | `saude-e-exercicios/01-montar-plano` | `4255142c4160cce7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-TREINO-010` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Plano por estrutura com folgas | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E16 | passou |
| C01 Plano por estrutura com folgas | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino010Test.kt` | Local (JVM, Gradle) | E23 | passou |
| C01 Plano por estrutura com folgas | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-010.test.tsx` | Local (Vitest) | E24 | passou |
| C02 Exemplos de estrutura | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E16 | passou |
| C02 Exemplos de estrutura | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino010Test.kt` | Local (JVM, Gradle) | E23 | passou |
| C02 Exemplos de estrutura | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-010.test.tsx` | Local (Vitest) | E24 | passou |
| C03 ciclo de <tamanho> dias | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E16 | passou |
| C03 ciclo de <tamanho> dias | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino010Test.kt` | Local (JVM, Gradle) | E23 | passou |
| C03 ciclo de <tamanho> dias | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-010.test.tsx` | Local (Vitest) | E24 | passou |
| C04 Próximo treino pula a folga | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E16 | passou |
| C04 Próximo treino pula a folga | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino010Test.kt` | Local (JVM, Gradle) | E23 | passou |
| C04 Próximo treino pula a folga | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-010.test.tsx` | Local (Vitest) | E24 | passou |
| C05 Dias livres | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E16 | passou |
| C05 Dias livres | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino010Test.kt` | Local (JVM, Gradle) | E23 | passou |
| C05 Dias livres | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-010.test.tsx` | Local (Vitest) | E24 | passou |
| C06 Volta ao início | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E16 | passou |
| C06 Volta ao início | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino010Test.kt` | Local (JVM, Gradle) | E23 | passou |
| C06 Volta ao início | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-010.test.tsx` | Local (Vitest) | E24 | passou |
| C07 Reordenar o ciclo | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E16 | passou |
| C07 Reordenar o ciclo | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino010Test.kt` | Local (JVM, Gradle) | E23 | passou |
| C07 Reordenar o ciclo | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-010.test.tsx` | Local (Vitest) | E24 | passou |
| C08 Trocar o modelo do plano | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E16 | passou |
| C08 Trocar o modelo do plano | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino010Test.kt` | Local (JVM, Gradle) | E23 | passou |
| C08 Trocar o modelo do plano | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-010.test.tsx` | Local (Vitest) | E24 | passou |
| C01 Plano por estrutura com folgas | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino010Tests.swift` | Local (swift test, macOS) | E25 | passou |
| C01 Plano por estrutura com folgas | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlanScreenTests.swift` | Local (swift test, macOS) | E25 | passou |
| C02 Exemplos de estrutura | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino010Tests.swift` | Local (swift test, macOS) | E25 | passou |
| C02 Exemplos de estrutura | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlanScreenTests.swift` | Local (swift test, macOS) | E25 | passou |
| C03 ciclo de <tamanho> dias | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino010Tests.swift` | Local (swift test, macOS) | E25 | passou |
| C03 ciclo de <tamanho> dias | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlanScreenTests.swift` | Local (swift test, macOS) | E25 | passou |
| C04 Próximo treino pula a folga | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino010Tests.swift` | Local (swift test, macOS) | E25 | passou |
| C04 Próximo treino pula a folga | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlanScreenTests.swift` | Local (swift test, macOS) | E25 | passou |
| C05 Dias livres | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino010Tests.swift` | Local (swift test, macOS) | E25 | passou |
| C05 Dias livres | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlanScreenTests.swift` | Local (swift test, macOS) | E25 | passou |
| C06 Volta ao início | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino010Tests.swift` | Local (swift test, macOS) | E25 | passou |
| C06 Volta ao início | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlanScreenTests.swift` | Local (swift test, macOS) | E25 | passou |
| C07 Reordenar o ciclo | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino010Tests.swift` | Local (swift test, macOS) | E25 | passou |
| C07 Reordenar o ciclo | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlanScreenTests.swift` | Local (swift test, macOS) | E25 | passou |
| C08 Trocar o modelo do plano | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino010Tests.swift` | Local (swift test, macOS) | E25 | passou |
| C08 Trocar o modelo do plano | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlanScreenTests.swift` | Local (swift test, macOS) | E25 | passou |
| C01 Plano por estrutura com folgas | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E23 | passou |
| C02 Exemplos de estrutura | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E23 | passou |
| C03 ciclo de <tamanho> dias | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E23 | passou |
| C03 ciclo de <tamanho> dias | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E22 | passou |
| C04 Próximo treino pula a folga | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E23 | passou |
| C05 Dias livres | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E23 | passou |
| C06 Volta ao início | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E23 | passou |
| C07 Reordenar o ciclo | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E23 | passou |
| C08 Trocar o modelo do plano | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E23 | passou |
| C09 Criar plano de treino (pedido de 2026-12-15, TRE-08 e TRE-09) | sau | N/A | N/A — sem camada do serviço na tabela de casos: é só da tela | — | — | — |
| C09 Criar plano de treino (pedido de 2026-12-15, TRE-08 e TRE-09) | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/NewWorkoutScreenTest.kt` | Local (JVM, Gradle) | E23 | passou |
| C09 Criar plano de treino (pedido de 2026-12-15, TRE-08 e TRE-09) | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-010.test.tsx` | Local (Vitest) | E24 | passou |
| C09 Criar plano de treino (pedido de 2026-12-15, TRE-08 e TRE-09) | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E24 | passou |
| C09 Criar plano de treino (pedido de 2026-12-15, TRE-08 e TRE-09) | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlanScreenTests.swift` | Local (swift test, macOS) | E25 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-16 | `6cea1580` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois da aprovação da r22 e do merge da main. Suítes: serviço 207+89, web-app 150+101+61, Android 436 JVM (200 capturas Roborazzi), iOS 86+145+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E4 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E5 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E6 | 2026-12-17 | `563e61b19` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E7 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E8 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E9 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E10 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E11 | 2026-12-23 | `4a103ffa3` | Local Linux (nuvem): Vitest (serviço: command-side 245, query-side 100; web-app: workouts 301, goals 116, ui-web 92), teclado e capturas no Chromium | passou | branch `claude/treinos-novo-treino` (TRE-06 a TRE-09 e TRE-12 no serviço e no web); PR a abrir |
| E12 | 2026-12-26 | `6cd8bc65b7` | Local (Vitest, nuvem) | passou | [PR 855](https://github.com/titsch-guilherme/my-family-pal/pull/855): Vitest do servico-saude, 319 e 183 testes; C07 com a última posição feita que acompanha o treino (DIV-2146) |
| E13 | 2026-12-26 | `6cd8bc65b7` | Local (Vitest, nuvem) | passou | [PR 855](https://github.com/titsch-guilherme/my-family-pal/pull/855): web-app: workouts 446, ui-web 135; o web não muda neste PR, e a captura de "Criar plano de treino" é a de `09665e56a0`, já na main |
| E14 | 2026-12-26 | `83967a9d56` | CI (JVM, Gradle) | passou | [ci-app-android na main](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51917678775), testes JVM de todos os módulos; o app, os contratos e as telas não mudam neste PR |
| E15 | 2026-12-26 | `538b50a1d` | Local (swift test, macOS) | passou | [PR 797](https://github.com/titsch-guilherme/my-family-pal/pull/797): pacote Workouts, 267 testes; depois dela, nos contratos deste RF só entrou o campo opcional do autor do plano (PR 801), que o app ainda não lê; o pacote não mudou |
| E16 | 2026-12-26 | `0e22830d11` | Local (Vitest, nuvem) | passou | [PR 855](https://github.com/titsch-guilherme/my-family-pal/pull/855): Vitest do servico-saude, 324 e 183 testes, na revisão; C07 com a correção do treino que se repete no ciclo |
| E17 | 2026-12-26 | `5a7a9659d` | Local Linux (nuvem): JVM (Gradle, Roborazzi) e Vitest | passou | [PR 810](https://github.com/titsch-guilherme/my-family-pal/pull/810); app-android unit-jvm 883; servico-saude 302+179, web-app workouts 411, goals 128 |
| E18 | 2026-12-26 | `567e81c57` | Local (swift test, macOS; capturas no simulador iPhone 18 Pro Max) | passou | [PR 839](https://github.com/titsch-guilherme/my-family-pal/pull/839); app-ios workouts 319 testes e 240 capturas da tela de treinos |
| E19 | 2026-12-30 | `610699a451` | Local (Vitest e capturas no Chromium) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: web-app: workouts 506, goals 180, ui-web 138, sem falha; capturas refeitas em `2cde7b2646` e, na tela `treinos-plano-visao-geral`, em `fc0be0b754`, em 97% ou mais; o código dessas telas não mudou até `610699a451` |
| E20 | 2026-12-30 | `610699a451` | Local (JVM, Gradle e capturas Roborazzi) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-android: 1.219 testes, sem falha; capturas refeitas no PR 1008 |
| E21 | 2026-12-30 | `610699a451` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-ios: Core 197, Workouts 623, Goals 204 e capturas do 03 138 testes, sem falha; capturas refeitas neste PR |
| E22 | 2026-12-30 | `9242a4904c` | Local (Vitest) | passou | [PR 1037](https://github.com/titsch-guilherme/my-family-pal/pull/1037); api-agente: 741 testes, sem falha |
| E23 | 2027-01-01 | `9eebce6413` | Local (JVM, Gradle, nuvem) | passou | [PR 1155](https://github.com/titsch-guilherme/my-family-pal/pull/1155); app-android: treinos, objetivos e design system 1534, sem falha; o ciclo de um dia fala no singular (DIV-224); capturas das telas do RF refeitas, todas acima de 95% do protótipo |
| E24 | 2027-01-01 | `9eebce6413` | Local (Vitest e Chromium, nuvem) | passou | [PR 1155](https://github.com/titsch-guilherme/my-family-pal/pull/1155); web: treinos 518, objetivos 190, ui-web 144 e teclado 70; api-agente 800; sem falha; o ciclo de um dia fala no singular (DIV-224); capturas das telas do RF refeitas, todas acima de 95% do protótipo |
| E25 | 2027-01-01 | `9c35d609b7` | Local (swift test no macOS e Xcode, simulador de iPhone) | passou | [PR 1155](https://github.com/titsch-guilherme/my-family-pal/pull/1155), em lote com o PR 1157; app-ios: core 208, objetivos 213 e treinos 645 testes, 3 fluxos Mock e 142 capturas do módulo, sem falha; o ciclo de um dia fala no singular (DIV-224) |
| E26 | 2027-01-01 | `9c35d609b7` | Dev (Maestro, simuladores de iPhone do Air) | passou | [PR 1155](https://github.com/titsch-guilherme/my-family-pal/pull/1155), em lote; jornadas 03/33, 44, 47 e 66 contra dev, na primeira tentativa |
| E27 | 2027-01-01 | `dc82ae683d` | Dev (Maestro, emulador Android do Air) | passou | [PR 1155](https://github.com/titsch-guilherme/my-family-pal/pull/1155), em lote; jornadas 03/33, 44, 47 e 66 contra dev |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04, C05, C06, C07, C08 | — | E2 |
| V2 | 2026-12-14 | Contrato `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` 10db1056→605ca1d8; Contrato `codigo/contratos/health/commands/SetWorkoutPlan.v1.json` ea72f65b→0c20c35c | — | C01: só o x-assistant mudou (nome único da ferramenta e descrição, cr01 AST-012), e o corpo, o resultado e a autorização do contrato são os mesmos; C02: só o x-assistant mudou (nome único da ferramenta e descrição, cr01 AST-012), e o corpo, o resultado e a autorização do contrato são os mesmos; C03: só o x-assistant mudou (nome único da ferramenta e descrição, cr01 AST-012), e o corpo, o resultado e a autorização do contrato são os mesmos; C04: só o x-assistant mudou (nome único da ferramenta e descrição, cr01 AST-012), e o corpo, o resultado e a autorização do contrato são os mesmos; C05: só o x-assistant mudou (nome único da ferramenta e descrição, cr01 AST-012), e o corpo, o resultado e a autorização do contrato são os mesmos; C06: só o x-assistant mudou (nome único da ferramenta e descrição, cr01 AST-012), e o corpo, o resultado e a autorização do contrato são os mesmos; C07: só o x-assistant mudou (nome único da ferramenta e descrição, cr01 AST-012), e o corpo, o resultado e a autorização do contrato são os mesmos; C08: só o x-assistant mudou (nome único da ferramenta e descrição, cr01 AST-012), e o corpo, o resultado e a autorização do contrato são os mesmos | E2 |
| V3 | 2026-12-16 | Tela `saude-e-exercicios/TreinosPlano` 82701b1a→08eaf45a | C01, C02, C03, C04, C05, C06, C07, C08 | — | E3 |
| V4 | 2026-12-17 | só web: Componente `SetRow` 9b27b89f→7ca14cad | C01, C02, C03, C04, C05, C06, C07, C08 | — | E4 |
| V5 | 2026-12-17 | só web: Componente `ActionDock` 8b6041c4→d67f7589; Componente `NavigationRail` 4feab192→6018bfc4; Componente `SetRow` falta em and, ios; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03, C04, C05, C06, C07, C08 | — | E5 |
| V6 | 2026-12-17 | só web: Tela `saude-e-exercicios/TreinosPlano` 08eaf45a→b6970de6; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08 | — | E7 |
| V7 | 2026-12-17 | só and: Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08 | — | E9 |
| V8 | 2026-12-23 | só web: RF `RF-SAU-TREINO-010` b0300037→3039c011; Cenário `Criar plano de treino (pedido de 2026-12-15, TRE-08 e TRE-09)` novo; RN `RN-SAU-TREINO-010` 063a3319→1642deef; Contrato `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` 605ca1d8→47967893; Tela `saude-e-exercicios/TreinosPlano` b6970de6→ae9fbef8; Componente `ActionDock` falta em ios; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E11 |
| V9 | 2026-12-23 | só sau: RF `RF-SAU-TREINO-010` falta em and, ios, sau; Cenário `Criar plano de treino (pedido de 2026-12-15, TRE-08 e TRE-09)` falta em and, ios, sau; RN `RN-SAU-TREINO-010` falta em and, ios, sau; Contrato `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `ActionDock` falta em ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08 | C09: só da tela, sem camada do serviço | E11 |
| V10 | 2026-12-23 | só and: RF `RF-SAU-TREINO-010` falta em and, ios; Cenário `Criar plano de treino (pedido de 2026-12-15, TRE-08 e TRE-09)` falta em and, ios; RN `RN-SAU-TREINO-010` falta em and, ios; Contrato `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` falta em and, ios; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `ActionDock` falta em ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios | — | C01: o cenário não mudou, e o código deste app também não; C02: o cenário não mudou, e o código deste app também não; C03: o cenário não mudou, e o código deste app também não; C04: o cenário não mudou, e o código deste app também não; C05: o cenário não mudou, e o código deste app também não; C06: o cenário não mudou, e o código deste app também não; C07: o cenário não mudou, e o código deste app também não; C08: o cenário não mudou, e o código deste app também não; C09: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma | E10 |
| V11 | 2026-12-23 | só ios: RF `RF-SAU-TREINO-010` falta em ios; Cenário `Criar plano de treino (pedido de 2026-12-15, TRE-08 e TRE-09)` falta em ios; RN `RN-SAU-TREINO-010` falta em ios; Contrato `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` falta em ios; Tela `saude-e-exercicios/TreinosPlano` falta em ios; Componente `ActionDock` falta em ios; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios | — | C01: o cenário não mudou, e o código deste app também não; C02: o cenário não mudou, e o código deste app também não; C03: o cenário não mudou, e o código deste app também não; C04: o cenário não mudou, e o código deste app também não; C05: o cenário não mudou, e o código deste app também não; C06: o cenário não mudou, e o código deste app também não; C07: o cenário não mudou, e o código deste app também não; C08: o cenário não mudou, e o código deste app também não; C09: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma | E3 |
| V12 | 2026-12-26 | só sau: Contrato `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` 47967893→0e14380c; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E12 |
| V13 | 2026-12-26 | só and: Contrato `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` falta em and, ios, web; Componente `Snackbar` falta em and, ios, web | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E14 |
| V14 | 2026-12-26 | só ios: Contrato `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` falta em ios, web; Componente `Snackbar` falta em ios, web | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E15 |
| V15 | 2026-12-26 | só web: Contrato `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` falta em web; Componente `Snackbar` falta em web | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E13 |
| V16 | 2026-12-26 | só and: C09 passa a ter teste no Android | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E17 |
| V17 | 2026-12-30 | só web: Tela `saude-e-exercicios/TreinosPlano` ae9fbef8→7ef133d3 | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E19 |
| V18 | 2026-12-30 | só and: Tela `saude-e-exercicios/TreinosPlano` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E20 |
| V19 | 2026-12-30 | só ios: Tela `saude-e-exercicios/TreinosPlano` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E21 |
| V20 | 2027-01-01 | Tela `saude-e-exercicios/TreinosPlano` 7ef133d3→dc8a5ff9 | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C04: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C05: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C06: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C07: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C08: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C09: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E21 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
