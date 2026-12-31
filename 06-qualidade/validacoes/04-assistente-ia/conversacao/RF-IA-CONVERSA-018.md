---
id: VAL-RF-IA-CONVERSA-018
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario]
afeta: [api-agente, app-android, app-ios, web-app]
rf: RF-IA-CONVERSA-018
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-IA-CONVERSA-018 Assistente pausado pela equipe

Requisito: [RF-IA-CONVERSA-018](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-018--assistente-pausado-pela-equipe) · capacidade `conversacao` · matriz: [RF-IA-CONVERSA-018](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-CONVERSA-018` | `3f7681dbc3de1519` | — |
| Cenário | `Pausado com data para voltar` | `8a44a8bfa9dfec5a` | — |
| Cenário | `Pausado sem data` | `54ffb23142db39d0` | — |
| Cenário | `Pausa só de uma pessoa` | `b46cb28fc73d382f` | — |
| Cenário | `Pausa no meio de uma conversa` | `51e3074616984da8` | — |
| Cenário | `Fim da pausa` | `70d4f5a83052d4e7` | — |
| RN | `RN-IA-CONVERSA-023` | `ebb1feb9e046940e` | — |
| Contrato | `codigo/contratos/agent/queries/GetAssistantStart.v1.json` | `70fe5addee5e43aa` | — |
| Contrato | `codigo/contratos/agent/commands/SendMessage.v1.json` | `e8af92d60ec628d3` | — |
| Tela | `assistente-ia/Assistente` | `cb461d7686b9d5fb` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `ChatBubble` | `67acb76a2d00f116` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `Composer` | `87b07821f778a31d` | — |
| Componente | `ConfirmCard` | `ea39d622ca63897c` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `ProposalCard` | `13e998fd1685dcf7` | — |
| Componente | `RestTimer` | `863e1849bde4e57a` | — |
| Componente | `StatGroup` | `cc5cce7564c42049` | — |
| Componente | `StepProgress` | `31f512198ce7e7a4` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Componente | `ViewCard` | `afaced133da0ed21` | — |
| Componente | `WorkoutCoach` | `9185ee181e1e1f1e` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-CONVERSA-018` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Pausado com data para voltar | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-ia-conversa-018.test.ts` | Local (Vitest) | E2 | passou |
| C01 Pausado com data para voltar | agente | mockado | `codigo/servicos/api-agente/tests/admin/rf-ia-conversa-018.test.ts` | Local (Vitest) | E2 | passou |
| C01 Pausado com data para voltar | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Pausado com data para voltar | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C01 Pausado com data para voltar | ios |  |  |  |  |  |
| C01 Pausado com data para voltar | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/assistente-tela.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Pausado com data para voltar | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C02 Pausado sem data | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-ia-conversa-018.test.ts` | Local (Vitest) | E2 | passou |
| C02 Pausado sem data | agente | mockado | `codigo/servicos/api-agente/tests/admin/rf-ia-conversa-018.test.ts` | Local (Vitest) | E2 | passou |
| C02 Pausado sem data | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Pausado sem data | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C02 Pausado sem data | ios |  |  |  |  |  |
| C02 Pausado sem data | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/assistente-tela.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Pausado sem data | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C03 Pausa só de uma pessoa | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-ia-conversa-018.test.ts` | Local (Vitest) | E2 | passou |
| C03 Pausa só de uma pessoa | agente | mockado | `codigo/servicos/api-agente/tests/admin/rf-ia-conversa-018.test.ts` | Local (Vitest) | E2 | passou |
| C03 Pausa só de uma pessoa | and | — | N/A — a pausa de uma pessoa é decidida no serviço, sem diferença na tela | — | — | — |
| C03 Pausa só de uma pessoa | ios | — | N/A — a pausa de uma pessoa é decidida no serviço, sem diferença na tela | — | — | — |
| C03 Pausa só de uma pessoa | web | — | N/A — a pausa de uma pessoa é decidida no serviço, sem diferença na tela | — | — | — |
| C04 Pausa no meio de uma conversa | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-ia-conversa-018.test.ts` | Local (Vitest) | E2 | passou |
| C04 Pausa no meio de uma conversa | agente | mockado | `codigo/servicos/api-agente/tests/admin/rf-ia-conversa-018.test.ts` | Local (Vitest) | E2 | passou |
| C04 Pausa no meio de uma conversa | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C04 Pausa no meio de uma conversa | ios |  |  |  |  |  |
| C04 Pausa no meio de uma conversa | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/assistente-tela.test.tsx` | Local (Vitest) | E1 | passou |
| C05 Fim da pausa | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-ia-conversa-018.test.ts` | Local (Vitest) | E2 | passou |
| C05 Fim da pausa | agente | mockado | `codigo/servicos/api-agente/tests/admin/rf-ia-conversa-018.test.ts` | Local (Vitest) | E2 | passou |
| C05 Fim da pausa | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C05 Fim da pausa | ios |  |  |  |  |  |
| C05 Fim da pausa | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/assistente-tela.test.tsx` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `88ec04b5` | Local Linux (nuvem): Vitest (web-app: assistant 65) e capturas no Chromium | passou | branch `claude/assistente-telas`; PR titsch-guilherme/my-family-pal#478; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E2 | 2026-12-25 | `453da5a1e` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#648 |
| E3 | 2026-12-31 | `2d31d4e4e1` | Local Linux (nuvem): Gradle, suíte JVM do app Android (4.448 testes) e capturas do Roborazzi | passou | PR titsch-guilherme/my-family-pal#1087; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |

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
