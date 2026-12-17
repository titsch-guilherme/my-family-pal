---
id: VAL-RF-SAU-EXECUCAO-009
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app]
rf: RF-SAU-EXECUCAO-009
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-16
---

# Validação — RF-SAU-EXECUCAO-009 Retomar sessão interrompida

Requisito: [RF-SAU-EXECUCAO-009](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-009--retomar-sessão-interrompida) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-009](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-009` | `c6660d760f6fb5c2` | E2 |
| Cenário | `App fechado` | `fba0e7818bebb815` | E2 |
| Cenário | `Sem rede` | `288c3a3422316df4` | E2 |
| Cenário | `Sessão esquecida` | `b234b8c5984ec928` | E2 |
| RN | `RN-SAU-EXECUCAO-010` | `e8a78aa0d13523b6` | E2 |
| Contrato | `codigo/contratos/health/commands/DiscardWorkoutSession.v1.json` | `89f247d70bff0eef` | E2 |
| Contrato | `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` | `55a1f0952935f458` | E2 |
| Contrato | `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` | `969fd7a4115ca225` | E3 |
| Contrato | `codigo/contratos/health/queries/GetExerciseHistory.v1.json` | `892e6632005c6063` | E2 |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` | `9cb2d86809a6ae76` | E2 |
| Tela | `saude-e-exercicios/ExecucaoTreino` | `c76bdd42c5fcd13e` | E6 |
| Tela | `saude-e-exercicios/ResumoTreino` | `2d363f831d9117a5` | E2 |
| Componente | `ActionDock` | `8b6041c420c15255` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `b02205848c0fef54` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Chip` | `e8dd6477845bc4e8` | E2 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `MuscleMap` | `e811b723aa42df93` | E2 |
| Componente | `NavigationRail` | `4feab1921408b8f9` | E2 |
| Componente | `RestTimer` | `14d6d0372f28a999` | E2 |
| Componente | `SetRow` | `9b27b89f868bc0ca` | E2 |
| Componente | `Sheet` | `d93df14393e5f570` | E2 |
| Componente | `Snackbar` | `40edabe787a2d1cc` | E2 |
| Componente | `StatGroup` | `cc5cce7564c42049` | E2 |
| Componente | `StepProgress` | `84ba4408cd950179` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |
| Fluxo | `saude-e-exercicios/02-fazer-treino-guiado` | `b75e6d900e4aae70` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-009` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 App fechado | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E8 | passou |
| C01 App fechado | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao009Test.kt` | Local (JVM, Gradle) | E8 | passou |
| C01 App fechado | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-009.test.tsx` | Local (Vitest) | E9 | passou |
| C02 Sem rede | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E8 | passou |
| C02 Sem rede | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao009Test.kt` | Local (JVM, Gradle) | E8 | passou |
| C02 Sem rede | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-009.test.tsx` | Local (Vitest) | E9 | passou |
| C03 Sessão esquecida | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E8 | passou |
| C03 Sessão esquecida | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao009Test.kt` | Local (JVM, Gradle) | E8 | passou |
| C03 Sessão esquecida | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-009.test.tsx` | Local (Vitest) | E9 | passou |
| C01 App fechado | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao009Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C02 Sem rede | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao009Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C03 Sessão esquecida | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao009Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C02 Sem rede | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-contrato.test.ts` | Local (Vitest) | E8 | passou |
| C02 Sem rede | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/HttpHealthStoreTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C02 Sem rede | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/FinishBodyContractTests.swift` | Local (swift test, macOS) | E8 | passou |
| C01 App fechado | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/http-session-gateway-sau.test.ts` | Local (Vitest) | E9 | passou |
| C02 Sem rede | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/http-session-gateway-sau.test.ts` | Local (Vitest) | E9 | passou |
| C01 App fechado | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-treinos-execucao.test.ts` | Local (Vitest) | E8 | passou |
| C01 App fechado | and | unitário (view model + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionWithoutNetworkTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C01 App fechado | ios | unitário (modelo + serviço em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/SessionWithoutNetworkTests.swift` | Local (swift test, macOS) | E8 | passou |
| C02 Sem rede | ios | unitário (modelo + serviço em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/SessionWithoutNetworkTests.swift` | Local (swift test, macOS) | E8 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-14 | `ff405aa4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | [PR 193](https://github.com/titsch-guilherme/my-family-pal/pull/193), branch `claude/project-thread-84nsux` (correções do code review cr01, grupo 1: SAU-001..017 sem o 012 e CMP-001). Suítes: serviço command-side 207 e query-side 86 (Vitest), web-app módulo workouts 143 (Vitest), Android feature:workouts, feature:family, core:storage e app (dev e mock) JVM Gradle, iOS Features/Workouts 135 e Core swift test; todas passaram. O corpo de exemplo compartilhado (`codigo/contratos/health/fixtures`) passa pelo comando real no serviço. |
| E4 | 2026-12-16 | `b334702e` | Local macOS: Vitest (web-app), Gradle JVM (Android) e swift test (iOS) | passou | branch `claude/project-thread-rpm9r1` (primeira rodada de feedbacks, etapa A do módulo 03, DEC-524); ainda sem PR. Suítes: web-app 154, Android 446 JVM, iOS 151; todas passaram |
| E5 | 2026-12-16 | `adc4e709` | Local macOS: Vitest (web-app), Gradle JVM (Android) e swift test (iOS) | passou | [PR 255](https://github.com/titsch-guilherme/my-family-pal/pull/255) (seis defeitos da sessão de treino, DEC-562). Suítes: web-app módulo workouts 156, Android JVM 452 (264 em `feature:workouts`) e iOS Features/Workouts 156; todas passaram. Sem execução em emulador, simulador ou aparelho |
| E6 | 2026-12-16 | `6cea1580` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois da aprovação da r22 e do merge da main. Suítes: serviço 207+89, web-app 150+101+61, Android 436 JVM (200 capturas Roborazzi), iOS 86+145+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E7 | 2026-12-16 | `0dc525d1` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois do merge da main com o PR 251. Suítes: serviço 207+89, web-app 159+101+61, Android 451 JVM (200 capturas Roborazzi), iOS 86+156+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E8 | 2026-12-16 | `a4df15f9` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois do merge da main com os PRs 251 e 255. Suítes: serviço 207+89, web-app 160+101+61, Android 460 JVM (200 capturas Roborazzi), iOS 86+163+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E9 | 2026-12-17 | `59386656a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-14 | Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` 94003f96→969fd7a4 | C01, C02, C03 | — | E3 |
| V3 | 2026-12-16 | Tela `saude-e-exercicios/ExecucaoTreino` d6f14731→c76bdd42 | C01, C02, C03 | — | E6 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
