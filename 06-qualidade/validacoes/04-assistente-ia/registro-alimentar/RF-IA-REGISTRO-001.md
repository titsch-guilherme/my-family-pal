---
id: VAL-RF-IA-REGISTRO-001
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/registro-alimentar/historias-de-usuario]
afeta: []
rf: RF-IA-REGISTRO-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-IA-REGISTRO-001 Registrar uma refeição a partir de uma descrição livre

Requisito: [RF-IA-REGISTRO-001](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/registro-alimentar/historias-de-usuario/README.md#rf-ia-registro-001--registrar-uma-refeição-a-partir-de-uma-descrição-livre) · capacidade `registro-alimentar` · matriz: [RF-IA-REGISTRO-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-REGISTRO-001` | `d0171365386b7a96` | — |
| Cenário | `Descrição com medidas` | `74ece525371e5336` | — |
| Cenário | `Nada registrado sem o toque` | `546940c872ccc731` | — |
| Cenário | `Registrar` | `5243c85a6c690661` | — |
| Cenário | `Valores vêm do catálogo` | `c97f126f74ad6076` | — |
| Cenário | `Quantidade não dita` | `c50fd7a0fb37cfd6` | — |
| Cenário | `Alimento não encontrado` | `c1037e37c28ff421` | — |
| Cenário | `Ambiguidade` | `396b3ffd39c98a6f` | — |
| Cenário | `Comi o planejado` | `1866a78c677c42dd` | — |
| Cenário | `Para o dependente` | `3218e606c8159261` | — |
| Cenário | `Aviso de restrição` | `369d099818de8d53` | — |
| Cenário | `Dia futuro` | `6d3ef82582088dab` | — |
| Cenário | `Dependente com conta` | `3a19d3f238eda268` | — |
| Cenário | `Tudo ou nada` | `e42b3dbeeea2becd` | — |
| RN | `RN-IA-REGISTRO-001` | `b43b3a10051ff3ec` | — |
| RN | `RN-IA-REGISTRO-002` | `477ff4937a136f96` | — |
| RN | `RN-IA-REGISTRO-003` | `090728108623ef27` | — |
| RN | `RN-IA-REGISTRO-004` | `b0e7bdd0fccc64ba` | — |
| RN | `RN-IA-REGISTRO-005` | `2c3a5c7454577f38` | — |
| RN | `RN-IA-REGISTRO-006` | `79768ffc9d309976` | — |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `6081e6d66b13e00f` | — |
| Contrato | `codigo/contratos/nutrition/commands/LogFood.v1.json` | `f8bab0cf0a46df0a` | — |
| Contrato | `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` | `9112ddfd34b7ff75` | — |
| Contrato | `codigo/contratos/agent/commands/ResolvePendingAction.v1.json` | `774efa688466f33a` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-REGISTRO-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Descrição com medidas | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Descrição com medidas | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Descrição com medidas | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Nada registrado sem o toque | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/DecisionCardsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Nada registrado sem o toque | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C02 Nada registrado sem o toque | ios |  |  |  |  |  |
| C02 Nada registrado sem o toque | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/propostas.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Nada registrado sem o toque | agente | mockado | `codigo/servicos/api-agente/tests/conversations/meal-proposal.test.ts` | Local (Vitest) | E1 | passou |
| C03 Registrar | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-propostas.test.ts` | Local (Vitest) | E1 | passou |
| C03 Registrar | agente | mockado | `codigo/servicos/api-agente/tests/conversations/meal-proposal.test.ts` | Local (Vitest) | E1 | passou |
| C03 Registrar | ali |  |  |  |  |  |
| C03 Registrar | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/DecisionCardsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C03 Registrar | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C03 Registrar | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/06-propostas-e-escolhas.yaml` | dev | E4 | passou |
| C03 Registrar | ios |  |  |  |  |  |
| C03 Registrar | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/propostas.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Registrar | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C04 Valores vêm do catálogo | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Valores vêm do catálogo | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Valores vêm do catálogo | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C05 Quantidade não dita | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C05 Quantidade não dita | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C05 Quantidade não dita | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C06 Alimento não encontrado | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C06 Alimento não encontrado | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C06 Alimento não encontrado | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C07 Ambiguidade | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C07 Ambiguidade | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C07 Ambiguidade | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Comi o planejado | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Comi o planejado | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Comi o planejado | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C09 Para o dependente | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C09 Para o dependente | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C09 Para o dependente | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C10 Aviso de restrição | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C10 Aviso de restrição | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C10 Aviso de restrição | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C11 Dia futuro | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C11 Dia futuro | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C11 Dia futuro | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C12 Dependente com conta | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C12 Dependente com conta | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C12 Dependente com conta | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C13 Tudo ou nada | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-propostas.test.ts` | Local (Vitest) | E1 | passou |
| C13 Tudo ou nada | agente | mockado | `codigo/servicos/api-agente/tests/conversations/meal-proposal.test.ts` | Local (Vitest) | E1 | passou |
| C13 Tudo ou nada | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/DecisionCardsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C13 Tudo ou nada | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C13 Tudo ou nada | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `3e390c12` | Local Linux (nuvem): Vitest (api-agente: 396) | passou | PR titsch-guilherme/my-family-pal#524; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E2 | 2026-12-24 | `ae3d6624` | Local Linux (nuvem): Vitest (web-app: assistant 100, ui-web 120) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#515; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E3 | 2026-12-31 | `917ea05ce1` | Local Linux (nuvem): Gradle, suíte JVM do app Android (4.822 testes) e capturas do Roborazzi | passou | PR titsch-guilherme/my-family-pal#1123; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E4 | 2027-01-01 | `c4aa845d06` | dev | passou | PR titsch-guilherme/my-family-pal#1211; jornada 04/06 do Android no emulador, com o app de dev desse commit |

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
