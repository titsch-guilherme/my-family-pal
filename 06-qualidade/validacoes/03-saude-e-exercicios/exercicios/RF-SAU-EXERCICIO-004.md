---
id: VAL-RF-SAU-EXERCICIO-004
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app]
rf: RF-SAU-EXERCICIO-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-12
---

# Validação — RF-SAU-EXERCICIO-004 Editar e excluir exercício personalizado

Requisito: [RF-SAU-EXERCICIO-004](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario/README.md#rf-sau-exercicio-004--editar-e-excluir-exercício-personalizado) · capacidade `exercicios` · matriz: [RF-SAU-EXERCICIO-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXERCICIO-004` | `923a976aa38d23f3` | — |
| Cenário | `Editar` | `8f6f0720d6a2cc62` | — |
| Cenário | `Excluir em uso` | `646dd7cbb7907744` | — |
| Cenário | `Exercício base não é editável` | `3c476fb22ef01e28` | — |
| RN | `RN-SAU-EXERCICIO-003` | `5f598b980bc66eed` | — |
| RN | `RN-SAU-EXERCICIO-005` | `433f9b2ca641d61b` | — |
| Contrato | `codigo/contratos/health/events/CustomExerciseDeleted.v1.json` | `020f394088319d59` | — |
| Contrato | `codigo/contratos/health/events/CustomExerciseUpdated.v1.json` | `44dba8968fe56eb5` | — |
| Contrato | `codigo/contratos/health/commands/DeleteCustomExercise.v1.json` | `2880b87dbf47fd3c` | — |
| Contrato | `codigo/contratos/health/commands/UpdateCustomExercise.v1.json` | `c40f681f232fb98f` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXERCICIO-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Editar | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E1 | passou |
| C01 Editar | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio004Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Editar | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-004.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Excluir em uso | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E1 | passou |
| C02 Excluir em uso | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio004Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Excluir em uso | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-004.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Exercício base não é editável | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E1 | passou |
| C03 Exercício base não é editável | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio004Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Exercício base não é editável | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-004.test.tsx` | Local (Vitest) | E1 | passou |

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
