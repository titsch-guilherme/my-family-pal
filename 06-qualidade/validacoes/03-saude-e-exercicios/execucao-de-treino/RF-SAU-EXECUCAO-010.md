---
id: VAL-RF-SAU-EXECUCAO-010
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-EXECUCAO-010
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-SAU-EXECUCAO-010 Sessão guiada de um dependente

Requisito: [RF-SAU-EXECUCAO-010](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-010--sessão-guiada-de-um-dependente) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-010](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-010` | `077abd951006ac8c` | E2 |
| Cenário | `Responsável conduz` | `ef94898b8ac31caf` | E2 |
| Cenário | `Dependente com conta` | `8e08b71bed13407c` | E2 |
| Cenário | `Sessões simultâneas na família` | `6d8a7f543ab3f601` | E2 |
| RN | `RN-SAU-EXECUCAO-011` | `56e4fb9ec4476324` | E2 |
| Contrato | `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` | `4c074622ef306f61` | E15 |
| Contrato | `codigo/contratos/health/commands/StartWorkoutSession.v1.json` | `ce795f28c836ae18` | E15 |
| Tela | `saude-e-exercicios/ExecucaoTreino` | `25a2722492bbdc34` | E15 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E15 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E15 |
| Componente | `RestTimer` | `863e1849bde4e57a` | E15 |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E15 |
| Componente | `SetTimer` | `d827be00628b4d1f` | E15 |
| Componente | `Sheet` | `3bc0c698c67722db` | E15 |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E15 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |
| Fluxo | `saude-e-exercicios/02-fazer-treino-guiado` | `7c5fc2e98682dd63` | E15 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-010` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Responsável conduz | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E20 | passou |
| C01 Responsável conduz | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao010Test.kt` | Local (JVM, Gradle) | E14 | passou |
| C01 Responsável conduz | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-010.test.tsx` | Local (Vitest) | E20 | passou |
| C02 Dependente com conta | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E20 | passou |
| C02 Dependente com conta | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao010Test.kt` | Local (JVM, Gradle) | E14 | passou |
| C02 Dependente com conta | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-010.test.tsx` | Local (Vitest) | E20 | passou |
| C03 Sessões simultâneas na família | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E20 | passou |
| C03 Sessões simultâneas na família | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao010Test.kt` | Local (JVM, Gradle) | E14 | passou |
| C03 Sessões simultâneas na família | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-010.test.tsx` | Local (Vitest) | E20 | passou |
| C01 Responsável conduz | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao010Tests.swift` | Local (swift test, macOS) | E15 | passou |
| C02 Dependente com conta | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao010Tests.swift` | Local (swift test, macOS) | E15 | passou |
| C03 Sessões simultâneas na família | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao010Tests.swift` | Local (swift test, macOS) | E15 | passou |
| C01 Responsável conduz | ios | mockado (ViewInspector + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao010ScreenTests.swift` | Local (swift test, macOS) | E15 | passou |
| C02 Dependente com conta | ios | mockado (ViewInspector + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao010ScreenTests.swift` | Local (swift test, macOS) | E15 | passou |
| C03 Sessões simultâneas na família | ios | mockado (ViewInspector + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao010ScreenTests.swift` | Local (swift test, macOS) | E15 | passou |
| C01 Responsável conduz | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C01 Responsável conduz | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E21 | passou |
| C02 Dependente com conta | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C03 Sessões simultâneas na família | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C01 Responsável conduz | and | E2E (Maestro caixa preta contra dev) | `codigo/e2e-mobile/flows/03-saude-e-exercicios/61-responsavel-conduz-o-treino.yaml` | dev | E18 | passou |
| C01 Responsável conduz | ios | E2E (Maestro caixa preta contra dev) | `codigo/e2e-mobile/flows/03-saude-e-exercicios/61-responsavel-conduz-o-treino.yaml` | dev | E19 | passou |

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
| E11 | 2026-12-28 | `e00f401ca9` | Local (swift test, macOS) | passou | [PR 977](https://github.com/titsch-guilherme/my-family-pal/pull/977); app-ios: Workouts 593, com os três testes de tela novos |
| E12 | 2026-12-28 | `b1b5da2bc8` | Local (Vitest) | passou | [PR 977](https://github.com/titsch-guilherme/my-family-pal/pull/977), sobre a main; serviço: command-side 330 e query-side 185, sem falha |
| E13 | 2026-12-28 | `b1b5da2bc8` | Local (Vitest) | passou | [PR 977](https://github.com/titsch-guilherme/my-family-pal/pull/977), sobre a main; web-app: workouts 505, sem falha |
| E14 | 2026-12-28 | `b1b5da2bc8` | Local (JVM, Gradle) | passou | [PR 977](https://github.com/titsch-guilherme/my-family-pal/pull/977), sobre a main; app-android: RfSauExecucao010Test 3 e SessionScreenTest 59, sem falha |
| E15 | 2026-12-28 | `d61ca9f072` | Local (swift test, macOS e simulador) | passou | [PR 977](https://github.com/titsch-guilherme/my-family-pal/pull/977); app-ios: Workouts 612: a primeira de quatro rodadas teve uma falha de `RfSauExecucao013Tests` (DIV-2444), e as outras três passaram inteiras; no simulador, 138 testes de tela do 03 |
| E16 | 2026-12-28 | `fdeefaf190` | Dev (Maestro, simulador de iPhone) | passou | [PR 977](https://github.com/titsch-guilherme/my-family-pal/pull/977); jornadas 03/56 e 03/61 contra dev, no lote que junta os PRs 916, 977, 979 e 987 (`lote/ios-977-979`) |
| E17 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |
| E18 | 2026-12-30 | `04ea26e46f` | dev (Maestro, emulador Android; app `dev` do `610699a451`) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: jornada `03/61-responsavel-conduz-o-treino`, com o roteiro corrigido (DEC-2590); no `610699a451` ela falhou duas vezes por erro do roteiro |
| E19 | 2026-12-30 | `04ea26e46f` | dev (Maestro, simulador de iPhone; app `dev` do `610699a451`) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); jornada `03/61-responsavel-conduz-o-treino` com o roteiro corrigido (DEC-2590); passou também na rodada completa, em `610699a451` |
| E20 | 2026-12-30 | `d3ecf846f2` | Local (Vitest, nuvem) | passou | [PR 1046](https://github.com/titsch-guilherme/my-family-pal/pull/1046), DIV-2349: servico-saude command-side 332 e query-side 186; web workouts 507 |
| E21 | 2026-12-30 | `d3ecf846f2` | Local (Vitest, nuvem) | passou | [PR 1046](https://github.com/titsch-guilherme/my-family-pal/pull/1046), DIV-2349: api-agente 741, com o campo opcional novo do contrato |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-16 | Tela `saude-e-exercicios/ExecucaoTreino` d6f14731→c76bdd42 | C01, C02, C03 | — | E3 |
| V3 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 55a1f095→66b64dc0; Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` eaa0a11b→509a342b; Tela `saude-e-exercicios/ExecucaoTreino` c76bdd42→a8eae146; Componente `RestTimer` 14d6d037→863e1849; Componente `SetRow` 9b27b89f→7ca14cad; Componente `StepProgress` 84ba4408→31f51219; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` b75e6d90→7c5fc2e9 | C01, C02, C03 | — | E5 |
| V4 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `NavigationRail` 4feab192→6018bfc4; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` d93df143→3bc0c698; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03 | — | E6 |
| V5 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` a8eae146→312d0c84; Componente `NavigationRail` falta em and, ios; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03 | — | E7 |
| V6 | 2026-12-17 | só and: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03 | — | E9 |
| V7 | 2026-12-28 | só sau: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 66b64dc0→82987065; Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` 509a342b→ce795f28; Tela `saude-e-exercicios/ExecucaoTreino` 312d0c84→25a27224; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `SetTimer` novo; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03 | — | E12 |
| V8 | 2026-12-28 | só web: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios, web; Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` falta em and, ios, web; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios, web; Componente `Chip` falta em and, ios, web; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `SetTimer` falta em and, ios, web; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03 | — | E13 |
| V9 | 2026-12-28 | só and: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios; Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` falta em and, ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `SetTimer` falta em and, ios; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03 | — | E14 |
| V10 | 2026-12-28 | só ios: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em ios; Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` falta em ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `SetTimer` falta em ios; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03 | — | E15 |
| V11 | 2026-12-31 | só sau, web: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 82987065→4c074622 | C01, C02, C03 | — | E20 |
| V12 | 2026-12-31 | só agente: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em agente, and, ios | C01 | — | E21 |
| V13 | 2026-12-31 | só and: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios | — | C01: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349); C02: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349); C03: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349) | E14 |
| V14 | 2026-12-31 | só ios: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em ios | — | C01: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349); C02: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349); C03: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349) | E15 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
