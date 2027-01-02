---
id: VAL-RF-IA-TREINO-007
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/historias-de-usuario]
afeta: [servico-saude, api-agente, app-android, app-ios, web-app]
rf: RF-IA-TREINO-007
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-IA-TREINO-007 Concluir ou descartar o treino

Requisito: [RF-IA-TREINO-007](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/historias-de-usuario/README.md#rf-ia-treino-007--concluir-ou-descartar-o-treino) · capacidade `acompanhamento-de-treino` · matriz: [RF-IA-TREINO-007](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-TREINO-007` | `64f1c0e6084b42fc` | — |
| Cenário | `Todas as séries feitas` | `5d74f8ca1a5bded9` | — |
| Cenário | `Concluir pelo painel` | `2a9d9bbc03817bb5` | — |
| Cenário | `Concluir com séries por fazer` | `8e4655ccf062b1df` | — |
| Cenário | `Descartar` | `d1a1f0fa2a3d09ef` | — |
| Cenário | `Sem conexão ao concluir` | `293c8c2dcde2a985` | — |
| Cenário | `Opções de atualizar o treino` | `528917e4d34fb077` | — |
| RN | `RN-IA-TREINO-012` | `8388e10a3358b53f` | — |
| RN | `RN-IA-TREINO-013` | `7321457b09fb5641` | — |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `6081e6d66b13e00f` | — |
| Contrato | `codigo/contratos/agent/commands/ResolvePendingAction.v1.json` | `774efa688466f33a` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-TREINO-007` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Todas as séries feitas | sau | unitário | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E1 | passou |
| C01 Todas as séries feitas | agente | unitário | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E1 | passou |
| C01 Todas as séries feitas | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/SessionOnDeviceTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Todas as séries feitas | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/WorkoutModeTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Todas as séries feitas | and | unitário (JVM) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionRulesUnitTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Todas as séries feitas | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C01 Todas as séries feitas | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/04-modo-treino.yaml` | dev | E8 | passou |
| C01 Todas as séries feitas | ios |  |  |  |  |  |
| C01 Todas as séries feitas | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/treino.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Todas as séries feitas | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C02 Concluir pelo painel | sau | unitário | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E1 | passou |
| C02 Concluir pelo painel | agente | unitário | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E1 | passou |
| C02 Concluir pelo painel | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/SessionOnDeviceTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Concluir pelo painel | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/WorkoutModeTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Concluir pelo painel | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C02 Concluir pelo painel | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/04-modo-treino.yaml` | dev | E8 | passou |
| C02 Concluir pelo painel | ios |  |  |  |  |  |
| C02 Concluir pelo painel | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/treino.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Concluir pelo painel | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C03 Concluir com séries por fazer | sau | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C03 Concluir com séries por fazer | agente | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C03 Concluir com séries por fazer | and | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C03 Concluir com séries por fazer | ios | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C03 Concluir com séries por fazer | web | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C04 Descartar | sau | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C04 Descartar | agente | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C04 Descartar | and | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C04 Descartar | ios | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C04 Descartar | web | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C05 Sem conexão ao concluir | sau | — | N/A — a história só pede teste nos apps | — | — | — |
| C05 Sem conexão ao concluir | agente | — | N/A — a história só pede teste nos apps | — | — | — |
| C05 Sem conexão ao concluir | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/SessionOnDeviceTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C05 Sem conexão ao concluir | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/WorkoutModeTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C05 Sem conexão ao concluir | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C05 Sem conexão ao concluir | ios |  |  |  |  |  |
| C05 Sem conexão ao concluir | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/treino.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Sem conexão ao concluir | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C06 Opções de atualizar o treino | sau | — | N/A — a história só pede teste nos apps | — | — | — |
| C06 Opções de atualizar o treino | agente | — | N/A — a história só pede teste nos apps | — | — | — |
| C06 Opções de atualizar o treino | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/WorkoutModeTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C06 Opções de atualizar o treino | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C06 Opções de atualizar o treino | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/07-modo-treino-dois-exercicios.yaml` | dev | E7 | passou |
| C06 Opções de atualizar o treino | ios |  |  |  |  |  |
| C06 Opções de atualizar o treino | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/treino.test.tsx` | Local (Vitest) | E2 | passou |
| C06 Opções de atualizar o treino | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `f6665a10` | Local Linux (nuvem): Vitest do `api-agente` com o `servico-saude` real em memória | passou | PR titsch-guilherme/my-family-pal#509 |
| E2 | 2026-12-24 | `c1aa1aaa` | Local Linux (nuvem): Vitest (web-app: assistant 156, ui-web 126) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#520; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E3 | 2026-12-31 | `917ea05ce1` | Local Linux (nuvem): Gradle, suíte JVM do app Android (4.822 testes) e capturas do Roborazzi | passou | PR titsch-guilherme/my-family-pal#1123; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E4 | 2027-01-01 | `edffed3e48` | dev | passou | PR titsch-guilherme/my-family-pal#1123; jornada 04/04 do Android no emulador, com o app de dev desse commit |
| E5 | 2027-01-01 | `e387d19292` | dev | passou | PR titsch-guilherme/my-family-pal#1211; jornada 04/07 do Android no emulador, com o app de dev desse commit |
| E6 | 2027-01-01 | `b1677bb546` | dev | passou | PR titsch-guilherme/my-family-pal#1245; jornadas 04/04, 04/07 do Android no emulador, com o app de dev desse commit. O serviço de dev passou de `8352dc86df` para `da59c24960` durante a rodada; os dois têm o #1242 |
| E7 | 2027-01-01 | `0f973c4495` | dev | passou | PR titsch-guilherme/my-family-pal#1245; jornadas 04/04, 04/07 do Android no emulador, com o app de dev desse commit, que já tem a mudança da tela de treino do #1238; serviço de dev em `da59c24960` |
| E8 | 2027-01-02 | `c9189f5700` | dev | passou | PR titsch-guilherme/my-family-pal#1312; jornada 04/04 do Android no emulador, com o app de dev desse commit, que manda ao serviço se a série do painel já foi feita; serviço de dev com o #1307 |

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

O teste do `api-agente` roda com o `servico-saude` real em memória: a mesma execução cobre os dois.
