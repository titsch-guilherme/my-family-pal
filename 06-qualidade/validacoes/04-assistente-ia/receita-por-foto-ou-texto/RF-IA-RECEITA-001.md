---
id: VAL-RF-IA-RECEITA-001
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/receita-por-foto-ou-texto/historias-de-usuario]
afeta: [servico-alimentacao, api-agente, app-android, app-ios, web-app]
rf: RF-IA-RECEITA-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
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
| C01 Texto colado | ali, agente, and, ios, web |  |  |  |  |  |
| C02 Escolher a foto | ali, agente, and, ios, web |  |  |  |  |  |
| C03 Foto de uma receita escrita | ali, agente, and, ios, web |  |  |  |  |  |
| C04 Ingrediente ligado ao catálogo | ali, agente, and, ios, web |  |  |  |  |  |
| C05 Ingrediente não encontrado | ali, agente, and, ios, web |  |  |  |  |  |
| C06 Quantidade ilegível ou ausente | ali, agente, and, ios, web |  |  |  |  |  |
| C07 Salvar | ali, agente, and, ios, web |  |  |  |  |  |
| C08 Foto que não é receita | ali, agente, and, ios, web |  |  |  |  |  |
| C09 Foto não é guardada | ali, agente, and, ios, web |  |  |  |  |  |
| C10 Arquivo não aceito | ali, agente, and, ios, web |  |  |  |  |  |
| C11 Link de site | ali, agente, and, ios, web |  |  |  |  |  |
| C12 Dependente com conta | ali, agente, and, ios, web |  |  |  |  |  |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|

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
