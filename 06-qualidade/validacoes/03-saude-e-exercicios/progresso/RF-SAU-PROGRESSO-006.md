---
id: VAL-RF-SAU-PROGRESSO-006
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app]
rf: RF-SAU-PROGRESSO-006
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-12
---

# Validação — RF-SAU-PROGRESSO-006 Registrar progresso de um dependente e do próprio dependente com conta

Requisito: [RF-SAU-PROGRESSO-006](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario/README.md#rf-sau-progresso-006--registrar-progresso-de-um-dependente-e-do-próprio-dependente-com-conta) · capacidade `progresso` · matriz: [RF-SAU-PROGRESSO-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-PROGRESSO-006` | `0fd503f6a2a0d38b` | — |
| Cenário | `Responsável registra` | `bfe0864e925ee34f` | — |
| Cenário | `Dependente com conta registra o próprio` | `7855553fcdab4008` | — |
| Cenário | `Dependente não registra de outro` | `a868b5e1566101fb` | — |
| Cenário | `Adulto sem relação` | `e1505750a221e46e` | — |
| RN | `RN-SAU-PROGRESSO-002` | `4ffbdd612eff59aa` | — |
| Contrato | `codigo/contratos/health/commands/RecordProgress.v1.json` | `b950d6865f63c9cb` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-PROGRESSO-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Responsável registra | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E1 | passou |
| C01 Responsável registra | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso006Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Responsável registra | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-006.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Dependente com conta registra o próprio | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dependente com conta registra o próprio | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso006Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Dependente com conta registra o próprio | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-006.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Dependente não registra de outro | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E1 | passou |
| C03 Dependente não registra de outro | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso006Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Dependente não registra de outro | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-006.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Adulto sem relação | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E1 | passou |
| C04 Adulto sem relação | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso006Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C04 Adulto sem relação | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-006.test.tsx` | Local (Vitest) | E1 | passou |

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
