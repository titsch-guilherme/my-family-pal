---
id: VAL-RF-IA-LIMITES-015
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario]
afeta: [api-agente, app-android, app-ios, web-app]
rf: RF-IA-LIMITES-015
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-IA-LIMITES-015 Limite de tentativas por pedido

Requisito: [RF-IA-LIMITES-015](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario/README.md#rf-ia-limites-015--limite-de-tentativas-por-pedido) · capacidade `confirmacoes-e-limites` · matriz: [RF-IA-LIMITES-015](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-LIMITES-015` | `d2b2ab22ead6a882` | — |
| Cenário | `Erro temporário` | `89f535d95285d89f` | — |
| Cenário | `Erro que não muda repetindo` | `fb3f75f3cc969916` | — |
| Cenário | `A mesma ação duas vezes` | `d046c2794cc77c5f` | — |
| Cenário | `Limite de passos atingido` | `cc72617ecb1e29a0` | — |
| Cenário | `Proposta que não fecha` | `7c0747ea6ddcc86c` | — |
| Cenário | `Tentar de novo é um pedido novo` | `dc81b514f365b5f3` | — |
| Cenário | `Sem repetição escondida` | `51cf466ec3351e11` | — |
| RN | `RN-IA-LIMITES-018` | `0a351f6f3391fd71` | — |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `6081e6d66b13e00f` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-LIMITES-015` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Erro temporário | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-limites.test.ts` | Local (Vitest) | E1 | passou |
| C01 Erro temporário | agente | mockado | `codigo/servicos/api-agente/tests/conversations/lookups.test.ts` | Local (Vitest) | E1 | passou |
| C01 Erro temporário | and, ios |  |  |  |  |  |
| C01 Erro temporário | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/cardapio-e-tentativas.test.tsx` | Local (Vitest) | E4 | passou |
| C01 Erro temporário | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E4 | passou |
| C02 Erro que não muda repetindo | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-limites.test.ts` | Local (Vitest) | E1 | passou |
| C02 Erro que não muda repetindo | agente | mockado | `codigo/servicos/api-agente/tests/conversations/lookups.test.ts` | Local (Vitest) | E1 | passou |
| C02 Erro que não muda repetindo | and, ios |  |  |  |  |  |
| C02 Erro que não muda repetindo | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/cardapio-e-tentativas.test.tsx` | Local (Vitest) | E4 | passou |
| C03 A mesma ação duas vezes | agente | — | N/A — a tabela de casos prova este cenário nas telas | — | — | — |
| C03 A mesma ação duas vezes | and, ios |  |  |  |  |  |
| C03 A mesma ação duas vezes | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/cardapio-e-tentativas.test.tsx` | Local (Vitest) | E4 | passou |
| C04 Limite de passos atingido | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-limites.test.ts` | Local (Vitest) | E1 | passou |
| C04 Limite de passos atingido | agente | mockado | `codigo/servicos/api-agente/tests/conversations/lookups.test.ts` | Local (Vitest) | E1 | passou |
| C04 Limite de passos atingido | and, ios |  |  |  |  |  |
| C04 Limite de passos atingido | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/cardapio-e-tentativas.test.tsx` | Local (Vitest) | E4 | passou |
| C04 Limite de passos atingido | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E4 | passou |
| C05 Proposta que não fecha | agente | — | N/A — a tabela de casos prova este cenário nas telas | — | — | — |
| C05 Proposta que não fecha | and, ios |  |  |  |  |  |
| C05 Proposta que não fecha | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/cardapio-e-tentativas.test.tsx` | Local (Vitest) | E4 | passou |
| C05 Proposta que não fecha | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E4 | passou |
| C06 Tentar de novo é um pedido novo | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-limites.test.ts` | Local (Vitest) | E2 | passou |
| C06 Tentar de novo é um pedido novo | agente | mockado | `codigo/servicos/api-agente/tests/conversations/lookups.test.ts` | Local (Vitest) | E2 | passou |
| C06 Tentar de novo é um pedido novo | and, ios |  |  |  |  |  |
| C06 Tentar de novo é um pedido novo | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/cardapio-e-tentativas.test.tsx` | Local (Vitest) | E4 | passou |
| C07 Sem repetição escondida | agente | — | N/A — a tabela de casos prova este cenário nas telas | — | — | — |
| C07 Sem repetição escondida | and, ios |  |  |  |  |  |
| C07 Sem repetição escondida | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/cardapio-e-tentativas.test.tsx` | Local (Vitest) | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-23 | `77b7a0dc` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#428; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E2 | 2026-12-24 | `72c1bdf62` | Local (Vitest: api-agente 484) | passou | PR titsch-guilherme/my-family-pal#559; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E3 | 2026-12-24 | `72031b5d` | Local Linux (nuvem): Vitest (web-app: assistant 134) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#587; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E4 | 2026-12-24 | `f08f782d7` | Local Linux (nuvem): Vitest (web-app: assistant 146) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#587; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |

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
