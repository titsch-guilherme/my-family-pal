---
id: VAL-RF-SAU-EXECUCAO-011
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: []
rf: RF-SAU-EXECUCAO-011
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-16
---

# Validação — RF-SAU-EXECUCAO-011 Pausar e retomar o treino

Requisito: [RF-SAU-EXECUCAO-011](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-011--pausar-e-retomar-o-treino) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-011](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-011` | `2bb5d0190029fe9b` | — |
| Cenário | `Pausar o treino` | `c690cbce4f384e7f` | — |
| Cenário | `Retomar` | `b4bb7df8f6396c15` | — |
| Cenário | `Pausa fora do app` | `3ecf0050eed05418` | — |
| RN | `RN-SAU-EXECUCAO-014` | `85164c36ce624b8d` | — |
| Contrato | `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` | `eabaee72801c7065` | — |
| Contrato | `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` | `243b50fa28f9754e` | — |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` | `1dff4c5fe57e5cef` | — |
| Tela | `saude-e-exercicios/ExecucaoTreino` | `a8eae146f18e86ca` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `RestTimer` | `863e1849bde4e57a` | — |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | — |
| Componente | `Sheet` | `d93df14393e5f570` | — |
| Componente | `StepProgress` | `31f512198ce7e7a4` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `saude-e-exercicios/02-fazer-treino-guiado` | `7c5fc2e98682dd63` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-011` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Pausar o treino | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E3 | passou |
| C02 Retomar | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E3 | passou |
| C03 Pausa fora do app | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C01 Pausar o treino | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-011.test.tsx` | Local (Vitest) | E6 | passou |
| C02 Retomar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-011.test.tsx` | Local (Vitest) | E6 | passou |
| C01 Pausar o treino | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/session-rules.test.ts` | Local (Vitest) | E6 | passou |
| C01 Pausar o treino | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao011Tests.swift` | Local (swift test, macOS) | E10 | passou |
| C01 Pausar o treino | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao011Tests.swift` | Local (swift test, macOS) | E10 | passou |
| C02 Retomar | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/session-rules.test.ts` | Local (Vitest) | E6 | passou |
| C02 Retomar | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao011Tests.swift` | Local (swift test, macOS) | E10 | passou |
| C02 Retomar | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao011Tests.swift` | Local (swift test, macOS) | E10 | passou |
| C03 Pausa fora do app | web | — | N/A — só nos apps: Live Activity e notificação fixa | — | — | — |
| C03 Pausa fora do app | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao011Tests.swift` | Local (swift test, macOS) | E10 | passou |
| C01 Pausar o treino | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionRulesUnitTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C01 Pausar o treino | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C02 Retomar | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionRulesUnitTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C02 Retomar | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C03 Pausa fora do app | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RestAlertsTest.kt` | Local (JVM, Gradle) | E8 | passou |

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

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
