---
id: VAL-RF-SAU-TREINO-013
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-TREINO-013
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-SAU-TREINO-013 Agrupar exercícios em superset

Requisito: [RF-SAU-TREINO-013](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-013--agrupar-exercícios-em-superset) · capacidade `treinos` · matriz: [RF-SAU-TREINO-013](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-TREINO-013` | `22e93f81545ad42b` | E2 |
| Cenário | `Criar superset` | `9f7be4b9979f4a1e` | E2 |
| Cenário | `Desfazer superset` | `ba5a16130b393282` | E2 |
| Cenário | `Descanso do superset` | `b43c4829afe83422` | E2 |
| RN | `RN-SAU-TREINO-013` | `ba043842cff6ea22` | E2 |
| Contrato | `codigo/contratos/health/commands/CreateWorkout.v1.json` | `719619f9667366e0` | E15 |
| Contrato | `codigo/contratos/health/commands/UpdateWorkout.v1.json` | `836b0155e6692602` | E15 |
| Tela | `saude-e-exercicios/TreinosPlano` | `dc8a5ff9b3757f6d` | E16 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E12 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E12 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E12 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E12 |
| Componente | `Sheet` | `3bc0c698c67722db` | E12 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E12 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |
| Fluxo | `saude-e-exercicios/01-montar-plano` | `4255142c4160cce7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-TREINO-013` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Criar superset | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E13 | passou |
| C01 Criar superset | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino013Test.kt` | Local (JVM, Gradle) | E16 | passou |
| C01 Criar superset | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-013.test.tsx` | Local (Vitest) | E14 | passou |
| C02 Desfazer superset | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E13 | passou |
| C02 Desfazer superset | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino013Test.kt` | Local (JVM, Gradle) | E16 | passou |
| C02 Desfazer superset | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-013.test.tsx` | Local (Vitest) | E14 | passou |
| C03 Descanso do superset | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E13 | passou |
| C03 Descanso do superset | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino013Test.kt` | Local (JVM, Gradle) | E16 | passou |
| C03 Descanso do superset | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-013.test.tsx` | Local (Vitest) | E14 | passou |
| C01 Criar superset | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino013Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C02 Desfazer superset | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino013Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C03 Descanso do superset | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino013Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C01 Criar superset | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E16 | passou |
| C02 Desfazer superset | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E16 | passou |
| C03 Descanso do superset | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionHistoryScreenTest.kt` | Local (JVM, Gradle) | E16 | passou |
| C01 Criar superset | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino013ScreenTests.swift` | Local (swift test, macOS) | E12 | passou |
| C02 Desfazer superset | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino013ScreenTests.swift` | Local (swift test, macOS) | E12 | passou |
| C02 Desfazer superset | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E17 | passou |
| C03 Descanso do superset | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino013ScreenTests.swift` | Local (swift test, macOS) | E12 | passou |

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
| E10 | 2026-12-24 | `9877de249` | CI deploy-dev (ci-servicos e ci-web-app, na `main`) | passou | [run 51648765866](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51648765866): os jobs de testes do servico-saude e do web-app/workouts passaram |
| E11 | 2026-12-24 | `d4966e8d1` | CI ci-app-android (JVM, na `main`) | passou | [run 51657425640](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51657425640), inclui `:feature:workouts:testDebugUnitTest` |
| E12 | 2026-12-26 | `567e81c57` | Local (swift test, macOS; capturas no simulador iPhone 18 Pro Max) | passou | [PR 839](https://github.com/titsch-guilherme/my-family-pal/pull/839); app-ios workouts 319 testes e 240 capturas da tela de treinos |
| E13 | 2026-12-26 | `1b46050ab` | Local (Vitest) | passou | [PR 839](https://github.com/titsch-guilherme/my-family-pal/pull/839); servico-saude command-side 304 e query-side 182; o serviço não muda no PR |
| E14 | 2026-12-26 | `1b46050ab` | Local (Vitest) | passou | [PR 839](https://github.com/titsch-guilherme/my-family-pal/pull/839); web-app workouts 418 e ui-web 135, sem refazer as capturas do Chromium; o web não muda no PR |
| E15 | 2026-12-26 | `1b46050ab` | Local (JVM, Gradle) | passou | [PR 839](https://github.com/titsch-guilherme/my-family-pal/pull/839); app-android unit-jvm 825; o Android não muda no PR |
| E16 | 2026-12-28 | `3eb90341c9` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#950: app-android unit-jvm 1182 |
| E17 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-16 | Tela `saude-e-exercicios/TreinosPlano` 82701b1a→08eaf45a | C01, C02, C03 | — | E3 |
| V3 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` defd01bc→041a970c; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` c4869c53→a7987878; Componente `SetRow` 9b27b89f→7ca14cad | C01, C02, C03 | — | E4 |
| V4 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios, sau; Componente `ActionDock` 8b6041c4→d67f7589; Componente `NavigationRail` 4feab192→6018bfc4; Componente `SetRow` falta em and, ios; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03 | — | E5 |
| V5 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/TreinosPlano` 08eaf45a→b6970de6; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02, C03 | — | E6 |
| V6 | 2026-12-17 | só and: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02, C03 | — | E8 |
| V7 | 2026-12-24 | só sau, web: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` 041a970c→9394534f; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em ios, sau; Tela `saude-e-exercicios/TreinosPlano` b6970de6→ae9fbef8; Componente `ActionDock` falta em ios; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03 | — | E10 |
| V8 | 2026-12-24 | só and: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, ios; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em ios; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `ActionDock` falta em ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em and, ios | C01, C02, C03 | — | E11 |
| V9 | 2026-12-26 | só ios: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` 9394534f→719619f9; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` a7987878→836b0155; Tela `saude-e-exercicios/TreinosPlano` falta em ios; Componente `ActionDock` falta em ios; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em ios | C01, C02, C03 | — | E12 |
| V10 | 2026-12-26 | só sau: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, sau, web; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, sau, web | C01, C02, C03 | — | E13 |
| V11 | 2026-12-26 | só web: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, web; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, web | C01, C02, C03 | — | E14 |
| V12 | 2026-12-26 | só and: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and | C01, C02, C03 | — | E15 |
| V13 | 2026-12-28 | só and: Tela `saude-e-exercicios/TreinosPlano` ae9fbef8→7ef133d3 | C01, C02, C03 | — | E16 |
| V14 | 2026-12-28 | só ios, web: Tela `saude-e-exercicios/TreinosPlano` falta em ios, web | — | C01: o protótipo só muda o próximo treino no estado registrado, sem tocar no superset (DIV-2150); C02: o protótipo só muda o próximo treino no estado registrado, sem tocar no superset (DIV-2150); C03: o protótipo só muda o próximo treino no estado registrado, sem tocar no superset (DIV-2150) | E16 |
| V15 | 2027-01-01 | Tela `saude-e-exercicios/TreinosPlano` 7ef133d3→dc8a5ff9 | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E16 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
