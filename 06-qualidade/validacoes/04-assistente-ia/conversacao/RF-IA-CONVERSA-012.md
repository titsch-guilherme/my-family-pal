---
id: VAL-RF-IA-CONVERSA-012
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario]
afeta: [api-agente, app-android, app-ios, web-app]
rf: RF-IA-CONVERSA-012
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-IA-CONVERSA-012 Limite de uso atingido e assistente indisponível

Requisito: [RF-IA-CONVERSA-012](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-012--limite-de-uso-atingido-e-assistente-indisponível) · capacidade `conversacao` · matriz: [RF-IA-CONVERSA-012](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-CONVERSA-012` | `99ceabaf05392c48` | — |
| Cenário | `Limite do mês atingido` | `e4b94b189389921b` | — |
| Cenário | `Limite atingido no meio de uma conversa` | `a7bdf3d80d34fb7c` | — |
| Cenário | `Muitos pedidos em pouco tempo` | `ba978e6883bc8244` | — |
| Cenário | `Assistente indisponível` | `bfe7cfc9915dc166` | — |
| Cenário | `Mensagem longa demais` | `64f5f195896c8bf8` | — |
| RN | `RN-IA-CONVERSA-015` | `68d67d594049b7b0` | — |
| RN | `RN-IA-CONVERSA-016` | `d91d204b8790407b` | — |
| Contrato | `codigo/contratos/agent/queries/GetAssistantStart.v1.json` | `70fe5addee5e43aa` | — |
| Contrato | `codigo/contratos/agent/commands/SendMessage.v1.json` | `e8af92d60ec628d3` | — |
| Tela | `assistente-ia/Assistente` | `4291e92cf7b9ed79` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-CONVERSA-012` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Limite do mês atingido | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-conversa.test.ts` | Local (Vitest) | E1 | passou |
| C01 Limite do mês atingido | agente | mockado | `codigo/servicos/api-agente/tests/conversations/lookups.test.ts` | Local (Vitest) | E1 | passou |
| C01 Limite do mês atingido | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Limite do mês atingido | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C01 Limite do mês atingido | ios |  |  |  |  |  |
| C01 Limite do mês atingido | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/assistente-tela.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Limite do mês atingido | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C02 Limite atingido no meio de uma conversa | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-conversa.test.ts` | Local (Vitest) | E1 | passou |
| C02 Limite atingido no meio de uma conversa | agente | mockado | `codigo/servicos/api-agente/tests/conversations/lookups.test.ts` | Local (Vitest) | E1 | passou |
| C02 Limite atingido no meio de uma conversa | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Limite atingido no meio de uma conversa | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C02 Limite atingido no meio de uma conversa | ios |  |  |  |  |  |
| C02 Limite atingido no meio de uma conversa | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/assistente-tela.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Limite atingido no meio de uma conversa | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C03 Muitos pedidos em pouco tempo | agente | — | N/A — a tabela de casos prova este cenário nas telas | — | — | — |
| C03 Muitos pedidos em pouco tempo | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C03 Muitos pedidos em pouco tempo | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C03 Muitos pedidos em pouco tempo | ios |  |  |  |  |  |
| C03 Muitos pedidos em pouco tempo | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/assistente-tela.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Muitos pedidos em pouco tempo | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C04 Assistente indisponível | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-conversa.test.ts` | Local (Vitest) | E1 | passou |
| C04 Assistente indisponível | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C04 Assistente indisponível | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C04 Assistente indisponível | ios |  |  |  |  |  |
| C04 Assistente indisponível | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/assistente-tela.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Assistente indisponível | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C05 Mensagem longa demais | agente | — | N/A — a tabela de casos prova este cenário nas telas | — | — | — |
| C05 Mensagem longa demais | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C05 Mensagem longa demais | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C05 Mensagem longa demais | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/08-cardapio-espera-e-conexao.yaml` | dev | E4 | passou |
| C05 Mensagem longa demais | ios |  |  |  |  |  |
| C05 Mensagem longa demais | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/assistente-tela.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Mensagem longa demais | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-23 | `77b7a0dc` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#428; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E2 | 2026-12-24 | `88ec04b5` | Local Linux (nuvem): Vitest (web-app: assistant 65) e capturas no Chromium | passou | branch `claude/assistente-telas`; PR titsch-guilherme/my-family-pal#478; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E3 | 2026-12-31 | `2d31d4e4e1` | Local Linux (nuvem): Gradle, suíte JVM do app Android (4.448 testes) e capturas do Roborazzi | passou | PR titsch-guilherme/my-family-pal#1087; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E4 | 2027-01-01 | `995bd1ce8d` | dev | passou | PR titsch-guilherme/my-family-pal#1211; jornada 04/08 do Android no emulador, com o app de dev desse commit, o lote dos PRs 1219 e 1211 |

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
