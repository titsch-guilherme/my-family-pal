---
id: VAL-RF-SAU-EXECUCAO-003
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-EXECUCAO-003
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-SAU-EXECUCAO-003 Ajustar séries durante a sessão

Requisito: [RF-SAU-EXECUCAO-003](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-003--ajustar-séries-durante-a-sessão) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-003` | `960315523eac452c` | E2 | — |
| Cenário | `Acrescentar série` | `c787bc0e168a2897` | E18 | — |
| Cenário | `Remover série` | `da8c9b0f2cf1b73b` | E18 | — |
| Cenário | `O treino não muda sozinho` | `a79166b7e0b7b350` | E2 | — |
| RN | `RN-SAU-EXECUCAO-004` | `9ebfc782fce1215e` | E24 | ios |
| RN | `RN-SAU-EXECUCAO-006` | `f1df74b90f324c5a` | E28 | ios |
| Contrato | `codigo/contratos/health/commands/LogWorkoutSet.v1.json` | `5af23863735792b7` | E21 | — |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` | `7c1d716116f52b02` | E22 | — |
| Tela | `saude-e-exercicios/ExecucaoTreino` | `601fba2acc8c3994` | E28 | ios |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E19 | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E2 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E14 | — |
| Componente | `RestTimer` | `06d85409af4bef0c` | E24 | ios |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E14 | — |
| Componente | `SetTimer` | `d827be00628b4d1f` | E21 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E14 | — |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E14 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 | — |
| Fluxo | `saude-e-exercicios/02-fazer-treino-guiado` | `7c5fc2e98682dd63` | E14 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Acrescentar série | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E26 | passou |
| C01 Acrescentar série | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao003Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C01 Acrescentar série | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-003.test.tsx` | Local (Vitest) | E25 | passou |
| C02 Remover série | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E26 | passou |
| C02 Remover série | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao003Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C02 Remover série | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-003.test.tsx` | Local (Vitest) | E25 | passou |
| C03 O treino não muda sozinho | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E26 | passou |
| C03 O treino não muda sozinho | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao003Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C03 O treino não muda sozinho | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-003.test.tsx` | Local (Vitest) | E25 | passou |
| C01 Acrescentar série | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao003Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C01 Acrescentar série | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao003Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C02 Remover série | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao003Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C02 Remover série | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao003Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C03 O treino não muda sozinho | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao003Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C03 O treino não muda sozinho | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao003Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C01 Acrescentar série | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C02 Remover série | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C03 O treino não muda sozinho | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C03 O treino não muda sozinho | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E26 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-16 | `b334702e` | Local macOS: Vitest (web-app), Gradle JVM (Android) e swift test (iOS) | passou | branch `claude/project-thread-rpm9r1` (primeira rodada de feedbacks, etapa A do módulo 03, DEC-524); ainda sem PR. Suítes: web-app 154, Android 446 JVM, iOS 151; todas passaram |
| E4 | 2026-12-16 | `6cea1580` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois da aprovação da r22 e do merge da main. Suítes: serviço 207+89, web-app 150+101+61, Android 436 JVM (200 capturas Roborazzi), iOS 86+145+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E5 | 2026-12-16 | `0dc525d1` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois do merge da main com o PR 251. Suítes: serviço 207+89, web-app 159+101+61, Android 451 JVM (200 capturas Roborazzi), iOS 86+156+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E6 | 2026-12-16 | `a4df15f9` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois do merge da main com os PRs 251 e 255. Suítes: serviço 207+89, web-app 160+101+61, Android 460 JVM (200 capturas Roborazzi), iOS 86+163+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E7 | 2026-12-17 | `59386656a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E8 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E9 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E10 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E11 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E12 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E13 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E14 | 2026-12-19 | `a0e28a725` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E15 | 2026-12-19 | `761be8b3c` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E16 | 2026-12-20 | `4878eda03` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E17 | 2026-12-20 | `553ad3d64` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#384 |
| E18 | 2026-12-23 | `509c19626` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#384 |
| E19 | 2026-12-23 | `8e6e2b2d5` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#384 |
| E20 | 2026-12-23 | `51b781613` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E21 | 2026-12-26 | `e2c1df03e2` | Local (Vitest) | passou | código da `main`, que este PR de documentos não muda: servico-saude 302 e 179, web-app workouts 411 |
| E22 | 2026-12-26 | `ab510aaa96` | Local (Vitest) | passou | código da `main` com o PR 808 (campo opcional `replacesExerciseId` no contrato), rodado na revisão do PR 815: servico-saude 304 e 181, web-app workouts 418 |
| E23 | 2026-12-30 | `9242a4904c` | Local (Vitest) | passou | [PR 1037](https://github.com/titsch-guilherme/my-family-pal/pull/1037); api-agente: 741 testes, sem falha |
| E24 | 2027-01-01 | `344acd8181` | Local (JVM, Gradle, nuvem) | passou | [PR 1238](https://github.com/titsch-guilherme/my-family-pal/pull/1238); app-android: treinos, objetivos e design system 1575, sem falha; rodada r46 do 03 no Android; capturas das telas refeitas e comparadas com o protótipo |
| E25 | 2027-01-01 | `344acd8181` | Local (Vitest e Chromium, nuvem) | passou | [PR 1238](https://github.com/titsch-guilherme/my-family-pal/pull/1238); web: treinos 571, objetivos 199 e ui-web 144, sem falha; rodada r46 do 03 no web; capturas das telas refeitas em `550a979a48` e comparadas com o protótipo; jornada 03/15 passou contra dev, com o módulo de treinos desta branch |
| E26 | 2027-01-01 | `6c37a2505a` | Local (Vitest, nuvem) | passou | [PR 1238](https://github.com/titsch-guilherme/my-family-pal/pull/1238); servico-saude: command-side 334 e query-side 193; api-agente 1167, sem falha; o serviço e o assistente não mudaram nesta rodada |
| E27 | 2027-01-02 | `b370c89171` | Local (JVM, Gradle e Roborazzi, nuvem) | passou | PR da rodada r48, branch `claude/r48-saude-ja-esta-no-treino-1798860367`; app-android: treinos, objetivos e design system 1610, sem falha |
| E28 | 2027-01-02 | `b370c89171` | Local (Vitest, nuvem) | passou | PR da rodada r48, branch `claude/r48-saude-ja-esta-no-treino-1798860367`; web-app: treinos 583, objetivos 203 e ui-web 144, sem falha |
| E29 | 2027-01-02 | `c9c949c1f7` | dev (Maestro, emulador Android) | passou | [PR 1293](https://github.com/titsch-guilherme/my-family-pal/pull/1293); jornadas 03/07 e 49 contra dev e suíte Mock do 03 (2 fluxos), de primeira |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-16 | Tela `saude-e-exercicios/ExecucaoTreino` d6f14731→c76bdd42 | C01, C02, C03 | — | E4 |
| V3 | 2026-12-17 | só web: Cenário `Acrescentar série` 75de4a33→c787bc0e; Cenário `Remover série` c39138a6→da8c9b0f; RN `RN-SAU-EXECUCAO-004` c6bb6827→b89abd24; RN `RN-SAU-EXECUCAO-006` 2e982da6→7d9bb3ea; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` f1697900→5de7f3d7; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` 9cb2d868→fb45a089; Tela `saude-e-exercicios/ExecucaoTreino` c76bdd42→a8eae146; Componente `RestTimer` 14d6d037→863e1849; Componente `SetRow` 9b27b89f→7ca14cad; Componente `StepProgress` 84ba4408→31f51219; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` b75e6d90→7c5fc2e9 | C01, C02, C03 | — | E8 |
| V4 | 2026-12-17 | só web: Cenário `Acrescentar série` falta em and, ios, sau; Cenário `Remover série` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-004` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-006` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `NavigationRail` 4feab192→6018bfc4; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` d93df143→3bc0c698; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03 | — | E9 |
| V5 | 2026-12-17 | só web: Cenário `Acrescentar série` falta em and, ios, sau; Cenário `Remover série` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-004` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-006` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` a8eae146→312d0c84; Componente `NavigationRail` falta em and, ios; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03 | — | E10 |
| V6 | 2026-12-17 | só and: Cenário `Acrescentar série` falta em and, ios, sau; Cenário `Remover série` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-004` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-006` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03 | — | E12 |
| V7 | 2026-12-19 | só ios: Cenário `Acrescentar série` falta em ios, sau; Cenário `Remover série` falta em ios, sau; RN `RN-SAU-EXECUCAO-004` falta em ios, sau; RN `RN-SAU-EXECUCAO-006` falta em ios, sau; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03 | — | E14 |
| V8 | 2026-12-20 | só ios: Cenário `Acrescentar série` falta em sau; Cenário `Remover série` falta em sau; RN `RN-SAU-EXECUCAO-004` falta em sau; RN `RN-SAU-EXECUCAO-006` falta em sau; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em sau; Tela `saude-e-exercicios/ExecucaoTreino` 312d0c84→287139c1; Componente `Chip` e8dd6477→7b4bc821 | C01, C02, C03 | — | E16 |
| V9 | 2026-12-20 | só web: Cenário `Acrescentar série` falta em sau; Cenário `Remover série` falta em sau; RN `RN-SAU-EXECUCAO-004` falta em sau; RN `RN-SAU-EXECUCAO-006` falta em sau; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, web; Componente `Chip` falta em and, web | C01, C02, C03 | — | E17 |
| V10 | 2026-12-23 | só sau: Cenário `Acrescentar série` falta em sau; Cenário `Remover série` falta em sau; RN `RN-SAU-EXECUCAO-004` falta em sau; RN `RN-SAU-EXECUCAO-006` falta em sau; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and; Componente `Chip` falta em and | C01, C02, C03 | — | E18 |
| V11 | 2026-12-23 | só and: Tela `saude-e-exercicios/ExecucaoTreino` falta em and; Componente `Chip` falta em and | C01, C02, C03 | — | E19 |
| V12 | 2026-12-26 | só sau, web: RN `RN-SAU-EXECUCAO-006` 7d9bb3ea→39b6ba43; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` 5de7f3d7→5af23863; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` fb45a089→dd2b310f; Tela `saude-e-exercicios/ExecucaoTreino` 287139c1→bf699a3a; Componente `SetTimer` novo | C01, C02, C03 | — | E21 |
| V13 | 2026-12-26 | só and: RN `RN-SAU-EXECUCAO-006` falta em and, ios; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em and, ios; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and, ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `SetTimer` falta em and, ios | — | C01: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12 do RF-SAU-EXECUCAO-005, pendentes) e a tela só o ícone e a linha do exercício por tempo, o contrato ganha campos e limites opcionais, e o relógio da série é do RF-SAU-EXECUCAO-016; C02: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12 do RF-SAU-EXECUCAO-005, pendentes) e a tela só o ícone e a linha do exercício por tempo, o contrato ganha campos e limites opcionais, e o relógio da série é do RF-SAU-EXECUCAO-016; C03: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12 do RF-SAU-EXECUCAO-005, pendentes) e a tela só o ícone e a linha do exercício por tempo, o contrato ganha campos e limites opcionais, e o relógio da série é do RF-SAU-EXECUCAO-016 | E21 |
| V14 | 2026-12-26 | só ios: RN `RN-SAU-EXECUCAO-006` falta em ios; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em ios; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios; Componente `SetTimer` falta em ios | — | C01: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12 do RF-SAU-EXECUCAO-005, pendentes) e a tela só o ícone e a linha do exercício por tempo, o contrato ganha campos e limites opcionais, e o relógio da série é do RF-SAU-EXECUCAO-016; C02: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12 do RF-SAU-EXECUCAO-005, pendentes) e a tela só o ícone e a linha do exercício por tempo, o contrato ganha campos e limites opcionais, e o relógio da série é do RF-SAU-EXECUCAO-016; C03: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12 do RF-SAU-EXECUCAO-005, pendentes) e a tela só o ícone e a linha do exercício por tempo, o contrato ganha campos e limites opcionais, e o relógio da série é do RF-SAU-EXECUCAO-016 | E21 |
| V15 | 2026-12-26 | só sau, web: Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` dd2b310f→2e7190b6 | C01, C02, C03 | — | E22 |
| V16 | 2026-12-26 | só and: Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and, ios | — | C01: o cenário não mudou, nem o código deste app, e o contrato ganhou só um campo opcional, que este app ainda não envia; C02: o cenário não mudou, nem o código deste app, e o contrato ganhou só um campo opcional, que este app ainda não envia; C03: o cenário não mudou, nem o código deste app, e o contrato ganhou só um campo opcional, que este app ainda não envia | E22 |
| V17 | 2026-12-26 | só ios: Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em ios | — | C01: o cenário não mudou, nem o código deste app, e o contrato ganhou só um campo opcional, que este app ainda não envia; C02: o cenário não mudou, nem o código deste app, e o contrato ganhou só um campo opcional, que este app ainda não envia; C03: o cenário não mudou, nem o código deste app, e o contrato ganhou só um campo opcional, que este app ainda não envia | E22 |
| V18 | 2026-12-27 | RN `RN-SAU-EXECUCAO-006` 39b6ba43→7ad01570; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` 2e7190b6→7c1d7161; Tela `saude-e-exercicios/ExecucaoTreino` bf699a3a→25a27224 | — | C01: a RN só muda quando o resumo oferece Atualizar o treino, o protótipo só esconde Remover série com uma série só, como os apps já fazem, e o campo replaced do contrato é opcional; C02: a RN só muda quando o resumo oferece Atualizar o treino, o protótipo só esconde Remover série com uma série só, como os apps já fazem, e o campo replaced do contrato é opcional; C03: as opções seguem desmarcadas, então o treino continua sem mudar sozinho, e a tela e o contrato não mexem nisso | E22 |
| V19 | 2027-01-01 | só agente, sau: RN `RN-SAU-EXECUCAO-004` b89abd24→9ebfc782; RN `RN-SAU-EXECUCAO-006` 7ad01570→2b2808d0; Tela `saude-e-exercicios/ExecucaoTreino` 25a27224→78e98b9e; Componente `RestTimer` 863e1849→06d85409 | C01, C02, C03 | — | E26 |
| V20 | 2027-01-01 | só web: RN `RN-SAU-EXECUCAO-004` falta em and, ios, web; RN `RN-SAU-EXECUCAO-006` falta em and, ios, web; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios, web; Componente `RestTimer` falta em and, ios, web | C01, C02, C03 | — | E25 |
| V21 | 2027-01-01 | só and: RN `RN-SAU-EXECUCAO-004` falta em and, ios; RN `RN-SAU-EXECUCAO-006` falta em and, ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `RestTimer` falta em and, ios | C01, C02, C03 | — | E24 |
| V22 | 2027-01-02 | só and: RN `RN-SAU-EXECUCAO-004` falta em ios; RN `RN-SAU-EXECUCAO-006` 2b2808d0→f1df74b9; Tela `saude-e-exercicios/ExecucaoTreino` 78e98b9e→601fba2a; Componente `RestTimer` falta em ios | — | C01: só mudou a busca de um exercício que já está no treino, que este cenário não usa; C02: só mudou a busca de um exercício que já está no treino, que este cenário não usa; C03: só mudou a busca de um exercício que já está no treino, que este cenário não usa | E27 |
| V23 | 2027-01-02 | só web: RN `RN-SAU-EXECUCAO-004` falta em ios; RN `RN-SAU-EXECUCAO-006` falta em agente, ios, sau, web; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios, web; Componente `RestTimer` falta em ios | — | C01: só mudou a busca de um exercício que já está no treino, que este cenário não usa; C02: só mudou a busca de um exercício que já está no treino, que este cenário não usa; C03: só mudou a busca de um exercício que já está no treino, que este cenário não usa | E28 |
| V24 | 2027-01-02 | só agente, sau: RN `RN-SAU-EXECUCAO-004` falta em ios; RN `RN-SAU-EXECUCAO-006` falta em agente, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios; Componente `RestTimer` falta em ios | — | C01: só mudou a busca de um exercício que já está no treino, que este cenário não usa; C02: só mudou a busca de um exercício que já está no treino, que este cenário não usa; C03: só mudou a busca de um exercício que já está no treino, que este cenário não usa | E28 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
