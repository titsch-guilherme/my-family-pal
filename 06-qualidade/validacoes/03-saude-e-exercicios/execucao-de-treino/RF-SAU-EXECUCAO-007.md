---
id: VAL-RF-SAU-EXECUCAO-007
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app]
rf: RF-SAU-EXECUCAO-007
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-12
---

# Validação — RF-SAU-EXECUCAO-007 Resumo do treino concluído

Requisito: [RF-SAU-EXECUCAO-007](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-007--resumo-do-treino-concluído) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-007](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-007` | `85c4fae4b1c66f0e` | — |
| Cenário | `Resumo` | `fb21282b8d25b5cb` | — |
| Cenário | `Recordes em destaque` | `f3cdc0b02f1cf2f9` | — |
| Cenário | `Séries não feitas` | `7afc2a6bd0c77de3` | — |
| Cenário | `Volume com halteres` | `4675e39aa8505b2a` | — |
| RN | `RN-SAU-EXECUCAO-007` | `0e2a457d6dae9b1e` | — |
| RN | `RN-SAU-EXECUCAO-008` | `977504f883c7a810` | — |
| Contrato | `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` | `55a1f0952935f458` | — |
| Contrato | `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` | `99c07256e577734d` | — |
| Contrato | `codigo/contratos/health/queries/ListPersonalRecords.v1.json` | `8e39c5b81c4f221a` | — |
| Contrato | `codigo/contratos/health/events/WorkoutSessionCompleted.v1.json` | `c84a0edbc907edb6` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-007` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Resumo | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E1 | passou |
| C01 Resumo | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/capturas/sessao/SessionScreenshotTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Resumo | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-007.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Recordes em destaque | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E1 | passou |
| C02 Recordes em destaque | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao007Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Recordes em destaque | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-007.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Séries não feitas | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E1 | passou |
| C03 Séries não feitas | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao007Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Séries não feitas | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-007.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Volume com halteres | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E1 | passou |
| C04 Volume com halteres | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao007Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C04 Volume com halteres | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-007.test.tsx` | Local (Vitest) | E1 | passou |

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
