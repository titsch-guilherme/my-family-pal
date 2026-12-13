---
id: VAL-RF-SAU-EXERCICIO-003
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app]
rf: RF-SAU-EXERCICIO-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-12
---

# Validação — RF-SAU-EXERCICIO-003 Criar exercício personalizado da família

Requisito: [RF-SAU-EXERCICIO-003](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario/README.md#rf-sau-exercicio-003--criar-exercício-personalizado-da-família) · capacidade `exercicios` · matriz: [RF-SAU-EXERCICIO-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXERCICIO-003` | `4355936aa87bab6a` | — |
| Cenário | `Criar` | `98dcb7b7ca98c6f4` | — |
| Cenário | `Campos mínimos` | `deda0c591ce1f2da` | — |
| Cenário | `Sem grupo muscular` | `2e2ca89f59dc0315` | — |
| RN | `RN-SAU-EXERCICIO-002` | `a800938f5ae47af7` | — |
| RN | `RN-SAU-EXERCICIO-003` | `5f598b980bc66eed` | — |
| Contrato | `codigo/contratos/health/commands/CreateCustomExercise.v1.json` | `f1e4bf5529358264` | — |
| Contrato | `codigo/contratos/health/events/CustomExerciseCreated.v1.json` | `cf2f43ae2a6d74a6` | — |
| Tela | `saude-e-exercicios/BibliotecaExercicios` | `2d2bab5f3b7bbd04` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MuscleMap` | `e811b723aa42df93` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `saude-e-exercicios/01-montar-plano` | `4255142c4160cce7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXERCICIO-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Criar | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E1 | passou |
| C01 Criar | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio003Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Criar | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-003.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Campos mínimos | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E1 | passou |
| C02 Campos mínimos | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio003Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Campos mínimos | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-003.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Sem grupo muscular | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E1 | passou |
| C03 Sem grupo muscular | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio003Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Sem grupo muscular | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-003.test.tsx` | Local (Vitest) | E1 | passou |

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
