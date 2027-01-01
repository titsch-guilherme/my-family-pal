---
id: VAL-RF-IA-LIMITES-005
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario]
afeta: [api-agente, app-android, app-ios, web-app]
rf: RF-IA-LIMITES-005
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-IA-LIMITES-005 Como a confirmação acontece

Requisito: [RF-IA-LIMITES-005](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario/README.md#rf-ia-limites-005--como-a-confirmação-acontece-decidido-em-2026-12-07-pq-040) · capacidade `confirmacoes-e-limites` · matriz: [RF-IA-LIMITES-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-LIMITES-005` | `6395827265bfee8f` | — |
| Cenário | `Confirmação por botão` | `609b6b7b94f4e83e` | — |
| Cenário | `Resposta em texto não confirma` | `7e1b664cbadd983e` | — |
| Cenário | `Confirmação expira` | `1fcc529e04c2d364` | — |
| Cenário | `Outro pedido cancela a confirmação` | `0ef0a25a6b9d98b9` | — |
| Cenário | `Toque repetido` | `1216073ab4841220` | — |
| Cenário | `Cancelar` | `8d88746805f0e35f` | — |
| RN | `RN-IA-LIMITES-007` | `160b2fbdc123f24c` | — |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `6081e6d66b13e00f` | — |
| Contrato | `codigo/contratos/agent/commands/ResolvePendingAction.v1.json` | `774efa688466f33a` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-LIMITES-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Confirmação por botão | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-confirmacoes.test.ts` | Local (Vitest) | E1 | passou |
| C01 Confirmação por botão | agente | mockado | `codigo/servicos/api-agente/tests/conversations/confirmations.test.ts` | Local (Vitest) | E1 | passou |
| C01 Confirmação por botão | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/DecisionCardsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Confirmação por botão | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C01 Confirmação por botão | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/01-conversar-e-confirmar.yaml` | dev | E4 | passou |
| C01 Confirmação por botão | ios |  |  |  |  |  |
| C01 Confirmação por botão | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Confirmação por botão | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C02 Resposta em texto não confirma | agente | mockado | `codigo/servicos/api-agente/tests/conversations/confirmations.test.ts` | Local (Vitest) | E1 | passou |
| C02 Resposta em texto não confirma | and | — | N/A — garantia do serviço, sem tela | — | — | — |
| C02 Resposta em texto não confirma | ios | — | N/A — garantia do serviço, sem tela | — | — | — |
| C02 Resposta em texto não confirma | web | — | N/A — garantia do serviço, sem tela | — | — | — |
| C03 Confirmação expira | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-confirmacoes.test.ts` | Local (Vitest) | E1 | passou |
| C03 Confirmação expira | agente | mockado | `codigo/servicos/api-agente/tests/conversations/confirmations.test.ts` | Local (Vitest) | E1 | passou |
| C03 Confirmação expira | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/DecisionCardsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C03 Confirmação expira | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C03 Confirmação expira | ios |  |  |  |  |  |
| C03 Confirmação expira | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Confirmação expira | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C04 Outro pedido cancela a confirmação | agente | mockado | `codigo/servicos/api-agente/tests/conversations/confirmations.test.ts` | Local (Vitest) | E1 | passou |
| C04 Outro pedido cancela a confirmação | and | — | N/A — garantia do serviço, sem tela | — | — | — |
| C04 Outro pedido cancela a confirmação | ios | — | N/A — garantia do serviço, sem tela | — | — | — |
| C04 Outro pedido cancela a confirmação | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Toque repetido | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-confirmacoes.test.ts` | Local (Vitest) | E1 | passou |
| C05 Toque repetido | agente | mockado | `codigo/servicos/api-agente/tests/conversations/confirmations.test.ts` | Local (Vitest) | E1 | passou |
| C05 Toque repetido | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/DecisionCardsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C05 Toque repetido | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/06-propostas-e-escolhas.yaml` | dev | E5 | passou |
| C05 Toque repetido | ios |  |  |  |  |  |
| C05 Toque repetido | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C06 Cancelar | agente | mockado | `codigo/servicos/api-agente/tests/conversations/confirmations.test.ts` | Local (Vitest) | E1 | passou |
| C06 Cancelar | and | — | N/A — garantia do serviço, sem tela | — | — | — |
| C06 Cancelar | ios | — | N/A — garantia do serviço, sem tela | — | — | — |
| C06 Cancelar | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C06 Cancelar | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-23 | `c75680a8` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#448; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E2 | 2026-12-24 | `88ec04b5` | Local Linux (nuvem): Vitest (web-app: assistant 65) e capturas no Chromium | passou | branch `claude/assistente-telas`; PR titsch-guilherme/my-family-pal#478; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E3 | 2026-12-31 | `917ea05ce1` | Local Linux (nuvem): Gradle, suíte JVM do app Android (4.822 testes) e capturas do Roborazzi | passou | PR titsch-guilherme/my-family-pal#1123; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E4 | 2027-01-01 | `1c7e1c9c3e` | dev | passou | PR titsch-guilherme/my-family-pal#1123; jornada 04/01 do Android no emulador, com o app de dev desse commit |
| E5 | 2027-01-01 | `c9f9d9838c` | dev | passou | PR titsch-guilherme/my-family-pal#1211; jornada 04/06 do Android no emulador, com o app de dev desse commit |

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
