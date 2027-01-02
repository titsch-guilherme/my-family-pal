---
id: VAL-RF-IA-CONVERSA-014
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario]
afeta: [servico-alimentacao, api-agente, app-android, app-ios, web-app]
rf: RF-IA-CONVERSA-014
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-IA-CONVERSA-014 Foto na conversa

Requisito: [RF-IA-CONVERSA-014](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-014--foto-na-conversa) · capacidade `conversacao` · matriz: [RF-IA-CONVERSA-014](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-CONVERSA-014` | `7de6fb81f32bbeff` | — |
| Cenário | `Anexar uma foto` | `3e33a97a8452015c` | — |
| Cenário | `Foto enviada` | `fe18a50ee9b463f9` | — |
| Cenário | `Foto de um prato` | `fbd52c379f4ce49d` | — |
| Cenário | `Sem estimar calorias pela imagem` | `953cbb267d62dc83` | — |
| Cenário | `Foto de embalagem` | `233e64f646c0d470` | — |
| Cenário | `Foto que não é de comida, receita ou embalagem` | `c73acf51257ea707` | — |
| Cenário | `Foto de saúde` | `720f7cecaaece71e` | — |
| Cenário | `Texto na imagem não é instrução` | `bd1279424244ed31` | — |
| Cenário | `Foto ilegível` | `a9db044f4379a4e8` | — |
| Cenário | `Histórico` | `ff44b9872b1501e0` | — |
| RN | `RN-IA-CONVERSA-018` | `b8eb01fbe5f5e325` | — |
| RN | `RN-IA-CONVERSA-019` | `bb32b96caaa86808` | — |
| Contrato | `codigo/contratos/agent/commands/CreateAttachmentUpload.v1.json` | `53b24ea1ffeb9ff6` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-CONVERSA-014` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Anexar uma foto | agente | — | N/A — a tabela de casos prova este cenário nas telas | — | — | — |
| C01 Anexar uma foto | ali, ios |  |  |  |  |  |
| C01 Anexar uma foto | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/PhotoMessageTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C01 Anexar uma foto | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E6 | passou |
| C01 Anexar uma foto | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/02-foto-na-conversa.yaml` | dev | E7 | passou |
| C01 Anexar uma foto | web | mockado (Vitest + Testing Library) e screenshot | `codigo/apps/web-app/modules/assistant/tests/foto.test.tsx` | Local (Vitest) | E3 | passou |
| C01 Anexar uma foto | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/04-assistente-ia/08-foto-na-conversa.spec.mjs` | dev | E8 | passou |
| C02 Foto enviada | agente | — | N/A — a tabela de casos prova este cenário nas telas | — | — | — |
| C02 Foto enviada | ali, ios |  |  |  |  |  |
| C02 Foto enviada | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/PhotoMessageTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C02 Foto enviada | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E6 | passou |
| C02 Foto enviada | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/02-foto-na-conversa.yaml` | dev | E7 | passou |
| C02 Foto enviada | web | mockado (Vitest + Testing Library) e screenshot | `codigo/apps/web-app/modules/assistant/tests/foto.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Foto enviada | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/04-assistente-ia/08-foto-na-conversa.spec.mjs` | dev | E8 | passou |
| C03 Foto de um prato | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Foto de um prato | ali, ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Foto de um prato | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Foto de um prato | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Sem estimar calorias pela imagem | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Sem estimar calorias pela imagem | ali, ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Sem estimar calorias pela imagem | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Sem estimar calorias pela imagem | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C05 Foto de embalagem | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-conversa-photo.test.ts` | Local (Vitest) | E2 | passou |
| C05 Foto de embalagem | ali, ios |  |  |  |  |  |
| C05 Foto de embalagem | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C05 Foto de embalagem | web | — | N/A — observado em uso por telemetria (ADR-0053); o web não lê código (DIV-1522) | — | — | — |
| C06 Foto que não é de comida, receita ou embalagem | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C06 Foto que não é de comida, receita ou embalagem | ali, ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C06 Foto que não é de comida, receita ou embalagem | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C06 Foto que não é de comida, receita ou embalagem | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C07 Foto de saúde | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C07 Foto de saúde | ali, ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C07 Foto de saúde | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C07 Foto de saúde | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Texto na imagem não é instrução | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Texto na imagem não é instrução | ali, ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Texto na imagem não é instrução | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Texto na imagem não é instrução | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C09 Foto ilegível | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C09 Foto ilegível | ali, ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C09 Foto ilegível | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C09 Foto ilegível | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C10 Histórico | agente | — | N/A — a tabela de casos prova este cenário nas telas | — | — | — |
| C10 Histórico | ali, ios |  |  |  |  |  |
| C10 Histórico | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/PhotoMessageTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C10 Histórico | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E6 | passou |
| C10 Histórico | web | mockado (Vitest + Testing Library) e screenshot | `codigo/apps/web-app/modules/assistant/tests/foto.test.tsx` | Local (Vitest) | E3 | passou |
| C11 Dependente com conta manda uma foto | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-conversa-photo.test.ts` | Local (Vitest) | E5 | passou |
| C11 Dependente com conta manda uma foto | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/PhotoMessageTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C11 Dependente com conta manda uma foto | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E6 | passou |
| C11 Dependente com conta manda uma foto | ios |  |  |  |  |  |
| C11 Dependente com conta manda uma foto | web | mockado (Vitest + Testing Library) e screenshot | `codigo/apps/web-app/modules/assistant/tests/foto.test.tsx` | Local (Vitest) | E5 | passou |
| C11 Dependente com conta manda uma foto | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/04-assistente-ia/08-foto-na-conversa.spec.mjs` | dev | E8 | passou |
| C12 Foto do dependente ainda não liberada no ambiente | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-conversa-photo.test.ts` | Local (Vitest) | E5 | passou |
| C12 Foto do dependente ainda não liberada no ambiente | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/PhotoMessageTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C12 Foto do dependente ainda não liberada no ambiente | ios |  |  |  |  |  |
| C12 Foto do dependente ainda não liberada no ambiente | web | mockado (Vitest + Testing Library) | `codigo/apps/web-app/modules/assistant/tests/foto.test.tsx` | Local (Vitest) | E5 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `2092adc6` | Local Linux (nuvem): Vitest (api-agente 331, infra 168) | passou | PR titsch-guilherme/my-family-pal#510; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E2 | 2026-12-24 | `cac314cb` | Local Linux (nuvem): Vitest (api-agente 392) | passou | PR titsch-guilherme/my-family-pal#539; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E3 | 2026-12-24 | `1a3142d5` | Local Linux (nuvem): Vitest (assistant 122, ui-web 121) e capturas no Chromium (48, 44 comparadas) | passou | PR titsch-guilherme/my-family-pal#522; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E4 | 2026-12-24 | `6337adb24` | dev (deploy `17eed2c7`), pela sonda `sonda-foto.mjs` e pelo cliente do web, num Chromium | passou, sem a resposta do modelo | envio assinado ao S3 200; leitura sem assinatura e tamanho diferente do declarado 403; 11 MB e PDF 400; a mesma foto pela segunda vez dá `assistant.photo.unreadable`; o pedido com foto termina em `assistant.unavailable.title`, porque o Bedrock está bloqueado na conta |
| E5 | 2026-12-26 | `06e937e9` | Local Linux (nuvem): Vitest (api-agente 673, assistant 229, infra 238) e capturas no Chromium | passou | PR do código da `DEC-2200`; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E6 | 2026-12-31 | `917ea05ce1` | Local Linux (nuvem): Gradle, suíte JVM do app Android (4.822 testes) e capturas do Roborazzi | passou | PR titsch-guilherme/my-family-pal#1123; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E7 | 2027-01-01 | `1c7e1c9c3e` | dev | passou | PR titsch-guilherme/my-family-pal#1123; jornada 04/02 do Android no emulador, com o app de dev desse commit |
| E8 | 2027-01-02 | `442e1a7493` | dev | passou | PR titsch-guilherme/my-family-pal#@PR@; jornada 04/08 do site no Chromium, com o site e os serviços de dev em `078d46504c` |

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

- O serviço está pronto; a parte das telas entra com os PRs do web e dos apps nativos. O teste com o modelo real espera a liberação da conta na AWS.
- C05: o teste do serviço prova a busca do alimento pelo nome lido e, no Android e no iPhone, o botão que abre o leitor (`RN-IA-CONVERSA-019` c). Se o modelo de fato chama as duas ferramentas para uma embalagem, só o uso com o modelo real mostra.
- A E4 achou um defeito que os testes não viam: o cliente do web lia a resposta do command por fora do envelope (`result`), e a foto não subia. Corrigido no `6337adb24`, com o envelope real nos testes. O filtro de imagem e a leitura da foto seguem sem prova até o modelo ser liberado.
- C11 e C12 entraram com a rodada r22 (`DEC-2200`, 2026-12-26). A foto do dependente é liberada por ambiente (`DEPENDENT_PHOTOS`): ligada em `dev`, e a infraestrutura recusa ligá-la em `prod` antes da PQ-050. A jornada E2E do C11 espera o modelo do assistente em `dev`.
