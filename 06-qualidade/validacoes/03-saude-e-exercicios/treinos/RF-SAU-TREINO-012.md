---
id: VAL-RF-SAU-TREINO-012
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-TREINO-012
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-SAU-TREINO-012 Reordenar exercícios do treino

Requisito: [RF-SAU-TREINO-012](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-012--reordenar-exercícios-do-treino) · capacidade `treinos` · matriz: [RF-SAU-TREINO-012](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-TREINO-012` | `dd6fcf8e68bc7477` | E2 |
| Cenário | `Arrastar` | `fc1bc53885362c76` | E2 |
| Cenário | `Reordenar sem arrastar (acessibilidade)` | `0cf60fa22750fd77` | E2 |
| Cenário | `Superset se move junto` | `e2332c8ecfb9065f` | E2 |
| RN | `RN-SAU-TREINO-012` | `2b0e133143ce5d85` | E2 |
| RN | `RN-SAU-TREINO-013` | `ba043842cff6ea22` | E2 |
| Contrato | `codigo/contratos/health/commands/UpdateWorkout.v1.json` | `836b0155e6692602` | E17 |
| Tela | `saude-e-exercicios/TreinosPlano` | `dc8a5ff9b3757f6d` | E20 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E11 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E17 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E11 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E11 |
| Componente | `Sheet` | `3bc0c698c67722db` | E11 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E17 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |
| Fluxo | `saude-e-exercicios/01-montar-plano` | `4255142c4160cce7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-TREINO-012` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Arrastar | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | CI (Vitest) | E19 | passou |
| C01 Arrastar | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino012Test.kt` | CI (JVM, Gradle) | E18 | passou |
| C01 Arrastar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-012.test.tsx` | CI (Vitest) | E19 | passou |
| C02 Reordenar sem arrastar (acessibilidade) | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | CI (Vitest) | E19 | passou |
| C02 Reordenar sem arrastar (acessibilidade) | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino012Test.kt` | CI (JVM, Gradle) | E18 | passou |
| C02 Reordenar sem arrastar (acessibilidade) | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-012.test.tsx` | CI (Vitest) | E19 | passou |
| C03 Superset se move junto | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | CI (Vitest) | E19 | passou |
| C03 Superset se move junto | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino012Test.kt` | CI (JVM, Gradle) | E18 | passou |
| C03 Superset se move junto | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-012.test.tsx` | CI (Vitest) | E19 | passou |
| C01 Arrastar | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino012Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C02 Reordenar sem arrastar (acessibilidade) | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino012Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C03 Superset se move junto | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino012Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C01 Arrastar | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | CI (JVM, Gradle) | E18 | passou |
| C02 Reordenar sem arrastar (acessibilidade) | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | CI (JVM, Gradle) | E18 | passou |
| C03 Superset se move junto | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | CI (JVM, Gradle) | E18 | passou |
| C01 Arrastar | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/capturas/plano/PlanScreenshotTest.kt` | CI (JVM, Gradle) | E18 | passou |
| C01 Arrastar | ios | mockado (modelo da tela, serviço em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino012Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C02 Reordenar sem arrastar (acessibilidade) | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino012ScreenTests.swift` | Local (swift test, macOS) | E20 | passou |
| C03 Superset se move junto | ios | mockado (modelo da tela, serviço em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino012Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C01 Arrastar | ios | screenshot (swift-snapshot-testing, simulador) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (xcodebuild, simulador iPhone) | E20 | passou |
| C01 Arrastar | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E21 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-16 | `6cea1580` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois da aprovação da r22 e do merge da main. Suítes: serviço 207+89, web-app 150+101+61, Android 436 JVM (200 capturas Roborazzi), iOS 86+145+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E4 | 2026-12-17 | `18801ad9a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E5 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E6 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E7 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E8 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E9 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E10 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E11 | 2026-12-19 | `8b0263e82` | Local macOS: swift test (iOS: core 112, workouts 180, goals 99) e snapshots no simulador (87); Vitest (web-app: workouts 248, goals 105, ui-web 90) | passou | branch `claude/project-thread-qu6xmg` (DIV-217, DIV-219 e TRE-01 no iPhone); PR a abrir |
| E12 | 2026-12-20 | `5c9e1ce5b` | Local macOS: swift test (iOS: core 114, workouts 182, goals 99), snapshots no simulador (88), Maestro (3) e E2E contra dev (7) no iPhone; Vitest (web-app: workouts 259, ui-web 91) e teclado (16) | passou | [PR 383](https://github.com/titsch-guilherme/my-family-pal/pull/383), depois de trazer a main com a r31 (PRs 381 e 386) |
| E13 | 2026-12-20 | `a2956f590` | Local macOS: swift test (iOS: core 114, workouts 182, goals 104) e snapshots no simulador (88); Vitest (web-app: workouts 275, goals 115) e teclado (16) | passou | [PR 383](https://github.com/titsch-guilherme/my-family-pal/pull/383), depois de trazer a main com o PR 375 (unidades) |
| E14 | 2026-12-26 | `0996a7f8b` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 843](https://github.com/titsch-guilherme/my-family-pal/pull/843); app-ios: Core 131, Workouts 277, Goals 105, capturas do 03 93, Core no simulador 32 |
| E15 | 2026-12-26 | `0996a7f8b` | CI ci-web-app (Vitest) | passou | [run 51915899249](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51915899249), no PR 843, que não muda o web |
| E16 | 2026-12-26 | `b449c53c7` | CI ci-servicos (Vitest) | passou | [run 51914023155](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51914023155), em outra branch; inclui os dois lados do servico-saude, que o PR 843 não muda |
| E17 | 2026-12-26 | `360975661` | CI ci-app-android (JVM, na `main`) | passou | [run 51908778924](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51908778924); todos os módulos; o PR 843 não muda o Android |
| E18 | 2026-12-28 | `9bd1bbddad` | CI ci-app-android (JVM, na `main`) | passou | [run 52226541154](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52226541154); o PR 979 não muda o Android |
| E19 | 2026-12-28 | `7699d9406` | Local Linux (nuvem): Vitest (web-app e servico-saude) | passou | revisão do PR titsch-guilherme/my-family-pal#979, que não muda o web nem o serviço: workouts 505, command-side 330, query-side 185 |
| E20 | 2026-12-28 | `fdeefaf190` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | PR titsch-guilherme/my-family-pal#979, no lote com os PRs 916, 977 e 987 (DEC-2382): Core 178, Workouts 618 e Goals 203; no simulador, 138 testes de tela e os 3 fluxos simulados. Nenhuma falha |
| E21 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-16 | Tela `saude-e-exercicios/TreinosPlano` 82701b1a→08eaf45a | C01, C02, C03 | — | E3 |
| V3 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` c4869c53→a7987878; Componente `SetRow` 9b27b89f→7ca14cad | C01, C02, C03 | — | E5 |
| V4 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios, sau; Componente `ActionDock` 8b6041c4→d67f7589; Componente `NavigationRail` 4feab192→6018bfc4; Componente `SetRow` falta em and, ios; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03 | — | E6 |
| V5 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/TreinosPlano` 08eaf45a→b6970de6; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02, C03 | — | E7 |
| V6 | 2026-12-17 | só and: Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02, C03 | — | E9 |
| V7 | 2026-12-19 | só ios: Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em ios, sau; Tela `saude-e-exercicios/TreinosPlano` falta em ios; Componente `ActionDock` falta em ios; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios | C01, C02, C03 | — | E11 |
| V8 | 2026-12-20 | só ios, web: Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em sau; Tela `saude-e-exercicios/TreinosPlano` b6970de6→b08667f0; Componente `Chip` e8dd6477→7b4bc821 | C01, C02, C03 | — | E12 |
| V9 | 2026-12-20 | só ios, web: Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em sau; Tela `saude-e-exercicios/TreinosPlano` b08667f0→6f5c63e8; Componente `Chip` falta em and | C01, C02, C03 | — | E13 |
| V10 | 2026-12-26 | só ios: Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` a7987878→836b0155; Tela `saude-e-exercicios/TreinosPlano` 6f5c63e8→ae9fbef8; Componente `Chip` falta em and; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03 | — | E14 |
| V11 | 2026-12-26 | só web: Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, sau, web; Tela `saude-e-exercicios/TreinosPlano` falta em and, web; Componente `Chip` falta em and; Componente `Snackbar` falta em and, web | C01, C02, C03 | — | E15 |
| V12 | 2026-12-26 | só sau: Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, sau; Tela `saude-e-exercicios/TreinosPlano` falta em and; Componente `Chip` falta em and; Componente `Snackbar` falta em and | C01, C02, C03 | — | E16 |
| V13 | 2026-12-26 | só and: Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and; Tela `saude-e-exercicios/TreinosPlano` falta em and; Componente `Chip` falta em and; Componente `Snackbar` falta em and | C01, C02, C03 | — | E17 |
| V14 | 2026-12-28 | só and: Tela `saude-e-exercicios/TreinosPlano` ae9fbef8→7ef133d3 | C01, C02, C03 | — | E18 |
| V15 | 2026-12-28 | só sau, web: Tela `saude-e-exercicios/TreinosPlano` falta em ios, web | C01, C02, C03 | — | E19 |
| V16 | 2026-12-28 | só ios: Tela `saude-e-exercicios/TreinosPlano` falta em ios | C01, C02, C03 | — | E20 |
| V17 | 2027-01-01 | Tela `saude-e-exercicios/TreinosPlano` 7ef133d3→dc8a5ff9 | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E20 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
