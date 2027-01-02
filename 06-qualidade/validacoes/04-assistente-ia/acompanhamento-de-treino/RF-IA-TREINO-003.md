---
id: VAL-RF-IA-TREINO-003
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/historias-de-usuario]
afeta: [servico-saude, api-agente, app-android, app-ios, web-app]
rf: RF-IA-TREINO-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-IA-TREINO-003 Registrar a série por toque, por fala ou por texto

Requisito: [RF-IA-TREINO-003](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/historias-de-usuario/README.md#rf-ia-treino-003--registrar-a-série-por-toque-por-fala-ou-por-texto) · capacidade `acompanhamento-de-treino` · matriz: [RF-IA-TREINO-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-TREINO-003` | `9689a16704e1b017` | — |
| Cenário | `Um toque` | `ab06e52b2066e87e` | — |
| Cenário | `Ajustar antes de registrar` | `1593aae836927b96` | — |
| Cenário | `Por fala ou texto` | `59ea2f2c573a1efa` | — |
| Cenário | `Valor que falta` | `f29a0ab50e693cc7` | — |
| Cenário | `Sem sessão em andamento` | `97ead07d6b5e20d2` | — |
| Cenário | `Fora dos limites` | `944323c2230f001f` | — |
| Cenário | `Desfazer` | `878bcc6bf3178e2f` | — |
| Cenário | `O toque não chama o modelo` | `2c864bde37f0b21d` | — |
| Cenário | `O treino mudou enquanto o assistente respondia` | `67525d060bd1c468` | — |
| RN | `RN-IA-TREINO-005` | `41cb8111ddbe8578` | — |
| RN | `RN-IA-TREINO-006` | `af290976049f3be6` | — |
| RN | `RN-IA-TREINO-007` | `88626607f9a60039` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-TREINO-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Um toque | sau | unitário | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E1 | passou |
| C01 Um toque | agente | unitário | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E1 | passou |
| C01 Um toque | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/SessionOnDeviceTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Um toque | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/WorkoutModeTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Um toque | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C01 Um toque | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/04-modo-treino.yaml` | dev | E8 | passou |
| C01 Um toque | ios |  |  |  |  |  |
| C01 Um toque | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/treino.test.tsx` | Local (Vitest) | E5 | passou |
| C02 Ajustar antes de registrar | sau | unitário | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E1 | passou |
| C02 Ajustar antes de registrar | agente | unitário | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E1 | passou |
| C02 Ajustar antes de registrar | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/SessionOnDeviceTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Ajustar antes de registrar | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/WorkoutModeTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Ajustar antes de registrar | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C02 Ajustar antes de registrar | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/04-modo-treino.yaml` | dev | E8 | passou |
| C02 Ajustar antes de registrar | ios |  |  |  |  |  |
| C02 Ajustar antes de registrar | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/treino.test.tsx` | Local (Vitest) | E5 | passou |
| C02 Ajustar antes de registrar | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E5 | passou |
| C03 Por fala ou texto | sau | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C03 Por fala ou texto | agente | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C03 Por fala ou texto | and | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C03 Por fala ou texto | ios | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C03 Por fala ou texto | web | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C04 Valor que falta | sau | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C04 Valor que falta | agente | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C04 Valor que falta | and | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C04 Valor que falta | ios | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C04 Valor que falta | web | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C05 Sem sessão em andamento | sau | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C05 Sem sessão em andamento | agente | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C05 Sem sessão em andamento | and | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C05 Sem sessão em andamento | ios | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C05 Sem sessão em andamento | web | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C06 Fora dos limites | sau | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C06 Fora dos limites | agente | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C06 Fora dos limites | and | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C06 Fora dos limites | ios | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C06 Fora dos limites | web | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C07 Desfazer | sau | unitário | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E1 | passou |
| C07 Desfazer | agente | unitário | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E1 | passou |
| C07 Desfazer | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/SessionOnDeviceTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C07 Desfazer | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/WorkoutModeTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C07 Desfazer | and | unitário (JVM) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionRulesUnitTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C07 Desfazer | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C07 Desfazer | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/04-modo-treino.yaml` | dev | E8 | passou |
| C07 Desfazer | ios |  |  |  |  |  |
| C07 Desfazer | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/treino.test.tsx` | Local (Vitest) | E5 | passou |
| C08 O toque não chama o modelo | sau | unitário | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E1 | passou |
| C08 O toque não chama o modelo | agente | unitário | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E1 | passou |
| C08 O toque não chama o modelo | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/WorkoutModeTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C08 O toque não chama o modelo | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/09-modo-treino-enquanto-responde.yaml` | dev | E8 | passou |
| C08 O toque não chama o modelo | ios |  |  |  |  |  |
| C08 O toque não chama o modelo | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/treino.test.tsx` | Local (Vitest) | E5 | passou |
| C09 O treino mudou enquanto o assistente respondia | sau | unitário | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E1 | passou |
| C09 O treino mudou enquanto o assistente respondia | agente | unitário | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E1 | passou |
| C09 O treino mudou enquanto o assistente respondia | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/SessionOnDeviceTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C09 O treino mudou enquanto o assistente respondia | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/WorkoutModeTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C09 O treino mudou enquanto o assistente respondia | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C09 O treino mudou enquanto o assistente respondia | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/09-modo-treino-enquanto-responde.yaml` | dev | E8 | passou |
| C09 O treino mudou enquanto o assistente respondia | ios |  |  |  |  |  |
| C09 O treino mudou enquanto o assistente respondia | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/treino.test.tsx` | Local (Vitest) | E5 | passou |
| C09 O treino mudou enquanto o assistente respondia | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E5 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `f6665a10` | Local Linux (nuvem): Vitest do `api-agente` com o `servico-saude` real em memória | passou | PR titsch-guilherme/my-family-pal#509 |
| E2 | 2026-12-24 | `c1aa1aaa` | Local Linux (nuvem): Vitest (web-app: assistant 156, ui-web 126) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#520; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E3 | 2026-12-31 | `917ea05ce1` | Local Linux (nuvem): Gradle, suíte JVM do app Android (4.822 testes) e capturas do Roborazzi | passou | PR titsch-guilherme/my-family-pal#1123; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E4 | 2027-01-01 | `edffed3e48` | dev | passou | PR titsch-guilherme/my-family-pal#1123; jornada 04/04 do Android no emulador, com o app de dev desse commit |
| E5 | 2027-01-01 | `47f779e5e0` | Local Linux (nuvem): Vitest (web-app: assistant 270) e 20 capturas de 5 estados no Chromium | passou | PR titsch-guilherme/my-family-pal#1249; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E6 | 2027-01-01 | `b1677bb546` | dev | passou | PR titsch-guilherme/my-family-pal#1245; jornadas 04/04, 04/09 do Android no emulador, com o app de dev desse commit. O serviço de dev passou de `8352dc86df` para `da59c24960` durante a rodada; os dois têm o #1242 |
| E7 | 2027-01-01 | `0f973c4495` | dev | passou | PR titsch-guilherme/my-family-pal#1245; jornadas 04/04, 04/09 do Android no emulador, com o app de dev desse commit, que já tem a mudança da tela de treino do #1238; serviço de dev em `da59c24960` |
| E8 | 2027-01-02 | `c9189f5700` | dev | passou | PR titsch-guilherme/my-family-pal#1312; jornadas 04/04 e 04/09 do Android no emulador, com o app de dev desse commit, que manda ao serviço se a série do painel já foi feita; serviço de dev com o #1307 |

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
