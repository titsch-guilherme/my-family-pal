---
id: VAL-RF-SAU-EXECUCAO-010
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app]
rf: RF-SAU-EXECUCAO-010
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-12
---

# Validação — RF-SAU-EXECUCAO-010 Sessão guiada de um dependente

Requisito: [RF-SAU-EXECUCAO-010](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-010--sessão-guiada-de-um-dependente) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-010](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-010` | `077abd951006ac8c` | — |
| Cenário | `Responsável conduz` | `ef94898b8ac31caf` | — |
| Cenário | `Dependente com conta` | `8e08b71bed13407c` | — |
| Cenário | `Sessões simultâneas na família` | `6d8a7f543ab3f601` | — |
| RN | `RN-SAU-EXECUCAO-011` | `56e4fb9ec4476324` | — |
| Contrato | `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` | `55a1f0952935f458` | — |
| Contrato | `codigo/contratos/health/commands/StartWorkoutSession.v1.json` | `eaa0a11bff43c46e` | — |
| Tela | `saude-e-exercicios/ExecucaoTreino` | `4af4ba6a79d23639` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `RestTimer` | `14d6d0372f28a999` | — |
| Componente | `SetRow` | `9b27b89f868bc0ca` | — |
| Componente | `Sheet` | `d93df14393e5f570` | — |
| Componente | `StepProgress` | `84ba4408cd950179` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `saude-e-exercicios/02-fazer-treino-guiado` | `b75e6d900e4aae70` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-010` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Responsável conduz | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E1 | passou |
| C01 Responsável conduz | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao010Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Responsável conduz | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-010.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Dependente com conta | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dependente com conta | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao010Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Dependente com conta | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-010.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Sessões simultâneas na família | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E1 | passou |
| C03 Sessões simultâneas na família | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao010Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Sessões simultâneas na família | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-010.test.tsx` | Local (Vitest) | E1 | passou |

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
