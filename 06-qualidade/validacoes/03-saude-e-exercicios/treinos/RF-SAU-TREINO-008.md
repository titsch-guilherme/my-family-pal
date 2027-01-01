---
id: VAL-RF-SAU-TREINO-008
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-TREINO-008
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-SAU-TREINO-008 Gerenciar os treinos de um dependente

Requisito: [RF-SAU-TREINO-008](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-008--gerenciar-os-treinos-de-um-dependente) · capacidade `treinos` · matriz: [RF-SAU-TREINO-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-TREINO-008` | `f35d3787ec8ea497` | E2 |
| Cenário | `Responsável` | `9f139db24120ed75` | E2 |
| Cenário | `Membro adulto também é responsável (revisto em 2026-12-13, DIV-015)` | `a9da533620c545f6` | E3 |
| Cenário | `Quem não é responsável` | `94146af800889f14` | E3 |
| RN | `RN-SAU-TREINO-002` | `410fd4833ab72c1b` | E2 |
| Contrato | `codigo/contratos/health/commands/CreateWorkout.v1.json` | `719619f9667366e0` | E14 |
| Contrato | `codigo/contratos/health/queries/ListWorkouts.v1.json` | `7eb3bb681f21bbe8` | E14 |
| Contrato | `codigo/contratos/health/commands/UpdateWorkout.v1.json` | `836b0155e6692602` | E14 |
| Tela | `saude-e-exercicios/TreinosPlano` | `dc8a5ff9b3757f6d` | E18 |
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

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-TREINO-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Responsável | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E15 | passou |
| C01 Responsável | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino008Test.kt` | Local (JVM, Gradle) | E18 | passou |
| C01 Responsável | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-008.test.tsx` | Local (Vitest) | E16 | passou |
| C01 Responsável | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino008Tests.swift` | Local (swift test, macOS) | E17 | passou |
| C02 Membro adulto também é responsável (revisto em 2026-12-13, DIV-015) | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E15 | passou |
| C02 Membro adulto também é responsável (revisto em 2026-12-13, DIV-015) | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino008Test.kt` | Local (JVM, Gradle) | E18 | passou |
| C02 Membro adulto também é responsável (revisto em 2026-12-13, DIV-015) | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino008Tests.swift` | Local (swift test, macOS) | E17 | passou |
| C02 Membro adulto também é responsável (revisto em 2026-12-13, DIV-015) | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-008.test.tsx` | Local (Vitest) | E16 | passou |
| C03 Quem não é responsável | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E15 | passou |
| C03 Quem não é responsável | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino008Test.kt` | Local (JVM, Gradle) | E18 | passou |
| C03 Quem não é responsável | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino008Tests.swift` | Local (swift test, macOS) | E17 | passou |
| C03 Quem não é responsável | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-008.test.tsx` | Local (Vitest) | E16 | passou |
| C01 Responsável | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E18 | passou |
| C02 Membro adulto também é responsável (revisto em 2026-12-13, DIV-015) | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E18 | passou |
| C03 Quem não é responsável | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E18 | passou |
| C01 Responsável | ios | mockado (ViewInspector + serviço em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino008ScreenTests.swift` | Local (swift test, macOS) | E17 | passou |
| C01 Responsável | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E19 | passou |
| C02 Membro adulto também é responsável (revisto em 2026-12-13, DIV-015) | ios | mockado (ViewInspector + serviço em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino008ScreenTests.swift` | Local (swift test, macOS) | E17 | passou |
| C03 Quem não é responsável | ios | mockado (ViewInspector + serviço em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino008ScreenTests.swift` | Local (swift test, macOS) | E17 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-13 | `3a3b6ce4` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e swift-snapshot-testing (iOS), Maestro nas variantes mock | passou | branch `claude/project-thread-22hh4j` (fechamento do módulo 03 após r13-r15, correções do code review e PR 65); ainda sem PR. Suítes: serviço 193+85, web-app 122+94+49, Android 403 JVM (200 Roborazzi) e Maestro 2/2 na variante mock, iOS 57+129+83, 85 snapshots e Maestro 3/3 na variante mock; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E4 | 2026-12-16 | `6cea1580` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois da aprovação da r22 e do merge da main. Suítes: serviço 207+89, web-app 150+101+61, Android 436 JVM (200 capturas Roborazzi), iOS 86+145+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E5 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E6 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E7 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E8 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E9 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E10 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E11 | 2026-12-25 | `81fe34cda` | Local (Vitest) | passou | [PR 695](https://github.com/titsch-guilherme/my-family-pal/pull/695); `createdBy` no plano ativo do `GetWorkoutPlan`; command-side 299, query-side 177 |
| E12 | 2026-12-25 | `81fe34cda` | Local Linux (nuvem): Vitest | passou | [PR 695](https://github.com/titsch-guilherme/my-family-pal/pull/695); web-app: workouts 400 |
| E13 | 2026-12-25 | `cfe286ecf` | CI ci-app-android (JVM, na `main`) | passou | [run 51713105321](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51713105321) |
| E14 | 2026-12-24 | `dbccb5e13` | Local (swift test, macOS) | passou | [PR 598](https://github.com/titsch-guilherme/my-family-pal/pull/598); Workouts 262; depois dela, nos contratos deste RF só mudou o tempo máximo de uma série (2 h para 6 h) |
| E15 | 2026-12-26 | `cb7844ef6` | Local Linux (nuvem): Vitest | passou | PR que substitui o #695 (quem montou o plano, quem registrou); command-side 302, query-side 179 |
| E16 | 2026-12-26 | `cb7844ef6` | Local Linux (nuvem): Vitest | passou | PR que substitui o #695 (quem montou o plano, quem registrou); workouts 410, goals 127, ui-web 135; capturas das telas refeitas |
| E17 | 2026-12-27 | `e8ffad2e1` | Local (swift test, macOS) | passou | [PR 910](https://github.com/titsch-guilherme/my-family-pal/pull/910); Workouts 412; casos na tela de Treinos e volta para "Você" quando o membro sai da família |
| E18 | 2026-12-28 | `f03e76a17d` | Local (JVM, Gradle) | passou | [PR 986](https://github.com/titsch-guilherme/my-family-pal/pull/986) (DIV-2441 no Android): app-android unit-jvm 1196; 72 capturas de `TreinosPlano` contra o protótipo atual, mínimo de 95,1% |
| E19 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02 | — | E2 |
| V2 | 2026-12-13 | Cenário `Membro adulto também é responsável (revisto em 2026-12-13, DIV-015)` novo; Cenário `Quem não é responsável` novo; Cenário `Não responsável` retirado | C03 | — | E3 |
| V3 | 2026-12-16 | Tela `saude-e-exercicios/TreinosPlano` 82701b1a→08eaf45a | C01, C02, C03 | — | E4 |
| V4 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` defd01bc→041a970c; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` c4869c53→a7987878; Componente `SetRow` 9b27b89f→7ca14cad | C01, C02, C03 | — | E5 |
| V5 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios, sau; Componente `ActionDock` 8b6041c4→d67f7589; Componente `NavigationRail` 4feab192→6018bfc4; Componente `SetRow` falta em and, ios; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03 | — | E6 |
| V6 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/TreinosPlano` 08eaf45a→b6970de6; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02, C03 | — | E7 |
| V7 | 2026-12-17 | só and: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02, C03 | — | E9 |
| V8 | 2026-12-25 | só sau: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` 041a970c→719619f9; Contrato `codigo/contratos/health/queries/ListWorkouts.v1.json` e97b21aa→7eb3bb68; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` a7987878→836b0155; Tela `saude-e-exercicios/TreinosPlano` b6970de6→ae9fbef8; Componente `ActionDock` falta em ios; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03 | — | E11 |
| V9 | 2026-12-25 | só web: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, ios, web; Contrato `codigo/contratos/health/queries/ListWorkouts.v1.json` falta em and, ios, web; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios, web; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios, web; Componente `ActionDock` falta em ios; Componente `Chip` falta em and, ios, web; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em and, ios, web | C01, C02, C03 | — | E12 |
| V10 | 2026-12-25 | só and: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em and, ios; Contrato `codigo/contratos/health/queries/ListWorkouts.v1.json` falta em and, ios; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `ActionDock` falta em ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em and, ios | C01, C02, C03 | — | E13 |
| V11 | 2026-12-25 | só ios: Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` falta em ios; Contrato `codigo/contratos/health/queries/ListWorkouts.v1.json` falta em ios; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em ios; Tela `saude-e-exercicios/TreinosPlano` falta em ios; Componente `ActionDock` falta em ios; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em ios | C01, C02, C03 | — | E14 |
| V12 | 2026-12-28 | só and: Tela `saude-e-exercicios/TreinosPlano` ae9fbef8→7ef133d3 | C01, C02, C03 | — | E18 |
| V13 | 2026-12-28 | só web: Tela `saude-e-exercicios/TreinosPlano` falta em ios, web | — | C01: a tela só mudou no estado registrado (próximo treino depois de registrar), que este critério não usa; C02: a tela só mudou no estado registrado (próximo treino depois de registrar), que este critério não usa; C03: a tela só mudou no estado registrado (próximo treino depois de registrar), que este critério não usa | E18 |
| V14 | 2026-12-28 | só ios: Tela `saude-e-exercicios/TreinosPlano` falta em ios | — | C01: a tela só mudou no estado registrado (próximo treino depois de registrar), que este critério não usa; C02: a tela só mudou no estado registrado (próximo treino depois de registrar), que este critério não usa; C03: a tela só mudou no estado registrado (próximo treino depois de registrar), que este critério não usa | E18 |
| V15 | 2027-01-01 | Tela `saude-e-exercicios/TreinosPlano` 7ef133d3→dc8a5ff9 | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E18 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|
| C02 Não responsável | 2026-12-13 | V2 | E3 | passou |

## 6. Desvios e observações

Nenhum.
