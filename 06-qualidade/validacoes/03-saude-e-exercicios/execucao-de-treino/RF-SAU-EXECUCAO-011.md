---
id: VAL-RF-SAU-EXECUCAO-011
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: []
rf: RF-SAU-EXECUCAO-011
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-SAU-EXECUCAO-011 Pausar e retomar o treino

Requisito: [RF-SAU-EXECUCAO-011](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-011--pausar-e-retomar-o-treino) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-011](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-011` | `2bb5d0190029fe9b` | E11 |
| Cenário | `Pausar o treino` | `c690cbce4f384e7f` | E11 |
| Cenário | `Retomar` | `b4bb7df8f6396c15` | E11 |
| Cenário | `Pausa fora do app` | `3ecf0050eed05418` | E11 |
| RN | `RN-SAU-EXECUCAO-014` | `85164c36ce624b8d` | E11 |
| Contrato | `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` | `4c074622ef306f61` | E14 |
| Contrato | `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` | `5b6e9f6198de7523` | E14 |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` | `7c1d716116f52b02` | E11 |
| Tela | `saude-e-exercicios/ExecucaoTreino` | `25a2722492bbdc34` | E11 |
| Componente | `Banner` | `ccded58ba9b878c6` | E11 |
| Componente | `Button` | `14619664fcc3d575` | E11 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E11 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E11 |
| Componente | `IconButton` | `9f61e15a74322502` | E11 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E11 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E11 |
| Componente | `RestTimer` | `863e1849bde4e57a` | E11 |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E11 |
| Componente | `SetTimer` | `d827be00628b4d1f` | E11 |
| Componente | `Sheet` | `3bc0c698c67722db` | E11 |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E11 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E11 |
| Fluxo | `saude-e-exercicios/02-fazer-treino-guiado` | `7c5fc2e98682dd63` | E11 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-011` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Pausar o treino | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E15 | passou |
| C02 Retomar | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E15 | passou |
| C03 Pausa fora do app | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C01 Pausar o treino | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-011.test.tsx` | Local (Vitest) | E15 | passou |
| C02 Retomar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-011.test.tsx` | Local (Vitest) | E15 | passou |
| C01 Pausar o treino | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/session-rules.test.ts` | Local (Vitest) | E15 | passou |
| C01 Pausar o treino | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao011Tests.swift` | Local (swift test, macOS) | E14 | passou |
| C01 Pausar o treino | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao011Tests.swift` | Local (swift test, macOS) | E14 | passou |
| C02 Retomar | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/session-rules.test.ts` | Local (Vitest) | E15 | passou |
| C02 Retomar | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao011Tests.swift` | Local (swift test, macOS) | E14 | passou |
| C02 Retomar | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao011Tests.swift` | Local (swift test, macOS) | E14 | passou |
| C03 Pausa fora do app | web | — | N/A — só nos apps: Live Activity e notificação fixa | — | — | — |
| C03 Pausa fora do app | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao011Tests.swift` | Local (swift test, macOS) | E14 | passou |
| C01 Pausar o treino | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionRulesUnitTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C01 Pausar o treino | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C02 Retomar | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionRulesUnitTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C02 Retomar | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C03 Pausa fora do app | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RestAlertsTest.kt` | Local (JVM, Gradle) | E13 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-16 | `6f386b7c7` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#263 |
| E2 | 2026-12-17 | `59386656a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E3 | 2026-12-17 | `732cae2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#263 |
| E4 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E5 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E6 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E7 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E8 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E9 | 2026-12-19 | `f1997beb8` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E10 | 2026-12-23 | `51b781613` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E11 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: servico-saude: command-side 330 e query-side 185, sem falha |
| E12 | 2026-12-30 | `610699a451` | Local (Vitest e capturas no Chromium) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: web-app: workouts 506, goals 180, ui-web 138, sem falha; capturas refeitas em `2cde7b2646`, em 97% ou mais; o código dessas telas não mudou até `610699a451` |
| E13 | 2026-12-30 | `610699a451` | Local (JVM, Gradle e capturas Roborazzi) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-android: 1.219 testes, sem falha; capturas refeitas no PR 1008 |
| E14 | 2026-12-30 | `610699a451` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-ios: Core 197, Workouts 623, Goals 204 e capturas do 03 138 testes, sem falha; capturas refeitas neste PR |
| E15 | 2026-12-30 | `d3ecf846f2` | Local (Vitest, nuvem) | passou | [PR 1046](https://github.com/titsch-guilherme/my-family-pal/pull/1046), DIV-2349: servico-saude command-side 332 e query-side 186; web workouts 507 |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-30 | validação inicial | C01, C02, C03 | — | E11 |
| V2 | 2026-12-31 | só sau, web: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 82987065→4c074622; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` 6d984d27→5b6e9f61 | C01, C02, C03 | — | E15 |
| V3 | 2026-12-31 | só and: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and, ios | — | C01: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349), na leitura, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C02: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349), na leitura, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C03: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349), na leitura, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349) | E13 |
| V4 | 2026-12-31 | só ios: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em ios; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em ios | — | C01: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349), na leitura, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C02: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349), na leitura, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C03: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349), na leitura, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349) | E14 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
