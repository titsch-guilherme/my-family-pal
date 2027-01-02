---
id: VAL-RF-IA-RECEITA-001
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/receita-por-foto-ou-texto/historias-de-usuario]
afeta: [servico-alimentacao, api-agente, app-android, app-ios, web-app]
rf: RF-IA-RECEITA-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-IA-RECEITA-001 Criar uma receita a partir de foto ou de texto

Requisito: [RF-IA-RECEITA-001](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/receita-por-foto-ou-texto/historias-de-usuario/README.md#rf-ia-receita-001--criar-uma-receita-a-partir-de-foto-ou-de-texto) · capacidade `receita-por-foto-ou-texto` · matriz: [RF-IA-RECEITA-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-RECEITA-001` | `4c9fd87183a5c6b6` | — |
| Cenário | `Texto colado` | `d039e11bf451e1d5` | — |
| Cenário | `Escolher a foto` | `5ce10fee0d049dde` | — |
| Cenário | `Foto de uma receita escrita` | `f7b9d658f23ee5ac` | — |
| Cenário | `Ingrediente ligado ao catálogo` | `caac6e7ff68abc11` | — |
| Cenário | `Ingrediente não encontrado` | `a1da7bab8306e676` | — |
| Cenário | `Quantidade ilegível ou ausente` | `4357412a957f47d0` | — |
| Cenário | `Salvar` | `b4403cde3886535e` | — |
| Cenário | `Foto que não é receita` | `450cd9cfba3f6bfc` | — |
| Cenário | `Foto não é guardada` | `ab89031ac2233e70` | — |
| Cenário | `Arquivo não aceito` | `8cf6febf03dd05e6` | — |
| Cenário | `Link de site` | `e90f328e9383c8d9` | — |
| Cenário | `Dependente com conta` | `b956ed4df3dd031f` | — |
| RN | `RN-IA-RECEITA-001` | `123d483ac793e286` | — |
| RN | `RN-IA-RECEITA-002` | `41c11a041acdd5b1` | — |
| RN | `RN-IA-RECEITA-003` | `5808b95be3444fbc` | — |
| RN | `RN-IA-RECEITA-004` | `b96137fe3f1f73b7` | — |
| RN | `RN-IA-RECEITA-005` | `0ca22f1f5f14b1a1` | — |
| RN | `RN-IA-RECEITA-006` | `59eb1dc37c1cf03e` | — |
| RN | `RN-IA-RECEITA-007` | `03eed049f53cdf12` | — |
| Contrato | `codigo/contratos/agent/commands/CreateAttachmentUpload.v1.json` | `53b24ea1ffeb9ff6` | — |
| Contrato | `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` | `14214927ee611ab4` | — |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `6081e6d66b13e00f` | — |
| Contrato | `codigo/contratos/agent/commands/ResolvePendingAction.v1.json` | `774efa688466f33a` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-RECEITA-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Texto colado | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Texto colado | ali, ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Texto colado | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Texto colado | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Escolher a foto | agente | — | N/A — a tabela de casos prova este cenário nas telas | — | — | — |
| C02 Escolher a foto | ali, ios |  |  |  |  |  |
| C02 Escolher a foto | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/PhotoMessageTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C02 Escolher a foto | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E4 | passou |
| C02 Escolher a foto | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/06-propostas-e-escolhas.yaml` | dev | E5 | passou |
| C02 Escolher a foto | web | mockado (Vitest + Testing Library) e screenshot | `codigo/apps/web-app/modules/assistant/tests/foto.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Escolher a foto | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/04-assistente-ia/08-foto-na-conversa.spec.mjs` | dev | E6 | passou |
| C03 Foto de uma receita escrita | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Foto de uma receita escrita | ali, ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Foto de uma receita escrita | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Foto de uma receita escrita | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Ingrediente ligado ao catálogo | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Ingrediente ligado ao catálogo | ali, ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Ingrediente ligado ao catálogo | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Ingrediente ligado ao catálogo | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C05 Ingrediente não encontrado | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C05 Ingrediente não encontrado | ali, ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C05 Ingrediente não encontrado | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C05 Ingrediente não encontrado | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C06 Quantidade ilegível ou ausente | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C06 Quantidade ilegível ou ausente | ali, ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C06 Quantidade ilegível ou ausente | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C06 Quantidade ilegível ou ausente | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C07 Salvar | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C07 Salvar | ali, ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C07 Salvar | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C07 Salvar | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Foto que não é receita | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Foto que não é receita | ali, ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Foto que não é receita | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Foto que não é receita | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C09 Foto não é guardada | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-conversa-photo.test.ts` | Local (Vitest) | E2 | passou |
| C09 Foto não é guardada | ali, ios |  |  |  |  |  |
| C09 Foto não é guardada | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/PhotoMessageTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C09 Foto não é guardada | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E4 | passou |
| C09 Foto não é guardada | web | mockado (Vitest + Testing Library) e screenshot | `codigo/apps/web-app/modules/assistant/tests/foto.test.tsx` | Local (Vitest) | E3 | passou |
| C09 Foto não é guardada | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/04-assistente-ia/08-foto-na-conversa.spec.mjs` | dev | E6 | passou |
| C10 Arquivo não aceito | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-conversa-photo.test.ts` | Local (Vitest) | E2 | passou |
| C10 Arquivo não aceito | ali, ios |  |  |  |  |  |
| C10 Arquivo não aceito | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/PhotoMessageTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C10 Arquivo não aceito | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E4 | passou |
| C10 Arquivo não aceito | web | mockado (Vitest + Testing Library) | `codigo/apps/web-app/modules/assistant/tests/foto.test.tsx` | Local (Vitest) | E3 | passou |
| C10 Arquivo não aceito | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/04-assistente-ia/08-foto-na-conversa.spec.mjs` | dev | E6 | passou |
| C11 Link de site | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C11 Link de site | ali, ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C11 Link de site | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C11 Link de site | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C12 Dependente com conta | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C12 Dependente com conta | ali, ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C12 Dependente com conta | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C12 Dependente com conta | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `2092adc6` | Local Linux (nuvem): Vitest (api-agente 331, infra 168) | passou | PR titsch-guilherme/my-family-pal#510; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E2 | 2026-12-24 | `cac314cb` | Local Linux (nuvem): Vitest (api-agente 392) | passou | PR titsch-guilherme/my-family-pal#539; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E3 | 2026-12-24 | `1a3142d5` | Local Linux (nuvem): Vitest (assistant 122, ui-web 121) e capturas no Chromium (48, 44 comparadas) | passou | PR titsch-guilherme/my-family-pal#522; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E4 | 2026-12-31 | `917ea05ce1` | Local Linux (nuvem): Gradle, suíte JVM do app Android (4.822 testes) e capturas do Roborazzi | passou | PR titsch-guilherme/my-family-pal#1123; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E5 | 2027-01-01 | `c4aa845d06` | dev | passou | PR titsch-guilherme/my-family-pal#1211; jornada 04/06 do Android no emulador, com o app de dev desse commit |
| E6 | 2027-01-02 | `442e1a7493` | dev | passou | PR titsch-guilherme/my-family-pal#1325; jornada 04/08 do site no Chromium, com o site e os serviços de dev em `078d46504c` |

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

- O serviço recebe a foto, usa uma vez e apaga (C09, C10). O botão "Escolher foto" (C02) vem da ferramenta `pick_photo`, só para adultos e onde há armazenamento de fotos. A proposta de receita (C01, C03 a C08, C11, C12) é da branch `claude/assistente-proposta-receita` e entra em outro PR. O teste com o modelo real espera a liberação da conta na AWS.
