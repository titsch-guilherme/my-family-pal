---
id: VAL-RF-IA-CONVERSA-013
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario]
afeta: [api-agente, app-android, app-ios, web-app]
rf: RF-IA-CONVERSA-013
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-IA-CONVERSA-013 Sem conexão

Requisito: [RF-IA-CONVERSA-013](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-013--sem-conexão) · capacidade `conversacao` · matriz: [RF-IA-CONVERSA-013](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-CONVERSA-013` | `1f943ddbe524d086` | — |
| Cenário | `Abrir sem conexão` | `aef3c9f59983a682` | — |
| Cenário | `Enviar sem conexão` | `9058b73d8dcd9470` | — |
| Cenário | `Conexão cai durante a resposta` | `96e6c1f0f43202d6` | — |
| RN | `RN-IA-CONVERSA-017` | `f7cba5a4827002ac` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-CONVERSA-013` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Abrir sem conexão | agente | — | N/A — a tabela de casos prova este cenário nas telas | — | — | — |
| C01 Abrir sem conexão | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Abrir sem conexão | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C01 Abrir sem conexão | ios |  |  |  |  |  |
| C01 Abrir sem conexão | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/assistente-tela.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Abrir sem conexão | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C02 Enviar sem conexão | agente | — | N/A — a tabela de casos prova este cenário nas telas | — | — | — |
| C02 Enviar sem conexão | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Enviar sem conexão | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C02 Enviar sem conexão | ios |  |  |  |  |  |
| C02 Enviar sem conexão | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/assistente-tela.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Enviar sem conexão | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C03 Conexão cai durante a resposta | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-conversa.test.ts` | Local (Vitest) | E1 | passou |
| C03 Conexão cai durante a resposta | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C03 Conexão cai durante a resposta | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C03 Conexão cai durante a resposta | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/08-cardapio-espera-e-conexao.yaml` | dev | E4 | passou |
| C03 Conexão cai durante a resposta | ios |  |  |  |  |  |
| C03 Conexão cai durante a resposta | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/assistente-tela.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Conexão cai durante a resposta | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |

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
