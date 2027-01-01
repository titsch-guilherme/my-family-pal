---
id: VAL-RF-IA-CONVERSA-006
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario]
afeta: [api-agente, app-android, app-ios, web-app]
rf: RF-IA-CONVERSA-006
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-IA-CONVERSA-006 Sugestões iniciais conforme permissões

Requisito: [RF-IA-CONVERSA-006](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-006--sugestões-iniciais-conforme-permissões) · capacidade `conversacao` · matriz: [RF-IA-CONVERSA-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-CONVERSA-006` | `416bfa8d950b5c75` | — |
| Cenário | `Sugestões para administrador` | `382cd158cf5929e0` | — |
| Cenário | `Sugestões para membro` | `8edf27b833bddf88` | — |
| Cenário | `Sugestões para dependente com conta` | `14be942a3dc9e616` | — |
| Cenário | `Tocar em uma sugestão` | `cc58d5ece87a5ef2` | — |
| RN | `RN-IA-CONVERSA-007` | `6807804bf1c3cbb6` | — |
| Contrato | `codigo/contratos/agent/queries/GetAssistantStart.v1.json` | `70fe5addee5e43aa` | — |
| Tela | `assistente-ia/Assistente` | `4eeb0ef75f061d51` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-CONVERSA-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Sugestões para administrador | agente | unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-006.test.ts` | Local (Vitest) | E1 | passou |
| C01 Sugestões para administrador | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Sugestões para administrador | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C01 Sugestões para administrador | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/01-conversar-e-confirmar.yaml` | dev | E4 | passou |
| C01 Sugestões para administrador | ios |  |  |  |  |  |
| C01 Sugestões para administrador | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/assistente-tela.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Sugestões para administrador | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C02 Sugestões para membro | agente | unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-006.test.ts` | Local (Vitest) | E1 | passou |
| C02 Sugestões para membro | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Sugestões para membro | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C02 Sugestões para membro | ios |  |  |  |  |  |
| C02 Sugestões para membro | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/assistente-tela.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Sugestões para membro | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C03 Sugestões para dependente com conta | agente | — | N/A — observado em uso por telemetria (ADR-0053), sem caso neste componente | — | — | — |
| C03 Sugestões para dependente com conta | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C03 Sugestões para dependente com conta | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C03 Sugestões para dependente com conta | ios |  |  |  |  |  |
| C03 Sugestões para dependente com conta | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C04 Tocar em uma sugestão | agente | — | N/A — o toque é dos apps; o envio do pedido é do RF-IA-CONVERSA-002 | — | — | — |
| C04 Tocar em uma sugestão | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C04 Tocar em uma sugestão | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C04 Tocar em uma sugestão | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/01-conversar-e-confirmar.yaml` | dev | E4 | passou |
| C04 Tocar em uma sugestão | ios |  |  |  |  |  |
| C04 Tocar em uma sugestão | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/assistente-tela.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Tocar em uma sugestão | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-23 | `7a37778b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#415; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E2 | 2026-12-24 | `88ec04b5` | Local Linux (nuvem): Vitest (web-app: assistant 65) e capturas no Chromium | passou | branch `claude/assistente-telas`; PR titsch-guilherme/my-family-pal#478; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E3 | 2026-12-31 | `2d31d4e4e1` | Local Linux (nuvem): Gradle, suíte JVM do app Android (4.448 testes) e capturas do Roborazzi | passou | PR titsch-guilherme/my-family-pal#1087; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E4 | 2027-01-01 | `1c7e1c9c3e` | dev | passou | PR titsch-guilherme/my-family-pal#1123; jornada 04/01 do Android no emulador, com o app de dev desse commit |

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
