---
id: VAL-RF-TAR-QUADRO-007
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/historias-de-usuario]
afeta: []
rf: RF-TAR-QUADRO-007
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-TAR-QUADRO-007 Editar uma tarefa

Requisito: [RF-TAR-QUADRO-007](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/historias-de-usuario/README.md#rf-tar-quadro-007--editar-uma-tarefa) · capacidade `quadro-de-tarefas` · matriz: [RF-TAR-QUADRO-007](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-QUADRO-007` | `fab0f9b51d0366fe` | — |
| Cenário | `Só esta vez` | `a6482798e2b51243` | — |
| Cenário | `Desta em diante` | `648f04281df8e8ed` | — |
| Cenário | `Tarefa de vários membros` | `12d28351c0ec18c3` | — |
| Cenário | `Tarefa excluída enquanto era editada` | `6b26e5ba733200ee` | — |
| RN | `RN-TAR-QUADRO-012` | `4546c39752440606` | — |
| RN | `RN-TAR-QUADRO-015` | `b555d45763131c36` | — |
| RN | `RN-TAR-QUADRO-017` | `0b8acc4108b4df47` | — |
| Contrato | `codigo/contratos/planner/queries/GetTask.v1.json` | `a5c2858743e7db6d` | — |
| Contrato | `codigo/contratos/planner/events/TaskUpdated.v1.json` | `d817f58fddb8b389` | — |
| Contrato | `codigo/contratos/planner/commands/UpdateTask.v1.json` | `4ef71bc35bbea6a6` | — |
| Tela | `tarefas-e-calendario/FormularioTarefa` | `d990e1dfafaff174` | — |
| Tela | `tarefas-e-calendario/QuadroTarefas` | `5aa19e79dfaea0e1` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `DatePicker` | `c4b326c3acb4046a` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-QUADRO-007` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Só esta vez |  |  |  |  |  |  |
| C02 Desta em diante |  |  |  |  |  |  |
| C03 Tarefa de vários membros |  |  |  |  |  |  |
| C04 Tarefa excluída enquanto era editada |  |  |  |  |  |  |
| C01 Só esta vez | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-editar.test.ts` | Local (Vitest) | E1 | passou |
| C02 Desta em diante | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-editar.test.ts` | Local (Vitest) | E3 | passou |
| C03 Tarefa de vários membros | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-editar.test.ts` | Local (Vitest) | E1 | passou |
| C04 Tarefa excluída enquanto era editada | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-editar.test.ts` | Local (Vitest) | E1 | passou |
| C01 Só esta vez | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-007.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Desta em diante | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-007.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Tarefa de vários membros | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-007.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Tarefa excluída enquanto era editada | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-007.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Tarefa marcada enquanto era editada | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-editar.test.ts` | Local (Vitest) | E4 | passou |
| C05 Tarefa marcada enquanto era editada | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-007.test.tsx` | Local (Vitest) | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `dac6d258f` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#557; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-24 | `54445ad57e` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#659; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E3 | 2026-12-25 | `186cd4de5f` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#664; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E4 | 2027-01-01 | `63ec4fe91a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1144; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
