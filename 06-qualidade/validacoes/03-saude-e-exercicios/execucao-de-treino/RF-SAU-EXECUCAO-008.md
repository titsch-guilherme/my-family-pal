---
id: VAL-RF-SAU-EXECUCAO-008
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app]
rf: RF-SAU-EXECUCAO-008
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-12
---

# Validação — RF-SAU-EXECUCAO-008 Salvar ou descartar a sessão e atualizar o treino

Requisito: [RF-SAU-EXECUCAO-008](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-008--salvar-ou-descartar-a-sessão-e-atualizar-o-treino) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-008` | `ede183d3ef62985d` | — |
| Cenário | `Salvar` | `9a70d4e952fd73c6` | — |
| Cenário | `Atualizar o treino com as mudanças` | `a3d4f2f930960b48` | — |
| Cenário | `Atualizar as cargas alvo` | `82bfbc8f1b0076ea` | — |
| Cenário | `Descartar` | `7b1d6d1b019d44b2` | — |
| Cenário | `Sem séries` | `981969d85e25462b` | — |
| RN | `RN-SAU-EXECUCAO-001` | `91910af996fba49c` | — |
| RN | `RN-SAU-EXECUCAO-006` | `2e982da600ef8ba7` | — |
| RN | `RN-SAU-EXECUCAO-008` | `977504f883c7a810` | — |
| Contrato | `codigo/contratos/health/commands/DiscardWorkoutSession.v1.json` | `89f247d70bff0eef` | — |
| Contrato | `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` | `55a1f0952935f458` | — |
| Contrato | `codigo/contratos/health/commands/UpdateWorkout.v1.json` | `c4869c5392bb912d` | — |
| Contrato | `codigo/contratos/health/events/WorkoutSessionCompleted.v1.json` | `c84a0edbc907edb6` | — |
| Contrato | `codigo/contratos/health/events/WorkoutSessionDiscarded.v1.json` | `3bf3f731fbe97c08` | — |
| Tela | `saude-e-exercicios/ResumoTreino` | `25922a8176211719` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `MuscleMap` | `e811b723aa42df93` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `Sheet` | `d93df14393e5f570` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `StatGroup` | `cc5cce7564c42049` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `saude-e-exercicios/02-fazer-treino-guiado` | `b75e6d900e4aae70` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Salvar | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E1 | passou |
| C01 Salvar | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao008Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Salvar | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-008.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Atualizar o treino com as mudanças | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E1 | passou |
| C02 Atualizar o treino com as mudanças | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao008Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Atualizar o treino com as mudanças | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-008.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Atualizar as cargas alvo | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E1 | passou |
| C03 Atualizar as cargas alvo | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao008Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Atualizar as cargas alvo | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-008.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Descartar | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E1 | passou |
| C04 Descartar | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/capturas/sessao/SessionScreenshotTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C04 Descartar | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-008.test.tsx` | Local (Vitest) | E1 | passou |
| C05 Sem séries | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E1 | passou |
| C05 Sem séries | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao008Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C05 Sem séries | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-008.test.tsx` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |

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
