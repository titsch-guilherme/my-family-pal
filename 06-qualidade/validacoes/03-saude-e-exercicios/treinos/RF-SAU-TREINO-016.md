---
id: VAL-RF-SAU-TREINO-016
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app]
rf: RF-SAU-TREINO-016
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-12
---

# Validação — RF-SAU-TREINO-016 Copiar treino ou plano para outro membro da família

Requisito: [RF-SAU-TREINO-016](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-016--copiar-treino-ou-plano-para-outro-membro-da-família) · capacidade `treinos` · matriz: [RF-SAU-TREINO-016](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-TREINO-016` | `3de7e96d0448f727` | — |
| Cenário | `Copiar para outro adulto` | `5cda9e674f63175b` | — |
| Cenário | `Copiar para um dependente` | `c67d32af645c109e` | — |
| Cenário | `Cópia independente` | `99a14272c37515a0` | — |
| Cenário | `Sem permissão` | `6707f4101e2130e4` | — |
| RN | `RN-SAU-TREINO-016` | `2a217c463f02017e` | — |
| Contrato | `codigo/contratos/health/commands/CopyWorkout.v1.json` | `9b1baae762ffc6e7` | — |
| Contrato | `codigo/contratos/health/events/WorkoutCopied.v1.json` | `1ff08d31e3a23e48` | — |
| Contrato | `codigo/contratos/health/events/WorkoutCreated.v1.json` | `0bbd9f08658010e3` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-TREINO-016` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Copiar para outro adulto | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E1 | passou |
| C01 Copiar para outro adulto | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino016Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Copiar para outro adulto | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-016.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Copiar para um dependente | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E1 | passou |
| C02 Copiar para um dependente | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino016Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Copiar para um dependente | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-016.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Cópia independente | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E1 | passou |
| C03 Cópia independente | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino016Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Cópia independente | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-016.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Sem permissão | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E1 | passou |
| C04 Sem permissão | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino016Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C04 Sem permissão | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-016.test.tsx` | Local (Vitest) | E1 | passou |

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
