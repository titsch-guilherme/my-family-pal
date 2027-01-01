---
id: VAL-RF-IA-CONVERSA-009
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario]
afeta: [api-agente, app-android, app-ios, web-app]
rf: RF-IA-CONVERSA-009
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-IA-CONVERSA-009 Histórico de conversas

Requisito: [RF-IA-CONVERSA-009](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-009--histórico-de-conversas-decidido-em-2026-12-07-pq-039) · capacidade `conversacao` · matriz: [RF-IA-CONVERSA-009](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-CONVERSA-009` | `68cabb9ff29d7dbd` | — |
| Cenário | `Lista de conversas` | `58b5e6daf66ce16f` | — |
| Cenário | `Histórico privado` | `a021747d00ea9881` | — |
| Cenário | `Retomar uma conversa` | `d44e0d652121afd7` | — |
| Cenário | `Nova conversa` | `3b1d17ddfaba8a1b` | — |
| Cenário | `Apagar uma conversa` | `6b54205534c6ee8a` | — |
| Cenário | `Apagar todas as conversas` | `79c92b103d0bc08b` | — |
| Cenário | `Retenção` | `923a0fb7ebbd626b` | — |
| RN | `RN-IA-CONVERSA-010` | `09c6925c0e6f7070` | — |
| RN | `RN-IA-CONVERSA-012` | `f378bb0f316ec9cb` | — |
| Contrato | `codigo/contratos/agent/commands/DeleteAllConversations.v1.json` | `276bb02d600f27a3` | — |
| Contrato | `codigo/contratos/agent/commands/DeleteConversation.v1.json` | `61b4bff585f360e2` | — |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `6081e6d66b13e00f` | — |
| Contrato | `codigo/contratos/agent/queries/ListConversations.v1.json` | `824af32d7973bf2e` | — |
| Tela | `assistente-ia/Assistente` | `4eeb0ef75f061d51` | — |
| Tela | `assistente-ia/HistoricoConversas` | `bc492838e9762d33` | — |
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
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `ProposalCard` | `13e998fd1685dcf7` | — |
| Componente | `RestTimer` | `863e1849bde4e57a` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `StatGroup` | `cc5cce7564c42049` | — |
| Componente | `StepProgress` | `31f512198ce7e7a4` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Componente | `ViewCard` | `afaced133da0ed21` | — |
| Componente | `WorkoutCoach` | `9185ee181e1e1f1e` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-CONVERSA-009` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Lista de conversas | agente | unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-009.test.ts` | Local (Vitest) | E1 | passou |
| C01 Lista de conversas | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ConversationsTest.kt` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C01 Lista de conversas | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C01 Lista de conversas | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/05-historico-desfazer-e-avaliar.yaml` | dev | E4 | passou |
| C01 Lista de conversas | ios |  |  |  |  |  |
| C01 Lista de conversas | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Lista de conversas | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C02 Histórico privado | agente | unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-009.test.ts` | Local (Vitest) | E1 | passou |
| C02 Histórico privado | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ConversationsTest.kt` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C02 Histórico privado | ios |  |  |  |  |  |
| C02 Histórico privado | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Histórico privado | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C03 Retomar uma conversa | agente | unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-009.test.ts` | Local (Vitest) | E1 | passou |
| C03 Retomar uma conversa | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ConversationsTest.kt` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C03 Retomar uma conversa | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/05-historico-desfazer-e-avaliar.yaml` | dev | E4 | passou |
| C03 Retomar uma conversa | ios |  |  |  |  |  |
| C03 Retomar uma conversa | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Retomar uma conversa | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C04 Nova conversa | agente | — | N/A — começar uma conversa vazia é estado da tela; o serviço só cria a conversa no primeiro pedido | — | — | — |
| C04 Nova conversa | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ConversationsTest.kt` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C04 Nova conversa | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/05-historico-desfazer-e-avaliar.yaml` | dev | E4 | passou |
| C04 Nova conversa | ios |  |  |  |  |  |
| C04 Nova conversa | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Nova conversa | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C05 Apagar uma conversa | agente | unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-009.test.ts` | Local (Vitest) | E1 | passou |
| C05 Apagar uma conversa | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ConversationsTest.kt` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C05 Apagar uma conversa | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C05 Apagar uma conversa | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/05-historico-desfazer-e-avaliar.yaml` | dev | E4 | passou |
| C05 Apagar uma conversa | ios |  |  |  |  |  |
| C05 Apagar uma conversa | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Apagar uma conversa | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C06 Apagar todas as conversas | agente | unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-009.test.ts` | Local (Vitest) | E1 | passou |
| C06 Apagar todas as conversas | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ConversationsTest.kt` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C06 Apagar todas as conversas | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C06 Apagar todas as conversas | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/05-historico-desfazer-e-avaliar.yaml` | dev | E4 | passou |
| C06 Apagar todas as conversas | ios |  |  |  |  |  |
| C06 Apagar todas as conversas | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C06 Apagar todas as conversas | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C07 Retenção | agente | unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-009.test.ts` | Local (Vitest) | E1 | passou |
| C07 Retenção | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ConversationsTest.kt` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C07 Retenção | ios |  |  |  |  |  |
| C07 Retenção | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C07 Retenção | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-23 | `7a37778b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#415; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E2 | 2026-12-24 | `88ec04b5` | Local Linux (nuvem): Vitest (web-app: assistant 65) e capturas no Chromium | passou | branch `claude/assistente-telas`; PR titsch-guilherme/my-family-pal#478; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E3 | 2027-01-01 | `3a14bccf2a` | Local (JVM, Gradle, nuvem) | passou | PR do histórico e do "Desfazer" do assistente no Android: suíte do app em dev, prod e mock, Lint e `verifyArchitecture` sem falha; capturas das telas em 95% ou mais |
| E4 | 2027-01-01 | `3cc5eff05b` | dev | passou | PR titsch-guilherme/my-family-pal#1176; jornada 04/05 do Android no emulador, com o app de dev desse commit |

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
