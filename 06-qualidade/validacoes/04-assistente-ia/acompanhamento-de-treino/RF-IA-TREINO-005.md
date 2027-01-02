---
id: VAL-RF-IA-TREINO-005
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/historias-de-usuario]
afeta: [servico-saude, api-agente, app-android, app-ios, web-app]
rf: RF-IA-TREINO-005
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-IA-TREINO-005 Tirar dúvida do exercício

Requisito: [RF-IA-TREINO-005](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/historias-de-usuario/README.md#rf-ia-treino-005--tirar-dúvida-do-exercício) · capacidade `acompanhamento-de-treino` · matriz: [RF-IA-TREINO-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-TREINO-005` | `7e7647003757e686` | — |
| Cenário | `Como fazer` | `f3f9da7930258913` | — |
| Cenário | `Pergunta livre` | `e474d9cd77ffe738` | — |
| Cenário | `Sem informação na biblioteca` | `214a8958f557afc9` | — |
| Cenário | `Dor durante o treino` | `33c5cd647b8603de` | — |
| Cenário | `Carga sugerida` | `38c1729cbf6d75f6` | — |
| RN | `RN-IA-TREINO-009` | `f97dc8b2c898f21f` | — |
| RN | `RN-IA-TREINO-010` | `17d49f5e36d1a331` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-TREINO-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Como fazer | sau | — | N/A — a história só pede teste nos apps | — | — | — |
| C01 Como fazer | agente | — | N/A — a história só pede teste nos apps | — | — | — |
| C01 Como fazer | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/WorkoutModeTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Como fazer | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C01 Como fazer | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/07-modo-treino-dois-exercicios.yaml` | dev | E6 | passou |
| C01 Como fazer | ios |  |  |  |  |  |
| C01 Como fazer | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/treino.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Como fazer | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C01 Como fazer | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/04-assistente-ia/06-treino-com-varios-exercicios.spec.mjs` | dev | E7 | passou |
| C02 Pergunta livre | sau | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C02 Pergunta livre | agente | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C02 Pergunta livre | and | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C02 Pergunta livre | ios | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C02 Pergunta livre | web | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C03 Sem informação na biblioteca | sau | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C03 Sem informação na biblioteca | agente | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C03 Sem informação na biblioteca | and | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C03 Sem informação na biblioteca | ios | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C03 Sem informação na biblioteca | web | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C04 Dor durante o treino | sau | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C04 Dor durante o treino | agente | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C04 Dor durante o treino | and | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C04 Dor durante o treino | ios | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C04 Dor durante o treino | web | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C05 Carga sugerida | sau | unitário | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E1 | passou |
| C05 Carga sugerida | agente | unitário | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E1 | passou |
| C05 Carga sugerida | and | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C05 Carga sugerida | ios | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |
| C05 Carga sugerida | web | — | N/A — comportamento do modelo, observado em uso (ADR-0053) | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `f6665a10` | Local Linux (nuvem): Vitest do `api-agente` com o `servico-saude` real em memória | passou | PR titsch-guilherme/my-family-pal#509 |
| E2 | 2026-12-24 | `c1aa1aaa` | Local Linux (nuvem): Vitest (web-app: assistant 156, ui-web 126) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#520; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E3 | 2026-12-31 | `917ea05ce1` | Local Linux (nuvem): Gradle, suíte JVM do app Android (4.822 testes) e capturas do Roborazzi | passou | PR titsch-guilherme/my-family-pal#1123; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E4 | 2027-01-01 | `e387d19292` | dev | passou | PR titsch-guilherme/my-family-pal#1211; jornada 04/07 do Android no emulador, com o app de dev desse commit |
| E5 | 2027-01-01 | `b1677bb546` | dev | passou | PR titsch-guilherme/my-family-pal#1245; jornada 04/07 do Android no emulador, com o app de dev desse commit. O serviço de dev passou de `8352dc86df` para `da59c24960` durante a rodada; os dois têm o #1242 |
| E6 | 2027-01-01 | `0f973c4495` | dev | passou | PR titsch-guilherme/my-family-pal#1245; jornada 04/07 do Android no emulador, com o app de dev desse commit, que já tem a mudança da tela de treino do #1238; serviço de dev em `da59c24960` |
| E7 | 2027-01-02 | `6870435547` | dev | passou | PR titsch-guilherme/my-family-pal#1314; jornada 04/06 do site no Chromium, com o site e os serviços de dev em `7181696608` |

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
