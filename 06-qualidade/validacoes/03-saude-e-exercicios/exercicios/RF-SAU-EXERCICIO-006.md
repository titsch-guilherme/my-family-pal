---
id: VAL-RF-SAU-EXERCICIO-006
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app]
rf: RF-SAU-EXERCICIO-006
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-12
---

# Validação — RF-SAU-EXERCICIO-006 Recordes pessoais por exercício

Requisito: [RF-SAU-EXERCICIO-006](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario/README.md#rf-sau-exercicio-006--recordes-pessoais-por-exercício) · capacidade `exercicios` · matriz: [RF-SAU-EXERCICIO-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXERCICIO-006` | `117554cfbaee0417` | — |
| Cenário | `Recorde na sessão` | `e3621e8e9df9f288` | — |
| Cenário | `Lista de recordes` | `691c3c0d7b4ea028` | — |
| Cenário | `Primeira vez não é recorde` | `8e756e6855461b13` | — |
| RN | `RN-SAU-EXERCICIO-006` | `3f441f5421707e89` | — |
| RN | `RN-SAU-EXERCICIO-007` | `c3b7a9aa285e8103` | — |
| Contrato | `codigo/contratos/health/commands/DeleteWorkoutSession.v1.json` | `fb318efc16e94d88` | — |
| Contrato | `codigo/contratos/health/queries/ListPersonalRecords.v1.json` | `8e39c5b81c4f221a` | — |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` | `5e8f97860c1993ca` | — |
| Tela | `saude-e-exercicios/BibliotecaExercicios` | `2d2bab5f3b7bbd04` | — |
| Tela | `saude-e-exercicios/ResumoTreino` | `25922a8176211719` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MuscleMap` | `e811b723aa42df93` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `d93df14393e5f570` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `StatGroup` | `cc5cce7564c42049` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXERCICIO-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Recorde na sessão | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E1 | passou |
| C01 Recorde na sessão | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio006Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Recorde na sessão | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-006.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Lista de recordes | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E1 | passou |
| C02 Lista de recordes | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio006Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Lista de recordes | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-006.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Primeira vez não é recorde | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E1 | passou |
| C03 Primeira vez não é recorde | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio006Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Primeira vez não é recorde | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-006.test.tsx` | Local (Vitest) | E1 | passou |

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
