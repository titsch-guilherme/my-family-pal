---
id: VAL-RF-IA-CONVERSA-016
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario]
afeta: [servico-alimentacao, servico-saude, api-agente, app-android, app-ios, web-app]
rf: RF-IA-CONVERSA-016
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-IA-CONVERSA-016 Cartões de visualização

Requisito: [RF-IA-CONVERSA-016](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-016--cartões-de-visualização) · capacidade `conversacao` · matriz: [RF-IA-CONVERSA-016](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-CONVERSA-016` | `69fa271fa0d32dde` | — |
| Cenário | `Resumo do dia alimentar` | `fd3f9842858762f0` | — |
| Cenário | `Cardápio da semana` | `49d188428367cc5c` | — |
| Cenário | `Treino de hoje` | `672870b60cba6508` | — |
| Cenário | `Evolução de uma medida` | `d4a87297d5092c86` | — |
| Cenário | `Números vêm do serviço` | `2633379b23d0f606` | — |
| Cenário | `Cartão de outro membro` | `ee08d15f0736c384` | — |
| Cenário | `Sem dados` | `be0c9710d1cac29f` | — |
| Cenário | `Consulta sem cartão próprio` | `9de7c02c7eed38be` | — |
| RN | `RN-IA-CONVERSA-021` | `5b19ce85448229cf` | — |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `6081e6d66b13e00f` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-CONVERSA-016` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Resumo do dia alimentar | ali | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Resumo do dia alimentar | sau | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Resumo do dia alimentar | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Resumo do dia alimentar | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Resumo do dia alimentar | ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Resumo do dia alimentar | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Cardápio da semana | ali | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Cardápio da semana | sau | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Cardápio da semana | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Cardápio da semana | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Cardápio da semana | ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Cardápio da semana | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Treino de hoje | ali | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Treino de hoje | sau | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Treino de hoje | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Treino de hoje | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Treino de hoje | ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Treino de hoje | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Evolução de uma medida | ali | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Evolução de uma medida | sau | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Evolução de uma medida | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Evolução de uma medida | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Evolução de uma medida | ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Evolução de uma medida | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C05 Números vêm do serviço | ali | — | N/A — sem caso neste componente (casos de teste do RF) | — | — | — |
| C05 Números vêm do serviço | sau | — | N/A — sem caso neste componente (casos de teste do RF) | — | — | — |
| C05 Números vêm do serviço | agente | — | N/A — sem caso neste componente (casos de teste do RF) | — | — | — |
| C05 Números vêm do serviço | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ViewCardsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C05 Números vêm do serviço | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C05 Números vêm do serviço | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/06-propostas-e-escolhas.yaml` | dev | E5 | passou |
| C05 Números vêm do serviço | ios |  |  |  |  |  |
| C05 Números vêm do serviço | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/cartoes-de-visualizacao.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Números vêm do serviço | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C06 Cartão de outro membro | ali | — | N/A — sem caso neste componente (casos de teste do RF) | — | — | — |
| C06 Cartão de outro membro | sau | — | N/A — sem caso neste componente (casos de teste do RF) | — | — | — |
| C06 Cartão de outro membro | agente | — | N/A — sem caso neste componente (casos de teste do RF) | — | — | — |
| C06 Cartão de outro membro | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ViewCardsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C06 Cartão de outro membro | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C06 Cartão de outro membro | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/06-propostas-e-escolhas.yaml` | dev | E5 | passou |
| C06 Cartão de outro membro | ios |  |  |  |  |  |
| C06 Cartão de outro membro | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/cartoes-de-visualizacao.test.tsx` | Local (Vitest) | E2 | passou |
| C06 Cartão de outro membro | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C07 Sem dados | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ia-conversa-016.test.ts` | Local (Vitest) | E1 | passou |
| C07 Sem dados | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-ia-conversa-016.test.ts` | Local (Vitest) | E1 | passou |
| C07 Sem dados | agente | unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-016.test.ts` | Local (Vitest) | E1 | passou |
| C07 Sem dados | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ViewCardsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C07 Sem dados | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C07 Sem dados | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/01-conversar-e-confirmar.yaml` | dev | E4 | passou |
| C07 Sem dados | ios |  |  |  |  |  |
| C07 Sem dados | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/cartoes-de-visualizacao.test.tsx` | Local (Vitest) | E2 | passou |
| C07 Sem dados | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C08 Consulta sem cartão próprio | ali | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Consulta sem cartão próprio | sau | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Consulta sem cartão próprio | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Consulta sem cartão próprio | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Consulta sem cartão próprio | ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Consulta sem cartão próprio | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `bd72e0db` | Local Linux (nuvem): Vitest (api-agente, servico-alimentacao e servico-saude) | passou | PR titsch-guilherme/my-family-pal#511; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E2 | 2026-12-24 | `ec372411` | Local Linux (nuvem): Vitest (web-app: assistant 111, ui-web 122) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#563; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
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

- Serviço primeiro (DEC-055): o PR 511 trouxe o serviço, o das telas web veio depois, e os apps ficam para o Mac.
- No web, o cartão do cardápio ainda sai sem o número de pessoas (`PQ-1540`).
- Com os serviços reais em memória, `codigo/servicos/api-agente/tests/conversations/view-cards.test.ts` confere os cinco cartões contra o contrato, a faixa do membro, as unidades e o que fica só no texto.
- O guia do exercício corta o que passa dos limites do contrato (`DIV-1540`). O que não vira cartão está na `DEC-1540`.
