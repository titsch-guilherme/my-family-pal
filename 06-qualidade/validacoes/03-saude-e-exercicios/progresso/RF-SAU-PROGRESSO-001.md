---
id: VAL-RF-SAU-PROGRESSO-001
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app]
rf: RF-SAU-PROGRESSO-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-12
---

# Validação — RF-SAU-PROGRESSO-001 Registrar progresso em um objetivo

Requisito: [RF-SAU-PROGRESSO-001](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario/README.md#rf-sau-progresso-001--registrar-progresso-em-um-objetivo) · capacidade `progresso` · matriz: [RF-SAU-PROGRESSO-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-PROGRESSO-001` | `b38a6d7cd62e67cc` | — |
| Cenário | `Registro válido` | `c750e377e02f9858` | — |
| Cenário | `Data futura` | `81b515973af53cb6` | — |
| Cenário | `Valor inválido` | `e67f19b34b1d4592` | — |
| Cenário | `Registro em data anterior` | `5880a5aec15918d6` | — |
| Cenário | `Alvo atingido` | `fc435d82d96c6477` | — |
| RN | `RN-SAU-PROGRESSO-001` | `a81ff94665362205` | — |
| RN | `RN-SAU-PROGRESSO-002` | `4ffbdd612eff59aa` | — |
| RN | `RN-SAU-PROGRESSO-003` | `4ff1ca72c1c2b56f` | — |
| RN | `RN-SAU-PROGRESSO-004` | `108261bb3b5e35f0` | — |
| Contrato | `codigo/contratos/health/events/ProgressRecorded.v1.json` | `3d9d807a59a6b766` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-PROGRESSO-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Registro válido | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E1 | passou |
| C01 Registro válido | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso001Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Registro válido | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-001.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Data futura | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E1 | passou |
| C02 Data futura | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso001Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Data futura | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-001.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Valor inválido | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E1 | passou |
| C03 Valor inválido | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso001Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Valor inválido | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-001.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Registro em data anterior | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E1 | passou |
| C04 Registro em data anterior | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso001Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C04 Registro em data anterior | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-001.test.tsx` | Local (Vitest) | E1 | passou |
| C05 Alvo atingido | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E1 | passou |
| C05 Alvo atingido | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso001Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C05 Alvo atingido | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-001.test.tsx` | Local (Vitest) | E1 | passou |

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
