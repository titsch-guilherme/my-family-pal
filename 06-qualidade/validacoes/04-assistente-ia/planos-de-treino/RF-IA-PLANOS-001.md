---
id: VAL-RF-IA-PLANOS-001
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/planos-de-treino/historias-de-usuario]
afeta: []
rf: RF-IA-PLANOS-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-IA-PLANOS-001 Sugerir e montar um plano de treino

Requisito: [RF-IA-PLANOS-001](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/planos-de-treino/historias-de-usuario/README.md#rf-ia-planos-001--sugerir-e-montar-um-plano-de-treino) · capacidade `planos-de-treino` · matriz: [RF-IA-PLANOS-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-PLANOS-001` | `0a65ab6ff3172399` | — |
| Cenário | `Pedido com o que falta perguntado` | `645a8bff5ceed3b5` | — |
| Cenário | `Cartão de proposta` | `46fd3bf946e0bffc` | — |
| Cenário | `Só exercícios da biblioteca` | `ddbd7d22186cef51` | — |
| Cenário | `Ajustar por conversa` | `2b41480db914e092` | — |
| Cenário | `Ajustar pelo botão` | `af63c133b2dc3e39` | — |
| Cenário | `Salvar` | `caaec8d99e96b75b` | — |
| Cenário | `Tudo ou nada` | `3beb331e93aa94be` | — |
| Cenário | `Descartar` | `f9675d1061bdb53a` | — |
| Cenário | `Proposta expira` | `c11a1255702fa1a5` | — |
| Cenário | `Cargas` | `55313e60016b15d1` | — |
| Cenário | `Dor ou lesão` | `c3e690d0b2dadf14` | — |
| Cenário | `Para o dependente` | `78f6f8c7d1fc853a` | — |
| Cenário | `Sem permissão` | `8a8c57891db7cff4` | — |
| Cenário | `Só a pedido` | `f36bd9bf766d4167` | — |
| RN | `RN-IA-PLANOS-001` | `83e880bd964ebe19` | — |
| RN | `RN-IA-PLANOS-002` | `b81c2a9470e0f974` | — |
| RN | `RN-IA-PLANOS-003` | `173401b1a30e49b5` | — |
| RN | `RN-IA-PLANOS-004` | `d971a7d69b388387` | — |
| RN | `RN-IA-PLANOS-005` | `f5d20785be806da1` | — |
| RN | `RN-IA-PLANOS-006` | `c7c08adea64e2ff5` | — |
| RN | `RN-IA-PLANOS-007` | `67ac919349b15a7b` | — |
| Contrato | `codigo/contratos/health/commands/CreateWorkout.v1.json` | `9394534f59a8ff8b` | — |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `6081e6d66b13e00f` | — |
| Contrato | `codigo/contratos/agent/commands/ResolvePendingAction.v1.json` | `774efa688466f33a` | — |
| Contrato | `codigo/contratos/health/commands/SetWorkoutPlan.v1.json` | `0c20c35c5508d8c7` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-PLANOS-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Pedido com o que falta perguntado | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Pedido com o que falta perguntado | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Pedido com o que falta perguntado | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Cartão de proposta | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Cartão de proposta | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Cartão de proposta | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Só exercícios da biblioteca | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Só exercícios da biblioteca | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Só exercícios da biblioteca | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Ajustar por conversa | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Ajustar por conversa | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Ajustar por conversa | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C05 Ajustar pelo botão | agente | — | N/A — a tabela de casos prova este cenário nas telas | — | — | — |
| C05 Ajustar pelo botão | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/DecisionCardsTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C05 Ajustar pelo botão | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E4 | passou |
| C05 Ajustar pelo botão | ios |  |  |  |  |  |
| C05 Ajustar pelo botão | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/propostas.test.tsx` | Local (Vitest) | E3 | passou |
| C05 Ajustar pelo botão | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E3 | passou |
| C06 Salvar | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C06 Salvar | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C06 Salvar | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C07 Tudo ou nada | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C07 Tudo ou nada | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C07 Tudo ou nada | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Descartar | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Descartar | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Descartar | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C09 Proposta expira | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-propostas.test.ts` | Local (Vitest) | E1 | passou |
| C09 Proposta expira | agente | mockado | `codigo/servicos/api-agente/tests/conversations/plan-proposal.test.ts` | Local (Vitest) | E2 | passou |
| C09 Proposta expira | sau |  |  |  |  |  |
| C09 Proposta expira | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/DecisionCardsTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C09 Proposta expira | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E4 | passou |
| C09 Proposta expira | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/06-propostas-e-escolhas.yaml` | dev | E5 | passou |
| C09 Proposta expira | ios |  |  |  |  |  |
| C09 Proposta expira | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/propostas.test.tsx` | Local (Vitest) | E3 | passou |
| C09 Proposta expira | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E3 | passou |
| C10 Cargas | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C10 Cargas | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C10 Cargas | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C11 Dor ou lesão | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C11 Dor ou lesão | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C11 Dor ou lesão | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C12 Para o dependente | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C12 Para o dependente | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C12 Para o dependente | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C13 Sem permissão | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C13 Sem permissão | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C13 Sem permissão | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C14 Só a pedido | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C14 Só a pedido | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C14 Só a pedido | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `3e390c12` | Local Linux (nuvem): Vitest (api-agente: 396) | passou | PR titsch-guilherme/my-family-pal#524; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E2 | 2026-12-24 | `fd2ba861` | Local Linux (nuvem): Vitest (api-agente: 398) | passou | PR titsch-guilherme/my-family-pal#524; o cartão expira quando o pedido seguinte não é ajuste dele (C09) |
| E3 | 2026-12-24 | `ae3d6624` | Local Linux (nuvem): Vitest (web-app: assistant 100, ui-web 120) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#515; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E4 | 2026-12-31 | `917ea05ce1` | Local Linux (nuvem): Gradle, suíte JVM do app Android (4.822 testes) e capturas do Roborazzi | passou | PR titsch-guilherme/my-family-pal#1123; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E5 | 2027-01-01 | `c4aa845d06` | dev | passou | PR titsch-guilherme/my-family-pal#1211; jornada 04/06 do Android no emulador, com o app de dev desse commit |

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
