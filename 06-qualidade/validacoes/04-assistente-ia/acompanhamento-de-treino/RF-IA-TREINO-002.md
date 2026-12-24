---
id: VAL-RF-IA-TREINO-002
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/historias-de-usuario]
afeta: [servico-saude, api-agente, app-android, app-ios, web-app]
rf: RF-IA-TREINO-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-IA-TREINO-002 Painel do treino em andamento

Requisito: [RF-IA-TREINO-002](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/historias-de-usuario/README.md#rf-ia-treino-002--painel-do-treino-em-andamento) · capacidade `acompanhamento-de-treino` · matriz: [RF-IA-TREINO-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-TREINO-002` | `7ecffd1f1d2fa4eb` | — |
| Cenário | `O que o painel mostra` | `fccf73227d9f830b` | — |
| Cenário | `Sempre à vista` | `11ca4a84b2f8edd1` | — |
| Cenário | `Alvos grandes` | `d688bd3a0863623d` | — |
| Cenário | `Tela acesa` | `531cca0be630a844` | — |
| Cenário | `Painel recolhido com o teclado` | `527694aac4890e7e` | — |
| Cenário | `Mesma sessão da tela de execução` | `7ab6891aa281360f` | — |
| Cenário | `Treino de dependente` | `614c94c2f4835f17` | — |
| RN | `RN-IA-TREINO-003` | `4b1338cb2e81436d` | — |
| RN | `RN-IA-TREINO-004` | `56b5ddfaddd8c08e` | — |
| Contrato | `codigo/contratos/agent/queries/GetAssistantStart.v1.json` | `70fe5addee5e43aa` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-TREINO-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 O que o painel mostra | sau, agente | — | N/A — a história só pede teste nos apps | — | — | — |
| C01 O que o painel mostra | and, ios, web |  |  |  |  |  |
| C02 Sempre à vista | sau, agente | — | N/A — a história só pede teste nos apps | — | — | — |
| C02 Sempre à vista | and, ios, web |  |  |  |  |  |
| C03 Alvos grandes | sau, agente | — | N/A — a história só pede teste nos apps | — | — | — |
| C03 Alvos grandes | and, ios, web |  |  |  |  |  |
| C04 Tela acesa | sau, agente | — | N/A — a história só pede teste nos apps | — | — | — |
| C04 Tela acesa | and, ios, web |  |  |  |  |  |
| C05 Painel recolhido com o teclado | sau, agente | — | N/A — a história só pede teste nos apps | — | — | — |
| C05 Painel recolhido com o teclado | and, ios, web |  |  |  |  |  |
| C06 Mesma sessão da tela de execução | sau, agente | unitário | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E1 | passou |
| C06 Mesma sessão da tela de execução | and, ios, web |  |  |  |  |  |
| C07 Treino de dependente | sau, agente | — | N/A — a história só pede teste nos apps | — | — | — |
| C07 Treino de dependente | and, ios, web |  |  |  |  |  |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `f6665a10` | Local Linux (nuvem): Vitest do `api-agente` com o `servico-saude` real em memória | passou | branch `claude/assistente-treino-andamento` |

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
