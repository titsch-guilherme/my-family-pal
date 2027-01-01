---
id: VAL-RF-SAU-TREINO-006
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-TREINO-006
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-SAU-TREINO-006 Plano semanal de treinos

Requisito: [RF-SAU-TREINO-006](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-006--plano-semanal-de-treinos) · capacidade `treinos` · matriz: [RF-SAU-TREINO-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-TREINO-006` | `c2f7f4b78f057e65` | E2 |
| Cenário | `Montar o plano` | `013911d2d77a55e4` | E2 |
| Cenário | `Próximo treino` | `64aeeaf1863a5111` | E2 |
| Cenário | `Folga` | `ff9b4813ff8460bf` | E2 |
| Cenário | `Sem lembrete` | `51ad413b91a126ad` | E2 |
| RN | `RN-SAU-TREINO-005` | `1fcd3423acbd1aa4` | E2 |
| RN | `RN-SAU-TREINO-010` | `1642deefcbd2beff` | E11 |
| Contrato | `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` | `0e14380ce99876bb` | E11 |
| Contrato | `codigo/contratos/health/commands/SetWorkoutPlan.v1.json` | `0c20c35c5508d8c7` | E2 |
| Contrato | `codigo/contratos/health/events/WorkoutPlanSet.v1.json` | `6a494985392176fd` | E2 |
| Tela | `saude-e-exercicios/TreinosPlano` | `dc8a5ff9b3757f6d` | E19 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E10 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E11 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E10 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E10 |
| Componente | `Sheet` | `3bc0c698c67722db` | E10 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E11 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-TREINO-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Montar o plano | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E18 | passou |
| C01 Montar o plano | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino006Test.kt` | Local (JVM, Gradle) | E17 | passou |
| C01 Montar o plano | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-006.test.tsx` | Local (Vitest) | E18 | passou |
| C02 Próximo treino | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E18 | passou |
| C02 Próximo treino | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino006Test.kt` | Local (JVM, Gradle) | E17 | passou |
| C02 Próximo treino | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-006.test.tsx` | Local (Vitest) | E18 | passou |
| C03 Folga | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E18 | passou |
| C03 Folga | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino006Test.kt` | Local (JVM, Gradle) | E17 | passou |
| C03 Folga | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-006.test.tsx` | Local (Vitest) | E18 | passou |
| C04 Sem lembrete | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E18 | passou |
| C04 Sem lembrete | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino006Test.kt` | Local (JVM, Gradle) | E17 | passou |
| C04 Sem lembrete | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-006.test.tsx` | Local (Vitest) | E18 | passou |
| C01 Montar o plano | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino006Tests.swift` | Local (swift test, macOS) | E19 | passou |
| C01 Montar o plano | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlanScreenTests.swift` | Local (swift test, macOS) | E19 | passou |
| C02 Próximo treino | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino006Tests.swift` | Local (swift test, macOS) | E19 | passou |
| C02 Próximo treino | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlanScreenTests.swift` | Local (swift test, macOS) | E19 | passou |
| C02 Próximo treino | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino012ScreenTests.swift` | Local (swift test, macOS) | E19 | passou |
| C03 Folga | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino006Tests.swift` | Local (swift test, macOS) | E19 | passou |
| C03 Folga | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlanScreenTests.swift` | Local (swift test, macOS) | E19 | passou |
| C04 Sem lembrete | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino006Tests.swift` | Local (swift test, macOS) | E19 | passou |
| C04 Sem lembrete | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlanScreenTests.swift` | Local (swift test, macOS) | E19 | passou |
| C01 Montar o plano | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreinoPlanStatesTest.kt` | Local (JVM, Gradle) | E17 | passou |
| C01 Montar o plano | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E17 | passou |
| C01 Montar o plano | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E20 | passou |
| C02 Próximo treino | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreinoPlanStatesTest.kt` | Local (JVM, Gradle) | E17 | passou |
| C02 Próximo treino | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E17 | passou |
| C03 Folga | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreinoPlanStatesTest.kt` | Local (JVM, Gradle) | E17 | passou |
| C03 Folga | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E17 | passou |
| C04 Sem lembrete | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E17 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-16 | `6cea1580` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois da aprovação da r22 e do merge da main. Suítes: serviço 207+89, web-app 150+101+61, Android 436 JVM (200 capturas Roborazzi), iOS 86+145+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E4 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E5 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E6 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E7 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E8 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E9 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E10 | 2026-12-26 | `e2c1df03e` | Local (swift test, macOS) | passou | [PR 802](https://github.com/titsch-guilherme/my-family-pal/pull/802), `main` em `e2c1df03e`: Workouts 267, Goals 105 |
| E11 | 2026-12-26 | `9ff8eae78` | Local Linux (nuvem): JVM (Gradle, Roborazzi) e Vitest | passou | [PR 810](https://github.com/titsch-guilherme/my-family-pal/pull/810); app-android unit-jvm 882; serviço de saúde 302 e 179, web-app workouts 411 |
| E12 | 2026-12-26 | `567e81c57` | Local (swift test, macOS; capturas no simulador iPhone 18 Pro Max) | passou | [PR 839](https://github.com/titsch-guilherme/my-family-pal/pull/839); app-ios workouts 319 testes e 240 capturas da tela de treinos |
| E13 | 2026-12-26 | `1b46050ab` | Local (Vitest) | passou | [PR 839](https://github.com/titsch-guilherme/my-family-pal/pull/839); servico-saude command-side 304 e query-side 182; o serviço não muda no PR |
| E14 | 2026-12-26 | `1b46050ab` | Local (Vitest) | passou | [PR 839](https://github.com/titsch-guilherme/my-family-pal/pull/839); web-app workouts 418 e ui-web 135, sem refazer as capturas do Chromium; o web não muda no PR |
| E15 | 2026-12-26 | `1b46050ab` | Local (JVM, Gradle) | passou | [PR 839](https://github.com/titsch-guilherme/my-family-pal/pull/839); app-android unit-jvm 825; o Android não muda no PR |
| E16 | 2026-12-27 | `130cc6617` | Local (swift test, macOS) | passou | app-ios: Workouts 487 (Core 158 e Goals 191 em `8d6dc2324`, sem mudança depois), no PR titsch-guilherme/my-family-pal#933; os testes de tela do iPhone das DIV-2305 e DIV-2306 |
| E17 | 2026-12-28 | `cc986b4cc5` | CI ci-app-android (JVM, na `main`) | passou | [run 52204035401](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52204035401); o PR 933 não muda o Android. Local, em `86df9ba54b` (PR 960, com a main e o 933): 03 unit-jvm 1195/0 e 136 capturas de ExecucaoTreino e TreinosPlano contra os protótipos atuais, mínimo de 95,1% |
| E18 | 2026-12-28 | `56fcabdd43` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#957; web e serviço depois da r41 (DIV-2117, DIV-2187): workouts 505, goals 176, ui-web 135, command-side 329, query-side 184 |
| E19 | 2026-12-28 | `ffd3225ee2` | Local (swift test, macOS e simulador) | passou | PR titsch-guilherme/my-family-pal#933, com a r41 do PR 955: Core 176, Workouts 608 e Goals 201; no simulador, 138 testes de tela do 03 e 35 do Core. Nenhuma falha |
| E20 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04 | — | E2 |
| V2 | 2026-12-14 | Contrato `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` 10db1056→605ca1d8; Contrato `codigo/contratos/health/commands/SetWorkoutPlan.v1.json` ea72f65b→0c20c35c | — | C01: só o x-assistant mudou (nome único da ferramenta e descrição, cr01 AST-012), e o corpo, o resultado e a autorização do contrato são os mesmos; C02: só o x-assistant mudou (nome único da ferramenta e descrição, cr01 AST-012), e o corpo, o resultado e a autorização do contrato são os mesmos; C03: só o x-assistant mudou (nome único da ferramenta e descrição, cr01 AST-012), e o corpo, o resultado e a autorização do contrato são os mesmos; C04: só o x-assistant mudou (nome único da ferramenta e descrição, cr01 AST-012), e o corpo, o resultado e a autorização do contrato são os mesmos | E2 |
| V3 | 2026-12-16 | Tela `saude-e-exercicios/TreinosPlano` 82701b1a→08eaf45a | C01, C02, C03, C04 | — | E3 |
| V4 | 2026-12-17 | só web: Componente `SetRow` 9b27b89f→7ca14cad | C01, C02, C03, C04 | — | E4 |
| V5 | 2026-12-17 | só web: Componente `ActionDock` 8b6041c4→d67f7589; Componente `NavigationRail` 4feab192→6018bfc4; Componente `SetRow` falta em and, ios; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03, C04 | — | E5 |
| V6 | 2026-12-17 | só web: Tela `saude-e-exercicios/TreinosPlano` 08eaf45a→b6970de6; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02, C03, C04 | — | E6 |
| V7 | 2026-12-17 | só and: Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02, C03, C04 | — | E8 |
| V8 | 2026-12-26 | só ios: RN `RN-SAU-TREINO-010` 063a3319→1642deef; Contrato `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` 605ca1d8→0e14380c; Tela `saude-e-exercicios/TreinosPlano` b6970de6→ae9fbef8; Componente `ActionDock` falta em ios; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03, C04 | — | E10 |
| V9 | 2026-12-26 | só and, sau, web: RN `RN-SAU-TREINO-010` falta em and, sau, web; Contrato `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` falta em and, sau, web; Tela `saude-e-exercicios/TreinosPlano` falta em and, web; Componente `Chip` falta em and, web; Componente `Snackbar` falta em and, web | C01, C02, C03, C04 | — | E11 |
| V10 | 2026-12-27 | só and: Tela `saude-e-exercicios/TreinosPlano` ae9fbef8→7ef133d3 | C01, C02, C03, C04 | — | E17 |
| V11 | 2026-12-27 | só sau, web: Tela `saude-e-exercicios/TreinosPlano` falta em ios, web | C01, C02, C03, C04 | — | E18 |
| V12 | 2026-12-27 | só ios: Tela `saude-e-exercicios/TreinosPlano` falta em ios | C01, C02, C03, C04 | — | E19 |
| V13 | 2027-01-01 | Tela `saude-e-exercicios/TreinosPlano` 7ef133d3→dc8a5ff9 | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C04: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E19 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
