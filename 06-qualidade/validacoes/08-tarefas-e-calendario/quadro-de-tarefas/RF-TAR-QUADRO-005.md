---
id: VAL-RF-TAR-QUADRO-005
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/historias-de-usuario]
afeta: []
rf: RF-TAR-QUADRO-005
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-TAR-QUADRO-005 Marcar e desmarcar como feita

Requisito: [RF-TAR-QUADRO-005](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/historias-de-usuario/README.md#rf-tar-quadro-005--marcar-e-desmarcar-como-feita) · capacidade `quadro-de-tarefas` · matriz: [RF-TAR-QUADRO-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-QUADRO-005` | `7ae2387b00c5cf2b` | — |
| Cenário | `Marcar com um toque` | `17ad5d4ad3f525df` | — |
| Cenário | `Desmarcar` | `101b589938fdf7ed` | — |
| Cenário | `Marcar para outra pessoa` | `2b4b7ce351a6d949` | — |
| Cenário | `Dois aparelhos ao mesmo tempo` | `3ee6890f4d8a78c2` | — |
| Cenário | `Sem conexão` | `5470a1575c1a90df` | — |
| Cenário | `Corrigir um dia passado` | `c7f0c49bace60aea` | — |
| RN | `RN-TAR-QUADRO-009` | `ea6428cb7ad773e7` | — |
| RN | `RN-TAR-QUADRO-010` | `413a09a45f0d587a` | — |
| RN | `RN-TAR-QUADRO-011` | `9b144b73721a7b49` | — |
| RN | `RN-TAR-QUADRO-012` | `4546c39752440606` | — |
| RN | `RN-TAR-QUADRO-013` | `e120ca7a1e1b0834` | — |
| Contrato | `codigo/contratos/planner/commands/CompleteTaskOccurrence.v1.json` | `f9902715ccd367d0` | — |
| Contrato | `codigo/contratos/planner/commands/ReopenTaskOccurrence.v1.json` | `ebcad12e4181b5df` | — |
| Contrato | `codigo/contratos/planner/events/TaskOccurrenceCompleted.v1.json` | `6c953cf0b9429135` | — |
| Contrato | `codigo/contratos/planner/events/TaskOccurrenceReopened.v1.json` | `c5fbf3ed8c79b0a3` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-QUADRO-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Marcar com um toque | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro.test.ts` | Local (Vitest) | E1 | passou |
| C02 Desmarcar | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro.test.ts` | Local (Vitest) | E1 | passou |
| C03 Marcar para outra pessoa | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro.test.ts` | Local (Vitest) | E1 | passou |
| C04 Dois aparelhos ao mesmo tempo | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro.test.ts` | Local (Vitest) | E1 | passou |
| C05 Sem conexão | tar | — | N/A — sem conexão o pedido não chega ao serviço | — | — | — |
| C06 Corrigir um dia passado | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro.test.ts` | Local (Vitest) | E1 | passou |
| C01 Marcar com um toque | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-005.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Desmarcar | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-005.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Marcar para outra pessoa | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-005.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Dois aparelhos ao mesmo tempo | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-005.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Sem conexão | web | unitário | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-005.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Sem conexão | web | mockado (tela com gateway em memória, jsdom) | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-005.test.tsx` | Local (Vitest) | E2 | passou |
| C06 Corrigir um dia passado | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-005.test.tsx` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `2438fb8d4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#542; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-24 | `36bc88f75` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#PRNUM; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
