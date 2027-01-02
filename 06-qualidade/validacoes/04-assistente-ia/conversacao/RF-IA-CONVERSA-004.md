---
id: VAL-RF-IA-CONVERSA-004
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario]
afeta: [api-agente, web-app]
rf: RF-IA-CONVERSA-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-IA-CONVERSA-004 Referência a membros por nome e desambiguação

Requisito: [RF-IA-CONVERSA-004](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-004--referência-a-membros-por-nome-e-desambiguação) · capacidade `conversacao` · matriz: [RF-IA-CONVERSA-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-CONVERSA-004` | `84fe5c53dbe4b1a1` | — |
| Cenário | `Nome único` | `7f3f96795882316a` | — |
| Cenário | `Nome ambíguo` | `bb5ce2b564f4e122` | — |
| Cenário | `Escolha por botão` | `c877812f134a59aa` | — |
| Cenário | `Nome inexistente` | `193fff467cc94693` | — |
| RN | `RN-IA-CONVERSA-005` | `2f0960e0c6d5fd29` | — |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `6081e6d66b13e00f` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-CONVERSA-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Nome único | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Nome único | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Nome único | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Nome ambíguo | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Nome ambíguo | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Nome ambíguo | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Escolha por botão | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-escolha.test.ts` | Local (Vitest) | E2 | passou |
| C03 Escolha por botão | agente | mockado | `codigo/servicos/api-agente/tests/conversations/choices.test.ts` | Local (Vitest) | E2 | passou |
| C03 Escolha por botão | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/DecisionCardsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C03 Escolha por botão | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C03 Escolha por botão | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/06-propostas-e-escolhas.yaml` | dev | E4 | passou |
| C03 Escolha por botão | ios |  |  |  |  |  |
| C03 Escolha por botão | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/escolha-e-avaliacao.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Escolha por botão | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C03 Escolha por botão | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/04-assistente-ia/07-escolher-e-avaliar.spec.mjs` | dev | E5 | passou |
| C04 Nome inexistente | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Nome inexistente | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Nome inexistente | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `ae3d6624` | Local Linux (nuvem): Vitest (web-app: assistant 100, ui-web 120) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#515; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E2 | 2026-12-24 | `6bef9b97` | Local Linux (nuvem): Vitest (api-agente: 494) | passou | PR titsch-guilherme/my-family-pal#555; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E3 | 2026-12-31 | `917ea05ce1` | Local Linux (nuvem): Gradle, suíte JVM do app Android (4.822 testes) e capturas do Roborazzi | passou | PR titsch-guilherme/my-family-pal#1123; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E4 | 2027-01-01 | `c4aa845d06` | dev | passou | PR titsch-guilherme/my-family-pal#1211; jornada 04/06 do Android no emulador, com o app de dev desse commit |
| E5 | 2027-01-02 | `f9adaacca8` | dev | passou | PR titsch-guilherme/my-family-pal#1321; jornada 04/07 do site no Chromium, com o site e os serviços de dev em `078d46504c` |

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
