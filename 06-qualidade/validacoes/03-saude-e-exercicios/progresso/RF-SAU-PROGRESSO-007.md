---
id: VAL-RF-SAU-PROGRESSO-007
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app]
rf: RF-SAU-PROGRESSO-007
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-12
---

# Validação — RF-SAU-PROGRESSO-007 Registrar uma avaliação corporal (várias medidas na mesma data; 3 ou 7 dobras, circunferências)

Requisito: [RF-SAU-PROGRESSO-007](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario/README.md#rf-sau-progresso-007--registrar-uma-avaliação-corporal) · capacidade `progresso` · matriz: [RF-SAU-PROGRESSO-007](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-PROGRESSO-007` | `de7676848379f09e` | — |
| Cenário | `Avaliação de 3 dobras` | `1611dd98fae1f486` | — |
| Cenário | `Avaliação de 7 dobras` | `93c7667d4b58c576` | — |
| Cenário | `Circunferências` | `3f444357e55d147a` | — |
| Cenário | `Protocolo incompleto` | `f92ab62209fd1aa6` | — |
| Cenário | `Medida fora do limite` | `172e66558b6f8193` | — |
| Cenário | `Conta para os objetivos` | `64a087c133994cd1` | — |
| RN | `RN-SAU-PROGRESSO-009` | `718226291a59527b` | — |
| Contrato | `codigo/contratos/health/events/BodyAssessmentDeleted.v1.json` | `e18dd00549e5be63` | — |
| Contrato | `codigo/contratos/health/events/BodyAssessmentRecorded.v1.json` | `39a1a95a1525c1fc` | — |
| Contrato | `codigo/contratos/health/commands/DeleteBodyAssessment.v1.json` | `3febaf51ca51c685` | — |
| Contrato | `codigo/contratos/health/queries/ListBodyAssessments.v1.json` | `2f1e69fa93017c72` | — |
| Contrato | `codigo/contratos/health/events/ProgressEntryDeleted.v1.json` | `c5af4842a4038dda` | — |
| Contrato | `codigo/contratos/health/events/ProgressRecorded.v1.json` | `3d9d807a59a6b766` | — |
| Contrato | `codigo/contratos/health/commands/RecordBodyAssessment.v1.json` | `29744d436887f98b` | — |
| Tela | `saude-e-exercicios/AvaliacaoCorporal` | `0cb9dd1787c029a4` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-PROGRESSO-007` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Avaliação de 3 dobras | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E1 | passou |
| C01 Avaliação de 3 dobras | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso007Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Avaliação de 3 dobras | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-007.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Avaliação de 7 dobras | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E1 | passou |
| C02 Avaliação de 7 dobras | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso007Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Avaliação de 7 dobras | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-007.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Circunferências | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E1 | passou |
| C03 Circunferências | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso007Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Circunferências | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-007.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Protocolo incompleto | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E1 | passou |
| C04 Protocolo incompleto | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso007Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C04 Protocolo incompleto | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-007.test.tsx` | Local (Vitest) | E1 | passou |
| C05 Medida fora do limite | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E1 | passou |
| C05 Medida fora do limite | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso007Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C05 Medida fora do limite | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-007.test.tsx` | Local (Vitest) | E1 | passou |
| C06 Conta para os objetivos | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E1 | passou |
| C06 Conta para os objetivos | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso007Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C06 Conta para os objetivos | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-007.test.tsx` | Local (Vitest) | E1 | passou |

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
