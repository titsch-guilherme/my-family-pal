---
id: VAL-RF-IA-CONVERSA-005
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario]
afeta: [app-android]
rf: RF-IA-CONVERSA-005
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-IA-CONVERSA-005 Resultado da ação com cartão e atalho

Requisito: [RF-IA-CONVERSA-005](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-005--resultado-da-ação-com-cartão-e-atalho) · capacidade `conversacao` · matriz: [RF-IA-CONVERSA-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-CONVERSA-005` | `24475f683ac77e20` | — |
| Cenário | `Cartão de resultado` | `e95484376f45ea30` | — |
| Cenário | `Desfazer um registro simples` | `094fe1c96438f430` | — |
| RN | `RN-IA-CONVERSA-006` | `27d2b29ff344bbbc` | — |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `6081e6d66b13e00f` | — |
| Contrato | `codigo/contratos/agent/commands/UndoAssistantAction.v1.json` | `3578aad46e28313c` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-CONVERSA-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Cartão de resultado | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Cartão de resultado | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Cartão de resultado | ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Cartão de resultado | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Desfazer um registro simples | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-registros.test.ts` | Local (Vitest) | E1 | passou |
| C02 Desfazer um registro simples | agente | mockado | `codigo/servicos/api-agente/tests/conversations/entries.test.ts` | Local (Vitest) | E1 | passou |
| C02 Desfazer um registro simples | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/UndoAndFeedbackTest.kt` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C02 Desfazer um registro simples | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle, nuvem) | E3 | passou |
| C02 Desfazer um registro simples | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/05-historico-desfazer-e-avaliar.yaml` | dev | E4 | passou |
| C02 Desfazer um registro simples | ios |  |  |  |  |  |
| C02 Desfazer um registro simples | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/conversas-e-confirmacao.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Desfazer um registro simples | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `99891794` | Local Linux (nuvem): Vitest (api-agente) | passou | PR titsch-guilherme/my-family-pal#494; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E2 | 2026-12-24 | `ae3d6624` | Local Linux (nuvem): Vitest (web-app: assistant 100, ui-web 120) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#515; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E3 | 2027-01-01 | `3a14bccf2a` | Local (JVM, Gradle, nuvem) | passou | PR do histórico e do "Desfazer" do assistente no Android: suíte do app em dev, prod e mock, Lint e `verifyArchitecture` sem falha; capturas das telas em 95% ou mais |
| E4 | 2027-01-01 | `3cc5eff05b` | dev | passou | PR titsch-guilherme/my-family-pal#1176; jornada 04/05 do Android no emulador, com o app de dev desse commit |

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

Serviço primeiro (DEC-055): o botão "Desfazer" no cartão entra no PR das telas web, e nos apps depois dele.
