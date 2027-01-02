---
id: VAL-RF-IA-CONVERSA-017
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario]
afeta: [api-agente, app-android, web-app]
rf: RF-IA-CONVERSA-017
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-IA-CONVERSA-017 Avaliar a resposta

Requisito: [RF-IA-CONVERSA-017](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-017--avaliar-a-resposta) · capacidade `conversacao` · matriz: [RF-IA-CONVERSA-017](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-CONVERSA-017` | `fca861817c13193c` | — |
| Cenário | `Avaliar` | `7e0809633ce881e8` | — |
| Cenário | `Não ajudou` | `79b012cd6212274e` | — |
| Cenário | `Sem enviar a conversa` | `2c599b7e0228a04b` | — |
| Cenário | `Trocar ou retirar` | `80deb74413b3a591` | — |
| Cenário | `Sem obrigação` | `4f0e08a449d36dad` | — |
| RN | `RN-IA-CONVERSA-022` | `ea768ca97593ed91` | — |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `6081e6d66b13e00f` | — |
| Contrato | `codigo/contratos/agent/commands/RateAssistantMessage.v1.json` | `bcd2580ff0e01c52` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-CONVERSA-017` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Avaliar | agente | — | N/A — a tabela de casos prova este cenário nas telas | — | — | — |
| C01 Avaliar | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/UndoAndFeedbackTest.kt` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C01 Avaliar | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C01 Avaliar | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/05-historico-desfazer-e-avaliar.yaml` | dev | E4 | passou |
| C01 Avaliar | ios |  |  |  |  |  |
| C01 Avaliar | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/escolha-e-avaliacao.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Avaliar | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C01 Avaliar | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/04-assistente-ia/07-escolher-e-avaliar.spec.mjs` | dev | E5 | passou |
| C02 Não ajudou | agente | — | N/A — a tabela de casos prova este cenário nas telas | — | — | — |
| C02 Não ajudou | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/UndoAndFeedbackTest.kt` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C02 Não ajudou | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C02 Não ajudou | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/05-historico-desfazer-e-avaliar.yaml` | dev | E4 | passou |
| C02 Não ajudou | ios |  |  |  |  |  |
| C02 Não ajudou | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/escolha-e-avaliacao.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Não ajudou | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C02 Não ajudou | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/04-assistente-ia/07-escolher-e-avaliar.spec.mjs` | dev | E5 | passou |
| C03 Sem enviar a conversa | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-avaliacao.test.ts` | Local (Vitest) | E2 | passou |
| C03 Sem enviar a conversa | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/UndoAndFeedbackTest.kt` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C03 Sem enviar a conversa | ios |  |  |  |  |  |
| C03 Sem enviar a conversa | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/escolha-e-avaliacao.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Sem enviar a conversa | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C03 Sem enviar a conversa | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/04-assistente-ia/07-escolher-e-avaliar.spec.mjs` | dev | E5 | passou |
| C04 Trocar ou retirar | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-avaliacao.test.ts` | Local (Vitest) | E2 | passou |
| C04 Trocar ou retirar | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/UndoAndFeedbackTest.kt` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C04 Trocar ou retirar | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/05-historico-desfazer-e-avaliar.yaml` | dev | E4 | passou |
| C04 Trocar ou retirar | ios |  |  |  |  |  |
| C04 Trocar ou retirar | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/escolha-e-avaliacao.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Trocar ou retirar | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/04-assistente-ia/07-escolher-e-avaliar.spec.mjs` | dev | E5 | passou |
| C05 Sem obrigação | agente | — | N/A — a tabela de casos prova este cenário nas telas | — | — | — |
| C05 Sem obrigação | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/UndoAndFeedbackTest.kt` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C05 Sem obrigação | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/05-historico-desfazer-e-avaliar.yaml` | dev | E4 | passou |
| C05 Sem obrigação | ios |  |  |  |  |  |
| C05 Sem obrigação | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/escolha-e-avaliacao.test.tsx` | Local (Vitest) | E1 | passou |
| C05 Sem obrigação | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/04-assistente-ia/07-escolher-e-avaliar.spec.mjs` | dev | E5 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `ae3d6624` | Local Linux (nuvem): Vitest (web-app: assistant 100, ui-web 120) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#515; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E2 | 2026-12-24 | `6bef9b97` | Local Linux (nuvem): Vitest (api-agente: 494) | passou | PR titsch-guilherme/my-family-pal#555; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E3 | 2027-01-01 | `3a14bccf2a` | Local (JVM, Gradle, nuvem) | passou | PR do histórico e do "Desfazer" do assistente no Android: suíte do app em dev, prod e mock, Lint e `verifyArchitecture` sem falha; capturas das telas em 95% ou mais |
| E4 | 2027-01-01 | `3cc5eff05b` | dev | passou | PR titsch-guilherme/my-family-pal#1176; jornada 04/05 do Android no emulador, com o app de dev desse commit |
| E5 | 2027-01-02 | `541aeff568` | dev | passou | PR titsch-guilherme/my-family-pal#@PR@; jornada 04/07 do site no Chromium, com o site e os serviços de dev em `078d46504c` |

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
