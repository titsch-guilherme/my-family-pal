---
id: VAL-RF-TAR-CHORE-002
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/tarefas-domesticas/historias-de-usuario]
afeta: []
rf: RF-TAR-CHORE-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-TAR-CHORE-002 Tarefa doméstica fica pendente até ser feita

Requisito: [RF-TAR-CHORE-002](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/tarefas-domesticas/historias-de-usuario/README.md#rf-tar-chore-002--tarefa-doméstica-fica-pendente-até-ser-feita-decidido-em-2026-12-24-tar-p-07) · capacidade `tarefas-domesticas` · matriz: [RF-TAR-CHORE-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-CHORE-002` | `d82d7dd9528cbecf` | — |
| Cenário | `Passou do dia` | `d193d23db000e33c` | — |
| Cenário | `Fazer depois` | `53aa87d3ed10fa61` | — |
| Cenário | `Aparência de pendência` | `1054308f8f08ab15` | — |
| Cenário | `Sem insistência` | `00d1bc5379e4bf76` | — |
| RN | `RN-TAR-CHORE-005` | `7b0204cb55e683aa` | — |
| RN | `RN-TAR-CHORE-006` | `bebf12b67e84bf8a` | — |
| RN | `RN-TAR-CHORE-007` | `2c80f9792b3efbd6` | — |
| Contrato | `codigo/contratos/planner/commands/CompleteTaskOccurrence.v1.json` | `f9902715ccd367d0` | — |
| Contrato | `codigo/contratos/planner/queries/GetTaskBoard.v1.json` | `6a0c0a4cfc0a0acf` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-CHORE-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Passou do dia | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore.test.ts` | Local (Vitest) | E1 | passou |
| C02 Fazer depois | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore.test.ts` | Local (Vitest) | E1 | passou |
| C03 Aparência de pendência | tar | — | N/A — a aparência é da tela; o serviço devolve o estado `pending` no C01 | — | — | — |
| C04 Sem insistência | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore.test.ts` | Local (Vitest) | E1 | passou |
| C01 Passou do dia | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-chore-002.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Fazer depois | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-chore-002.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Aparência de pendência | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-chore-002.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Sem insistência | web | — | N/A — não repetir o lembrete é do serviço; a tela não envia lembrete | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `2438fb8d4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#542; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-24 | `54445ad57e` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#PRNUM; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
