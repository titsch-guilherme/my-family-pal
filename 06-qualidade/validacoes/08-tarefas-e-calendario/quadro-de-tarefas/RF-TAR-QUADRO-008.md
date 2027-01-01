---
id: VAL-RF-TAR-QUADRO-008
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/historias-de-usuario]
afeta: []
rf: RF-TAR-QUADRO-008
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-TAR-QUADRO-008 Excluir uma tarefa

Requisito: [RF-TAR-QUADRO-008](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/historias-de-usuario/README.md#rf-tar-quadro-008--excluir-uma-tarefa) · capacidade `quadro-de-tarefas` · matriz: [RF-TAR-QUADRO-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-QUADRO-008` | `b51ff010f088a4bd` | — |
| Cenário | `Excluir a repetição` | `e799792807a63ff0` | — |
| Cenário | `Excluir tudo` | `520d3d2da7f66549` | — |
| Cenário | `Cancelar` | `3d7ab8c701634555` | — |
| RN | `RN-TAR-QUADRO-012` | `4546c39752440606` | — |
| RN | `RN-TAR-QUADRO-016` | `a09e845b16fbdf10` | — |
| Contrato | `codigo/contratos/planner/commands/DeleteTask.v1.json` | `34ff7eb4ffc5832d` | — |
| Contrato | `codigo/contratos/planner/events/TaskDeleted.v1.json` | `25918bf82a18ce2d` | — |
| Tela | `tarefas-e-calendario/QuadroTarefas` | `5aa19e79dfaea0e1` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Skeleton` | `8c231d77db883013` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TaskItem` | `2ee5e2552a7665d2` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Componente | `Widget` | `322dbe14ab5ce256` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-QUADRO-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Excluir a repetição |  |  |  |  |  |  |
| C02 Excluir tudo |  |  |  |  |  |  |
| C03 Cancelar |  |  |  |  |  |  |
| C01 Excluir a repetição | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-editar.test.ts` | Local (Vitest) | E1 | passou |
| C02 Excluir tudo | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-editar.test.ts` | Local (Vitest) | E1 | passou |
| C03 Cancelar | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-editar.test.ts` | Local (Vitest) | E1 | passou |
| C01 Excluir a repetição | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-008.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Excluir tudo | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-008.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Cancelar | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-008.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Excluir tudo de uma tarefa dividida | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-editar.test.ts` | Local (Vitest) | E3 | passou |
| C05 Excluir as próximas de uma tarefa dividida | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-editar.test.ts` | Local (Vitest) | E3 | passou |
| C04 Excluir tudo de uma tarefa dividida | web | — | N/A — quem acha as partes da tarefa é o serviço; a tela manda o mesmo pedido de sempre | — | — | — |
| C05 Excluir as próximas de uma tarefa dividida | web | — | N/A — quem acha as partes da tarefa é o serviço; a tela manda o mesmo pedido de sempre | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `dac6d258f` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#557; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-24 | `54445ad57e` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#659; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E3 | 2027-01-01 | `63ec4fe91a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1144; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
