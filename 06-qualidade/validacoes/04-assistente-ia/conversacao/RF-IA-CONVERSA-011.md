---
id: VAL-RF-IA-CONVERSA-011
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario]
afeta: [api-agente, app-android, app-ios, web-app]
rf: RF-IA-CONVERSA-011
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-IA-CONVERSA-011 Resposta em tempo real, com opção de parar

Requisito: [RF-IA-CONVERSA-011](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-011--resposta-em-tempo-real-com-opção-de-parar) · capacidade `conversacao` · matriz: [RF-IA-CONVERSA-011](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-CONVERSA-011` | `f8880e431f37d013` | — |
| Cenário | `Pensando` | `ddfdb9f8c83ec9cf` | — |
| Cenário | `Consultando e salvando` | `a0587ad2e26686e2` | — |
| Cenário | `Texto chegando` | `81ea5e9db7f2f537` | — |
| Cenário | `Parar a resposta` | `1be7c47922ece5d1` | — |
| Cenário | `Parar não desfaz o que já foi feito` | `60470d6707b3d3fd` | — |
| Cenário | `Um pedido de cada vez` | `97ff01252dcdec0f` | — |
| Cenário | `Leitor de tela` | `601a052dd85318f0` | — |
| RN | `RN-IA-CONVERSA-013` | `410e75be9f0ad1c4` | — |
| RN | `RN-IA-CONVERSA-014` | `4b6d6740643ba68f` | — |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `6081e6d66b13e00f` | — |
| Contrato | `codigo/contratos/agent/commands/SendMessage.v1.json` | `e8af92d60ec628d3` | — |
| Contrato | `codigo/contratos/agent/commands/StopResponse.v1.json` | `e86d446e6fd4da39` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-CONVERSA-011` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Pensando | agente | — | N/A — a tabela de casos prova este cenário nas telas | — | — | — |
| C01 Pensando | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Pensando | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C01 Pensando | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/08-cardapio-espera-e-conexao.yaml` | dev | E5 | passou |
| C01 Pensando | ios |  |  |  |  |  |
| C01 Pensando | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/assistente-tela.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Pensando | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C02 Consultando e salvando | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-conversa.test.ts` | Local (Vitest) | E1 | passou |
| C02 Consultando e salvando | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Consultando e salvando | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C02 Consultando e salvando | ios |  |  |  |  |  |
| C02 Consultando e salvando | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/assistente-tela.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Consultando e salvando | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C02 Consultando e salvando | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/04-assistente-ia/07-escolher-e-avaliar.spec.mjs` | dev | E7 | passou |
| C03 Texto chegando | agente | — | N/A — a tabela de casos prova este cenário nas telas | — | — | — |
| C03 Texto chegando | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C03 Texto chegando | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C03 Texto chegando | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/08-cardapio-espera-e-conexao.yaml` | dev | E5 | passou |
| C03 Texto chegando | ios |  |  |  |  |  |
| C03 Texto chegando | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/assistente-tela.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Texto chegando | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C04 Parar a resposta | agente | — | N/A — a tabela de casos prova este cenário nas telas | — | — | — |
| C04 Parar a resposta | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C04 Parar a resposta | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C04 Parar a resposta | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/01-conversar-e-confirmar.yaml` | dev | E4 | passou |
| C04 Parar a resposta | ios |  |  |  |  |  |
| C04 Parar a resposta | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/assistente-tela.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Parar a resposta | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C05 Parar não desfaz o que já foi feito | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C05 Parar não desfaz o que já foi feito | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C05 Parar não desfaz o que já foi feito | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C05 Parar não desfaz o que já foi feito | ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C05 Parar não desfaz o que já foi feito | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C06 Um pedido de cada vez | agente | — | N/A — a tabela de casos prova este cenário nas telas | — | — | — |
| C06 Um pedido de cada vez | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C06 Um pedido de cada vez | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/06-propostas-e-escolhas.yaml` | dev | E6 | passou |
| C06 Um pedido de cada vez | ios |  |  |  |  |  |
| C06 Um pedido de cada vez | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/assistente-tela.test.tsx` | Local (Vitest) | E2 | passou |
| C07 Leitor de tela | agente | — | N/A — a tabela de casos prova este cenário nas telas | — | — | — |
| C07 Leitor de tela | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/AssistantScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C07 Leitor de tela | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C07 Leitor de tela | ios |  |  |  |  |  |
| C07 Leitor de tela | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/assistente-tela.test.tsx` | Local (Vitest) | E2 | passou |
| C07 Leitor de tela | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-23 | `77b7a0dc` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#428; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E2 | 2026-12-24 | `88ec04b5` | Local Linux (nuvem): Vitest (web-app: assistant 65) e capturas no Chromium | passou | branch `claude/assistente-telas`; PR titsch-guilherme/my-family-pal#478; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E3 | 2026-12-31 | `2d31d4e4e1` | Local Linux (nuvem): Gradle, suíte JVM do app Android (4.448 testes) e capturas do Roborazzi | passou | PR titsch-guilherme/my-family-pal#1087; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E4 | 2027-01-01 | `1c7e1c9c3e` | dev | passou | PR titsch-guilherme/my-family-pal#1123; jornada 04/01 do Android no emulador, com o app de dev desse commit |
| E5 | 2027-01-01 | `995bd1ce8d` | dev | passou | PR titsch-guilherme/my-family-pal#1211; jornada 04/08 do Android no emulador, com o app de dev desse commit, o lote dos PRs 1219 e 1211 |
| E6 | 2027-01-01 | `c4aa845d06` | dev | passou | PR titsch-guilherme/my-family-pal#1211; jornada 04/06 do Android no emulador, com o app de dev desse commit |
| E7 | 2027-01-02 | `f9adaacca8` | dev | passou | PR titsch-guilherme/my-family-pal#1321; jornada 04/07 do site no Chromium, com o site e os serviços de dev em `078d46504c` |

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
