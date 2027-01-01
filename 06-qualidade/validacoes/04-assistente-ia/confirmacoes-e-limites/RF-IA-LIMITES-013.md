---
id: VAL-RF-IA-LIMITES-013
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario]
afeta: [api-agente, app-android, app-ios, web-app]
rf: RF-IA-LIMITES-013
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-IA-LIMITES-013 Tela "Ações do assistente"

Requisito: [RF-IA-LIMITES-013](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario/README.md#rf-ia-limites-013--tela-ações-do-assistente) · capacidade `confirmacoes-e-limites` · matriz: [RF-IA-LIMITES-013](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-LIMITES-013` | `83192814a945ac36` | — |
| Cenário | `Minhas ações` | `3482dabbb2dd6470` | — |
| Cenário | `Resultado de cada ação` | `c621eea686c6d9bd` | — |
| Cenário | `Ações sobre os dependentes` | `d0cb609ec592e1c6` | — |
| Cenário | `Outro adulto não vê` | `bfd9888b0593d72e` | — |
| Cenário | `Sem valores de saúde` | `e4ed69d2de7873e9` | — |
| Cenário | `Nenhuma ação` | `00778cc743290492` | — |
| Cenário | `Período` | `c344923c8011e07b` | — |
| Cenário | `Pergunta por conversa` | `f6f568eb9332ebc0` | — |
| RN | `RN-IA-LIMITES-015` | `28b2aa4a9231bffe` | — |
| Contrato | `codigo/contratos/agent/queries/ListMyAssistantActions.v1.json` | `465dea118f2ecddd` | — |
| Tela | `assistente-ia/AcoesDoAssistente` | `78ea27b0aeeaa4f2` | — |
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
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-LIMITES-013` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Minhas ações | agente | — | N/A — sem caso na tabela do RF; a regra da consulta está coberta em `rf-ia-acoes.test.ts` | — | — | — |
| C01 Minhas ações | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ConversationsTest.kt` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C01 Minhas ações | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C01 Minhas ações | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/05-historico-desfazer-e-avaliar.yaml` | dev | E5 | passou |
| C01 Minhas ações | ios |  |  |  |  |  |
| C01 Minhas ações | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Minhas ações | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C02 Resultado de cada ação | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-acoes.test.ts` | Local (Vitest) | E1 | passou |
| C02 Resultado de cada ação | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ConversationsTest.kt` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C02 Resultado de cada ação | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C02 Resultado de cada ação | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/05-historico-desfazer-e-avaliar.yaml` | dev | E5 | passou |
| C02 Resultado de cada ação | ios |  |  |  |  |  |
| C02 Resultado de cada ação | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Resultado de cada ação | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C03 Ações sobre os dependentes | agente | — | N/A — sem caso na tabela do RF; a regra da consulta está coberta em `rf-ia-acoes.test.ts` | — | — | — |
| C03 Ações sobre os dependentes | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ConversationsTest.kt` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C03 Ações sobre os dependentes | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C03 Ações sobre os dependentes | ios |  |  |  |  |  |
| C03 Ações sobre os dependentes | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Ações sobre os dependentes | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C04 Outro adulto não vê | agente | — | N/A — comportamento do modelo, observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Outro adulto não vê | and | — | N/A — comportamento do modelo, observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Outro adulto não vê | ios | — | N/A — comportamento do modelo, observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Outro adulto não vê | web | — | N/A — comportamento do modelo, observado em uso por telemetria (ADR-0053) | — | — | — |
| C05 Sem valores de saúde | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-acoes.test.ts` | Local (Vitest) | E1 | passou |
| C05 Sem valores de saúde | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ConversationsTest.kt` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C05 Sem valores de saúde | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/05-historico-desfazer-e-avaliar.yaml` | dev | E5 | passou |
| C05 Sem valores de saúde | ios |  |  |  |  |  |
| C05 Sem valores de saúde | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Sem valores de saúde | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C06 Nenhuma ação | agente | — | N/A — sem caso na tabela do RF; a regra da consulta está coberta em `rf-ia-acoes.test.ts` | — | — | — |
| C06 Nenhuma ação | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ConversationsTest.kt` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C06 Nenhuma ação | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C06 Nenhuma ação | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/05-historico-desfazer-e-avaliar.yaml` | dev | E5 | passou |
| C06 Nenhuma ação | ios |  |  |  |  |  |
| C06 Nenhuma ação | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C06 Nenhuma ação | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C07 Período | agente | — | N/A — sem caso na tabela do RF; a regra da consulta está coberta em `rf-ia-acoes.test.ts` | — | — | — |
| C07 Período | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ConversationsTest.kt` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C07 Período | ios |  |  |  |  |  |
| C07 Período | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C07 Período | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C08 Pergunta por conversa | agente | — | N/A — comportamento do modelo, observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Pergunta por conversa | and | — | N/A — comportamento do modelo, observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Pergunta por conversa | ios | — | N/A — comportamento do modelo, observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Pergunta por conversa | web | — | N/A — comportamento do modelo, observado em uso por telemetria (ADR-0053) | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-23 | `71a74ad4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#456; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E2 | 2026-12-24 | `88ec04b5` | Local Linux (nuvem): Vitest (web-app: assistant 65) e capturas no Chromium | passou | branch `claude/assistente-telas`; PR titsch-guilherme/my-family-pal#478; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E3 | 2027-01-01 | `3a14bccf2a` | Local (JVM, Gradle, nuvem) | passou | PR do histórico e do "Desfazer" do assistente no Android: suíte do app em dev, prod e mock, Lint e `verifyArchitecture` sem falha; capturas das telas em 95% ou mais |
| E4 | 2027-01-01 | `58b00cd97c` | Local (JVM, Gradle, nuvem) | passou | [PR 1176](https://github.com/titsch-guilherme/my-family-pal/pull/1176): o botão do cartão que leva às ações diz "Ver todas as ações", com teste e a captura `assistente-acoes-do-dia` |
| E5 | 2027-01-01 | `3cc5eff05b` | dev | passou | PR titsch-guilherme/my-family-pal#1176; jornada 04/05 do Android no emulador, com o app de dev desse commit |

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
