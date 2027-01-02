---
id: VAL-RF-SAU-EXECUCAO-006
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-EXECUCAO-006
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-SAU-EXECUCAO-006 Anotações da sessão

Requisito: [RF-SAU-EXECUCAO-006](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-006--anotações-da-sessão) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-006` | `22aff9f6f1cff8d0` | E2 |
| Cenário | `Nota do exercício` | `26a02dc452945b4f` | E2 |
| Cenário | `Nota geral` | `e484428b8bc536d5` | E25 |
| RN | `RN-SAU-EXECUCAO-009` | `049d16b01cb67e94` | E25 |
| Contrato | `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` | `4c074622ef306f61` | E16 |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` | `7c1d716116f52b02` | E13 |
| Tela | `saude-e-exercicios/ExecucaoTreino` | `78e98b9e2a9e9fad` | E25 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E13 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E11 |
| Componente | `RestTimer` | `06d85409af4bef0c` | E25 |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E11 |
| Componente | `SetTimer` | `d827be00628b4d1f` | E13 |
| Componente | `Sheet` | `3bc0c698c67722db` | E11 |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E11 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |
| Fluxo | `saude-e-exercicios/02-fazer-treino-guiado` | `7c5fc2e98682dd63` | E11 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Nota do exercício | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E22 | passou |
| C01 Nota do exercício | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao006Test.kt` | Local (JVM, Gradle) | E20 | passou |
| C01 Nota do exercício | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-006.test.tsx` | Local (Vitest) | E21 | passou |
| C02 Nota geral | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E22 | passou |
| C02 Nota geral | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao006Test.kt` | Local (JVM, Gradle) | E20 | passou |
| C02 Nota geral | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-006.test.tsx` | Local (Vitest) | E21 | passou |
| C01 Nota do exercício | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao006Tests.swift` | Local (swift test, macOS) | E25 | passou |
| C01 Nota do exercício | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/SessionScreenSheetsTests.swift` | Local (swift test, macOS) | E25 | passou |
| C02 Nota geral | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao006Tests.swift` | Local (swift test, macOS) | E25 | passou |
| C02 Nota geral | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/SessionScreenSheetsTests.swift` | Local (swift test, macOS) | E25 | passou |
| C02 Nota geral | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao017ScreenTests.swift` | Local (swift test, macOS) | E25 | passou |
| C01 Nota do exercício | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C01 Nota do exercício | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E22 | passou |
| C02 Nota geral | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SummaryScreenTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C02 Nota geral | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao017Test.kt` | Local (JVM, Gradle) | E20 | passou |
| C02 Nota geral | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-017.test.tsx` | Local (Vitest) | E21 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-16 | `6cea1580` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois da aprovação da r22 e do merge da main. Suítes: serviço 207+89, web-app 150+101+61, Android 436 JVM (200 capturas Roborazzi), iOS 86+145+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E4 | 2026-12-17 | `59386656a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E5 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E6 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E7 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E8 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E9 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E10 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E11 | 2026-12-27 | `130cc6617` | Local (swift test, macOS) | passou | app-ios: Workouts 487 (Core 158 e Goals 191 em `8d6dc2324`, sem mudança depois), no PR titsch-guilherme/my-family-pal#933; os testes de tela do iPhone das DIV-2305 e DIV-2306 |
| E12 | 2026-12-27 | `426cd8f25` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#933; workouts do web 499, command-side da saúde 324 |
| E13 | 2026-12-27 | `4d9dcd81d` | CI ci-app-android (JVM, na `main`) | passou | [run 52109504796](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52109504796); o PR 933 não muda o Android |
| E14 | 2026-12-28 | `cc986b4cc5` | CI ci-app-android (JVM, na `main`) | passou | [run 52204035401](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52204035401); o PR 933 não muda o Android. Local, em `86df9ba54b` (PR 960, com a main e o 933): 03 unit-jvm 1195/0 e 136 capturas de ExecucaoTreino e TreinosPlano contra os protótipos atuais, mínimo de 95,1% |
| E15 | 2026-12-28 | `56fcabdd43` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#957; web e serviço depois da r41 (DIV-2117, DIV-2187): workouts 505, goals 176, ui-web 135, command-side 329, query-side 184 |
| E16 | 2026-12-28 | `ffd3225ee2` | Local (swift test, macOS e simulador) | passou | PR titsch-guilherme/my-family-pal#933, com a r41 do PR 955: Core 176, Workouts 608 e Goals 201; no simulador, 138 testes de tela do 03 e 35 do Core. Nenhuma falha |
| E17 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |
| E18 | 2026-12-30 | `d3ecf846f2` | Local (Vitest, nuvem) | passou | [PR 1046](https://github.com/titsch-guilherme/my-family-pal/pull/1046), DIV-2349: servico-saude command-side 332 e query-side 186; web workouts 507 |
| E19 | 2026-12-30 | `d3ecf846f2` | Local (Vitest, nuvem) | passou | [PR 1046](https://github.com/titsch-guilherme/my-family-pal/pull/1046), DIV-2349: api-agente 741, com o campo opcional novo do contrato |
| E20 | 2027-01-01 | `344acd8181` | Local (JVM, Gradle, nuvem) | passou | [PR 1238](https://github.com/titsch-guilherme/my-family-pal/pull/1238); app-android: treinos, objetivos e design system 1575, sem falha; rodada r46 do 03 no Android; capturas das telas refeitas e comparadas com o protótipo |
| E21 | 2027-01-01 | `344acd8181` | Local (Vitest e Chromium, nuvem) | passou | [PR 1238](https://github.com/titsch-guilherme/my-family-pal/pull/1238); web: treinos 571, objetivos 199 e ui-web 144, sem falha; rodada r46 do 03 no web; capturas das telas refeitas em `550a979a48` e comparadas com o protótipo; jornada 03/15 passou contra dev, com o módulo de treinos desta branch |
| E22 | 2027-01-01 | `6c37a2505a` | Local (Vitest, nuvem) | passou | [PR 1238](https://github.com/titsch-guilherme/my-family-pal/pull/1238); servico-saude: command-side 334 e query-side 193; api-agente 1167, sem falha; o serviço e o assistente não mudaram nesta rodada |
| E23 | 2027-01-01 | `3de920c8f3` | Dev (Maestro, emulador Android) | passou | [PR 1238](https://github.com/titsch-guilherme/my-family-pal/pull/1238); jornadas 03/54 e 72 contra dev, na primeira tentativa |
| E24 | 2027-01-01 | `1853cf598a` | Dev (Playwright, nuvem) | passou | [PR 1238](https://github.com/titsch-guilherme/my-family-pal/pull/1238); as 14 jornadas web do 03 contra o serviço de dev, com o módulo de treinos desta branch servido no navegador |
| E25 | 2027-01-01 | `c45d917e32` | Local (swift test no macOS; simuladores de iPhone) | passou | [PR 1244](https://github.com/titsch-guilherme/my-family-pal/pull/1244); app-ios: core 217, treinos 651 e objetivos 216, core no simulador 89, sem falha; 147 capturas do 03, repetidas em `31a26fa82c`, e as da rodada r46 comparadas com o protótipo; fluxos Mock 3 de 3 na segunda tentativa (na primeira, um parou na abertura do app, com a tela de entrada já visível) |
| E26 | 2027-01-01 | `ff7705ac3d` | Dev (Maestro, simulador de iPhone do Air) | passou | [PR 1244](https://github.com/titsch-guilherme/my-family-pal/pull/1244); jornada 03/54 contra dev; a 01/01 passou em `c45d917e32` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02 | — | E2 |
| V2 | 2026-12-16 | Tela `saude-e-exercicios/ExecucaoTreino` d6f14731→c76bdd42 | C01, C02 | — | E3 |
| V3 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 55a1f095→66b64dc0; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` 9cb2d868→fb45a089; Tela `saude-e-exercicios/ExecucaoTreino` c76bdd42→a8eae146; Componente `RestTimer` 14d6d037→863e1849; Componente `SetRow` 9b27b89f→7ca14cad; Componente `StepProgress` 84ba4408→31f51219; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` b75e6d90→7c5fc2e9 | C01, C02 | — | E5 |
| V4 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `NavigationRail` 4feab192→6018bfc4; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` d93df143→3bc0c698; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02 | — | E6 |
| V5 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` a8eae146→312d0c84; Componente `NavigationRail` falta em and, ios; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02 | — | E7 |
| V6 | 2026-12-17 | só and: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02 | — | E9 |
| V7 | 2026-12-27 | só ios: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 66b64dc0→3ad63a83; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` fb45a089→7c1d7161; Tela `saude-e-exercicios/ExecucaoTreino` 312d0c84→bf699a3a; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `SetTimer` novo; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02 | — | E11 |
| V8 | 2026-12-27 | só sau, web: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, sau, web; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and, sau, web; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, web; Componente `Chip` falta em and, web; Componente `SetTimer` falta em and, web | C01, C02 | — | E12 |
| V9 | 2026-12-27 | só and: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and; Tela `saude-e-exercicios/ExecucaoTreino` falta em and; Componente `Chip` falta em and; Componente `SetTimer` falta em and | C01, C02 | — | E13 |
| V10 | 2026-12-27 | só and: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 3ad63a83→82987065; Tela `saude-e-exercicios/ExecucaoTreino` bf699a3a→25a27224 | C01, C02 | — | E14 |
| V11 | 2026-12-27 | só sau, web: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em ios, sau, web; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios, web | C01, C02 | — | E15 |
| V12 | 2026-12-27 | só ios: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios | C01, C02 | — | E16 |
| V13 | 2026-12-31 | só sau, web: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 82987065→4c074622 | C01, C02 | — | E18 |
| V14 | 2026-12-31 | só agente: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em agente, and, ios | C01 | — | E19 |
| V15 | 2026-12-31 | só and: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios | — | C01: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349); C02: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349) | E14 |
| V16 | 2026-12-31 | só ios: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em ios | — | C01: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349); C02: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349) | E16 |
| V17 | 2027-01-01 | só agente, sau: Cenário `Nota geral` 5ad4fadc→e484428b; RN `RN-SAU-EXECUCAO-009` 8e81664a→049d16b0; Tela `saude-e-exercicios/ExecucaoTreino` 25a27224→78e98b9e; Componente `RestTimer` 863e1849→06d85409 | C01, C02 | — | E22 |
| V18 | 2027-01-01 | só web: Cenário `Nota geral` falta em and, ios, web; RN `RN-SAU-EXECUCAO-009` falta em and, ios, web; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios, web; Componente `RestTimer` falta em and, ios, web | C01, C02 | — | E21 |
| V19 | 2027-01-01 | só and: Cenário `Nota geral` falta em and, ios; RN `RN-SAU-EXECUCAO-009` falta em and, ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `RestTimer` falta em and, ios | C01, C02 | — | E20 |
| V20 | 2027-01-01 | só ios: Cenário `Nota geral` falta em ios; RN `RN-SAU-EXECUCAO-009` falta em ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios; Componente `RestTimer` falta em ios | C01, C02 | — | E25 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
