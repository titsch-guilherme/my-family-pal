---
id: VAL-RF-IA-CONVERSA-010
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario]
afeta: [api-agente, app-android, app-ios, web-app]
rf: RF-IA-CONVERSA-010
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-IA-CONVERSA-010 Ações que dependem do dispositivo

Requisito: [RF-IA-CONVERSA-010](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-010--ações-que-dependem-do-dispositivo) · capacidade `conversacao` · matriz: [RF-IA-CONVERSA-010](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-CONVERSA-010` | `70f7e65049412d00` | — |
| Cenário | `Compartilhar convite pelo assistente` | `5fa2749cb515727d` | — |
| Cenário | `Ler código de barras` | `96e38973248bf9de` | — |
| Cenário | `No web-app sem câmera` | `ca71ff3e2c5d55b3` | — |
| Cenário | `Nada sai do dispositivo sem toque` | `a9c6422dcd0e42fc` | — |
| RN | `RN-IA-CONVERSA-011` | `102f5fb59b07876d` | — |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `6081e6d66b13e00f` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-CONVERSA-010` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Compartilhar convite pelo assistente | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Compartilhar convite pelo assistente | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Compartilhar convite pelo assistente | ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Compartilhar convite pelo assistente | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Ler código de barras | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Ler código de barras | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Ler código de barras | ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Ler código de barras | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 No web-app sem câmera | agente | unitário | `codigo/servicos/api-agente/tests/conversations/family.test.ts` | Local (Vitest) | E3 | passou |
| C03 No web-app sem câmera | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfIaConversa010ReaderTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C03 No web-app sem câmera | ios |  |  |  |  |  |
| C03 No web-app sem câmera | web | mockado | `codigo/apps/web-app/modules/assistant/tests/familia.test.tsx` | Local (Vitest) | E3 | passou |
| C04 Nada sai do dispositivo sem toque | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Nada sai do dispositivo sem toque | and | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Nada sai do dispositivo sem toque | ios | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Nada sai do dispositivo sem toque | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `413b4274c` | Local Linux (nuvem): Vitest (api-agente, 326 testes) | passou | [PR 507](https://github.com/titsch-guilherme/my-family-pal/pull/507) |
| E2 | 2026-12-24 | `37854f785` | Local Linux (nuvem): Vitest (web-app-assistant 117, api-agente 391) | passou | PR das telas, branch `claude/assistente-familia-web` |
| E3 | 2026-12-24 | `cff7a14177` | Local Linux (nuvem): Vitest (web-app-assistant 157, api-agente 570) | passou | PR das telas, branch `claude/assistente-familia-web` |
| E4 | 2026-12-31 | `917ea05ce1` | Local Linux (nuvem): Gradle, suíte JVM do app Android (4.822 testes) e capturas do Roborazzi | passou | PR titsch-guilherme/my-family-pal#1123; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |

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

- C01 e C02 também têm um teste do que o sistema garante no serviço (o botão vem junto do convite, sem o link; o leitor só sai no Android e no iOS), no mesmo arquivo do C03. A tabela de casos os deixa sem teste determinístico, então eles não contam aqui.
