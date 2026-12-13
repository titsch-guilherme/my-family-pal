---
id: VAL-RF-SAU-TREINO-010
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app]
rf: RF-SAU-TREINO-010
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-12
---

# Validação — RF-SAU-TREINO-010 Plano de treino por estrutura (ciclo com folgas)

Requisito: [RF-SAU-TREINO-010](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-010--plano-de-treino-por-estrutura-ciclo-com-folgas) · capacidade `treinos` · matriz: [RF-SAU-TREINO-010](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-TREINO-010` | `b0300037493ad690` | — |
| Cenário | `Plano por estrutura com folgas` | `273bbd79b950c641` | — |
| Cenário | `Exemplos de estrutura` | `f7bf94df235a0954` | — |
| Cenário | `ciclo de <tamanho> dias` | `b8d3ee96e3a887c7` | — |
| Cenário | `Próximo treino pula a folga` | `e7c41fff5b53a18e` | — |
| Cenário | `Dias livres` | `17d110675b524806` | — |
| Cenário | `Volta ao início` | `e511797cab4ee147` | — |
| Cenário | `Reordenar o ciclo` | `5bc5fb5205676a7e` | — |
| Cenário | `Trocar o modelo do plano` | `8114cf2d72fff74f` | — |
| RN | `RN-SAU-TREINO-010` | `063a33190a695ff3` | — |
| Contrato | `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` | `10db1056aad1bc6e` | — |
| Contrato | `codigo/contratos/health/commands/SetWorkoutPlan.v1.json` | `ea72f65be931893b` | — |
| Contrato | `codigo/contratos/health/events/WorkoutPlanSet.v1.json` | `6a494985392176fd` | — |
| Tela | `saude-e-exercicios/TreinosPlano` | `e25d14f9f3d07237` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `SetRow` | `9b27b89f868bc0ca` | — |
| Componente | `Sheet` | `d93df14393e5f570` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `saude-e-exercicios/01-montar-plano` | `4255142c4160cce7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-TREINO-010` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Plano por estrutura com folgas | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E1 | passou |
| C01 Plano por estrutura com folgas | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino010Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Plano por estrutura com folgas | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-010.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Exemplos de estrutura | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E1 | passou |
| C02 Exemplos de estrutura | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino010Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Exemplos de estrutura | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-010.test.tsx` | Local (Vitest) | E1 | passou |
| C03 ciclo de <tamanho> dias | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E1 | passou |
| C03 ciclo de <tamanho> dias | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino010Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 ciclo de <tamanho> dias | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-010.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Próximo treino pula a folga | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E1 | passou |
| C04 Próximo treino pula a folga | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino010Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C04 Próximo treino pula a folga | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-010.test.tsx` | Local (Vitest) | E1 | passou |
| C05 Dias livres | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E1 | passou |
| C05 Dias livres | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino010Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C05 Dias livres | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-010.test.tsx` | Local (Vitest) | E1 | passou |
| C06 Volta ao início | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E1 | passou |
| C06 Volta ao início | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino010Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C06 Volta ao início | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-010.test.tsx` | Local (Vitest) | E1 | passou |
| C07 Reordenar o ciclo | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E1 | passou |
| C07 Reordenar o ciclo | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino010Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C07 Reordenar o ciclo | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-010.test.tsx` | Local (Vitest) | E1 | passou |
| C08 Trocar o modelo do plano | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E1 | passou |
| C08 Trocar o modelo do plano | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino010Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C08 Trocar o modelo do plano | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-010.test.tsx` | Local (Vitest) | E1 | passou |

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
