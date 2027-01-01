---
id: VAL-RF-IA-LIMITES-004
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario]
afeta: [api-agente, app-android, app-ios, web-app]
rf: RF-IA-LIMITES-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-IA-LIMITES-004 Níveis de confirmação

Requisito: [RF-IA-LIMITES-004](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario/README.md#rf-ia-limites-004--níveis-de-confirmação) · capacidade `confirmacoes-e-limites` · matriz: [RF-IA-LIMITES-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-LIMITES-004` | `669f34b87554a3dd` | — |
| Cenário | `Ação sem confirmação` | `d59adeb3d8cadf46` | — |
| Cenário | `Confirmação simples` | `252adfac1c062f6d` | — |
| Cenário | `Confirmação reforçada` | `d9f88075ae85c3df` | — |
| Cenário | `Ação que só pode ser feita na interface (decidido em 2026-12-07, PQ-041)` | `993695fb5a55eec1` | — |
| Cenário | `O resumo é do sistema` | `0660e737cc64678b` | — |
| RN | `RN-IA-LIMITES-005` | `6bd1e88514c48b2f` | — |
| RN | `RN-IA-LIMITES-006` | `5396b30b22452e5e` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-LIMITES-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ação sem confirmação | agente | mockado | `codigo/servicos/api-agente/tests/conversations/confirmations.test.ts` | Local (Vitest) | E1 | passou |
| C01 Ação sem confirmação | and | — | N/A — garantia do serviço, sem tela | — | — | — |
| C01 Ação sem confirmação | ios | — | N/A — garantia do serviço, sem tela | — | — | — |
| C01 Ação sem confirmação | web | — | N/A — garantia do serviço, sem tela | — | — | — |
| C02 Confirmação simples | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-confirmacoes.test.ts` | Local (Vitest) | E1 | passou |
| C02 Confirmação simples | agente | mockado | `codigo/servicos/api-agente/tests/conversations/confirmations.test.ts` | Local (Vitest) | E1 | passou |
| C02 Confirmação simples | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/DecisionCardsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Confirmação simples | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C02 Confirmação simples | ios |  |  |  |  |  |
| C02 Confirmação simples | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Confirmação simples | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C03 Confirmação reforçada | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-confirmacoes.test.ts` | Local (Vitest) | E1 | passou |
| C03 Confirmação reforçada | agente | mockado | `codigo/servicos/api-agente/tests/conversations/confirmations.test.ts` | Local (Vitest) | E1 | passou |
| C03 Confirmação reforçada | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/DecisionCardsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C03 Confirmação reforçada | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C03 Confirmação reforçada | ios |  |  |  |  |  |
| C03 Confirmação reforçada | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Confirmação reforçada | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C04 Ação que só pode ser feita na interface (decidido em 2026-12-07, PQ-041) | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Ação que só pode ser feita na interface (decidido em 2026-12-07, PQ-041) | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/DecisionCardsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C04 Ação que só pode ser feita na interface (decidido em 2026-12-07, PQ-041) | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C04 Ação que só pode ser feita na interface (decidido em 2026-12-07, PQ-041) | ios |  |  |  |  |  |
| C04 Ação que só pode ser feita na interface (decidido em 2026-12-07, PQ-041) | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Ação que só pode ser feita na interface (decidido em 2026-12-07, PQ-041) | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C05 O resumo é do sistema | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-confirmacoes.test.ts` | Local (Vitest) | E1 | passou |
| C05 O resumo é do sistema | agente | mockado | `codigo/servicos/api-agente/tests/conversations/confirmations.test.ts` | Local (Vitest) | E1 | passou |
| C05 O resumo é do sistema | and | — | N/A — garantia do serviço, sem tela | — | — | — |
| C05 O resumo é do sistema | ios | — | N/A — garantia do serviço, sem tela | — | — | — |
| C05 O resumo é do sistema | web | — | N/A — garantia do serviço, sem tela | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-23 | `c75680a8` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#448; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E2 | 2026-12-24 | `88ec04b5` | Local Linux (nuvem): Vitest (web-app: assistant 65) e capturas no Chromium | passou | branch `claude/assistente-telas`; PR titsch-guilherme/my-family-pal#478; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E3 | 2026-12-31 | `917ea05ce1` | Local Linux (nuvem): Gradle, suíte JVM do app Android (4.822 testes) e capturas do Roborazzi | passou | PR titsch-guilherme/my-family-pal#1123; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |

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
