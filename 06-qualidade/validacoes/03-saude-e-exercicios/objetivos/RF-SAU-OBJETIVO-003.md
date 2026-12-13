---
id: VAL-RF-SAU-OBJETIVO-003
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app]
rf: RF-SAU-OBJETIVO-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-12
---

# Validação — RF-SAU-OBJETIVO-003 Ver andamento do objetivo

Requisito: [RF-SAU-OBJETIVO-003](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/historias-de-usuario/README.md#rf-sau-objetivo-003--ver-andamento-do-objetivo) · capacidade `objetivos` · matriz: [RF-SAU-OBJETIVO-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-OBJETIVO-003` | `9836837c14833f03` | — |
| Cenário | `Andamento` | `fad28ff826bf5a76` | — |
| Cenário | `Alvo ultrapassado` | `7ee2773531c256a8` | — |
| Cenário | `Prazo` | `873627fa728f4b2b` | — |
| RN | `RN-SAU-OBJETIVO-003` | `554f7e1a8721ad61` | — |
| RN | `RN-SAU-OBJETIVO-004` | `ad619b8a4951cfff` | — |
| Contrato | `codigo/contratos/health/queries/GetGoal.v1.json` | `1e0768c38eb09c6e` | — |
| Contrato | `codigo/contratos/health/queries/ListGoals.v1.json` | `b97dc54f31f3ebf6` | — |
| Tela | `saude-e-exercicios/Progresso` | `ff7c3913587ec1d5` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `ProgressChart` | `ef28c8f9dbbe13b6` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `d93df14393e5f570` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `StatGroup` | `cc5cce7564c42049` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-OBJETIVO-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Andamento | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E1 | passou |
| C01 Andamento | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo003Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Andamento | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-objetivo-003.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Alvo ultrapassado | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E1 | passou |
| C02 Alvo ultrapassado | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo003Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Alvo ultrapassado | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-objetivo-003.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Prazo | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E1 | passou |
| C03 Prazo | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo003Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Prazo | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-objetivo-003.test.tsx` | Local (Vitest) | E1 | passou |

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
