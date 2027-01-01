---
id: VAL-RF-SAU-TREINO-011
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-TREINO-011
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-SAU-TREINO-011 Alvo por série (repetições e carga diferentes em cada série)

Requisito: [RF-SAU-TREINO-011](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-011--alvo-por-série) · capacidade `treinos` · matriz: [RF-SAU-TREINO-011](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-TREINO-011` | `e2495b144efc0f25` | E2 |
| Cenário | `Séries diferentes` | `5a75bb2e2ce0b96d` | E2 |
| Cenário | `Séries iguais` | `7c38cfbd935f18d9` | E2 |
| Cenário | `Ajuste em lote` | `f4781aab082efc97` | E2 |
| RN | `RN-SAU-TREINO-003` | `46570656b9876072` | E14 |
| RN | `RN-SAU-TREINO-011` | `84e9bb750a68b188` | E2 |
| Contrato | `codigo/contratos/health/commands/CreateWorkout.v1.json` | `719619f9667366e0` | E14 |
| Contrato | `codigo/contratos/health/queries/GetWorkout.v1.json` | `3a8d51c379842a5b` | E20 |
| Contrato | `codigo/contratos/health/commands/UpdateWorkout.v1.json` | `836b0155e6692602` | E14 |
| Tela | `saude-e-exercicios/TreinosPlano` | `dc8a5ff9b3757f6d` | E20 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E14 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E14 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E14 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E14 |
| Componente | `Sheet` | `3bc0c698c67722db` | E14 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E14 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |
| Fluxo | `saude-e-exercicios/01-montar-plano` | `4255142c4160cce7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-TREINO-011` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Séries diferentes | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E21 | passou |
| C01 Séries diferentes | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino011Test.kt` | Local (JVM, Gradle) | E19 | passou |
| C01 Séries diferentes | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-011.test.tsx` | Local (Vitest) | E21 | passou |
| C02 Séries iguais | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E21 | passou |
| C02 Séries iguais | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino011Test.kt` | Local (JVM, Gradle) | E19 | passou |
| C02 Séries iguais | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-011.test.tsx` | Local (Vitest) | E21 | passou |
| C03 Ajuste em lote | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E21 | passou |
| C03 Ajuste em lote | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino011Test.kt` | Local (JVM, Gradle) | E19 | passou |
| C03 Ajuste em lote | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-011.test.tsx` | Local (Vitest) | E21 | passou |
| C01 Séries diferentes | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino011Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C02 Séries iguais | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino011Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C03 Ajuste em lote | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino011Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C01 Séries diferentes | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreinoEditScreenTests.swift` | Local (swift test, macOS) | E20 | passou |
| C02 Séries iguais | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreinoEditScreenTests.swift` | Local (swift test, macOS) | E20 | passou |
| C03 Ajuste em lote | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreinoEditScreenTests.swift` | Local (swift test, macOS) | E20 | passou |
| C01 Séries diferentes | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E19 | passou |
| C02 Séries iguais | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E19 | passou |
| C03 Ajuste em lote | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E19 | passou |
| C01 Séries diferentes | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino011ScreenTests.swift` | Local (swift test, macOS) | E20 | passou |
| C01 Séries diferentes | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E22 | passou |
| C02 Séries iguais | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino011ScreenTests.swift` | Local (swift test, macOS) | E20 | passou |
| C03 Ajuste em lote | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino011ScreenTests.swift` | Local (swift test, macOS) | E20 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-16 | `6cea1580` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois da aprovação da r22 e do merge da main. Suítes: serviço 207+89, web-app 150+101+61, Android 436 JVM (200 capturas Roborazzi), iOS 86+145+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E4 | 2026-12-17 | `3228952b4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E5 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E6 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E7 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E8 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E9 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E10 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E11 | 2026-12-27 | `e63f23939e` | Local Linux (nuvem): Vitest (serviço) | passou | PR titsch-guilherme/my-family-pal#907; command-side 324, query-side 183 |
| E12 | 2026-12-27 | `e63f23939e` | Local (Vitest e captura do web, nuvem) | passou | PR titsch-guilherme/my-family-pal#907; workouts 491, ui-web 135, teclado 25; a mudança que falha avisa (DIV-2180); 7 capturas refeitas, ≥ 97,8% |
| E13 | 2026-12-27 | `18495538bf` | CI ci-app-android (JVM, na `main`) | passou | [run 52036698685](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52036698685), todos os módulos; o app Android não mudou depois |
| E14 | 2026-12-26 | `b90174b65` | Local (swift test, macOS) | passou | [PR 805](https://github.com/titsch-guilherme/my-family-pal/pull/805): pacote Workouts, 269 testes; depois dela, no pacote só entrou a chave de um texto novo (r40) |
| E15 | 2026-12-27 | `37da6c0910` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 918](https://github.com/titsch-guilherme/my-family-pal/pull/918): Workouts 468 e capturas do 03 130; o tempo digitado nos quatro formatos (DIV-2300) e os testes de tela da folha de séries |
| E16 | 2026-12-26 | `4ec01b8a08` | Local (swift test, macOS) | passou | [PR 911](https://github.com/titsch-guilherme/my-family-pal/pull/911): Workouts 497 testes, 0 falhas; os casos na tela em `RfSauTreinoEditScreenTests` |
| E17 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |
| E18 | 2026-12-30 | `610699a451` | Local (Vitest e capturas no Chromium) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: web-app: workouts 506, goals 180, ui-web 138, sem falha; capturas refeitas em `2cde7b2646` e, na tela `treinos-plano-visao-geral`, em `fc0be0b754`, em 97% ou mais; o código dessas telas não mudou até `610699a451` |
| E19 | 2026-12-30 | `610699a451` | Local (JVM, Gradle e capturas Roborazzi) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-android: 1.219 testes, sem falha; capturas refeitas no PR 1008 |
| E20 | 2026-12-30 | `610699a451` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-ios: Core 197, Workouts 623, Goals 204 e capturas do 03 138 testes, sem falha; capturas refeitas neste PR |
| E21 | 2026-12-30 | `d3ecf846f2` | Local (Vitest, nuvem) | passou | [PR 1046](https://github.com/titsch-guilherme/my-family-pal/pull/1046), DIV-2349: servico-saude command-side 332 e query-side 186; web workouts 507 |
| E22 | 2026-12-30 | `d3ecf846f2` | Local (Vitest, nuvem) | passou | [PR 1046](https://github.com/titsch-guilherme/my-family-pal/pull/1046), DIV-2349: api-agente 741, com o campo opcional novo do contrato |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-16 | Tela `saude-e-exercicios/TreinosPlano` 82701b1a→08eaf45a | C01, C02, C03 | — | E3 |
| V3 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` defd01bc→041a970c; Contrato `codigo/contratos/health/queries/GetWorkout.v1.json` fa09d1d5→c92f9293; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` c4869c53→a7987878; Componente `SetRow` 9b27b89f→7ca14cad | C01, C02, C03 | — | E5 |
| V4 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/queries/GetWorkout.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios, sau; Componente `ActionDock` 8b6041c4→d67f7589; Componente `NavigationRail` 4feab192→6018bfc4; Componente `SetRow` falta em and, ios; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03 | — | E6 |
| V5 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/queries/GetWorkout.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/TreinosPlano` 08eaf45a→b6970de6; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02, C03 | — | E7 |
| V6 | 2026-12-17 | só and: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/queries/GetWorkout.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02, C03 | — | E9 |
| V7 | 2026-12-27 | só sau: RN `RN-SAU-TREINO-003` 10c61064→46570656; Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` 041a970c→719619f9; Contrato `codigo/contratos/health/queries/GetWorkout.v1.json` c92f9293→fe24d58f; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` a7987878→836b0155; Tela `saude-e-exercicios/TreinosPlano` b6970de6→ae9fbef8; Componente `ActionDock` falta em ios; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03 | — | E11 |
| V8 | 2026-12-27 | só web: RN `RN-SAU-TREINO-003` falta em and, ios, web; Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, ios, web; Contrato `codigo/contratos/health/queries/GetWorkout.v1.json` falta em and, ios, web; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios, web; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios, web; Componente `ActionDock` falta em ios; Componente `Chip` falta em and, ios, web; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em and, ios, web | C01, C02, C03 | — | E12 |
| V9 | 2026-12-27 | só and: RN `RN-SAU-TREINO-003` falta em and, ios; Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, ios; Contrato `codigo/contratos/health/queries/GetWorkout.v1.json` falta em and, ios; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `ActionDock` falta em ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em and, ios | C01, C02, C03 | — | E13 |
| V10 | 2026-12-27 | só ios: RN `RN-SAU-TREINO-003` falta em ios; Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em ios; Contrato `codigo/contratos/health/queries/GetWorkout.v1.json` falta em ios; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em ios; Tela `saude-e-exercicios/TreinosPlano` falta em ios; Componente `ActionDock` falta em ios; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em ios | C01, C02, C03 | — | E14 |
| V11 | 2026-12-30 | só web: Tela `saude-e-exercicios/TreinosPlano` ae9fbef8→7ef133d3 | C01, C02, C03 | — | E18 |
| V12 | 2026-12-30 | só and: Tela `saude-e-exercicios/TreinosPlano` falta em and, ios | C01, C02, C03 | — | E19 |
| V13 | 2026-12-30 | só ios: Tela `saude-e-exercicios/TreinosPlano` falta em ios | C01, C02, C03 | — | E20 |
| V14 | 2026-12-31 | só sau, web: Contrato `codigo/contratos/health/queries/GetWorkout.v1.json` fe24d58f→3a8d51c3 | C01, C02, C03 | — | E21 |
| V15 | 2026-12-31 | só agente: Contrato `codigo/contratos/health/queries/GetWorkout.v1.json` falta em agente, and, ios | C01 | — | E22 |
| V16 | 2026-12-31 | só and: Contrato `codigo/contratos/health/queries/GetWorkout.v1.json` falta em and, ios | — | C01: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C02: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C03: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349) | E19 |
| V17 | 2026-12-31 | só ios: Contrato `codigo/contratos/health/queries/GetWorkout.v1.json` falta em ios | — | C01: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C02: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C03: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349) | E20 |
| V18 | 2027-01-01 | Tela `saude-e-exercicios/TreinosPlano` 7ef133d3→dc8a5ff9 | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E20 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
