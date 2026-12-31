---
id: VAL-RF-TAR-ESTRELA-004
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas/historias-de-usuario]
afeta: []
rf: RF-TAR-ESTRELA-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-TAR-ESTRELA-004 Cadastrar recompensas

Requisito: [RF-TAR-ESTRELA-004](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas/historias-de-usuario/README.md#rf-tar-estrela-004--cadastrar-recompensas-decidido-em-2026-12-24-tar-p-22) · capacidade `estrelas-e-recompensas` · matriz: [RF-TAR-ESTRELA-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-ESTRELA-004` | `7192bc70542d8e75` | — |
| Cenário | `Criar uma recompensa` | `3706646bb8bd5c84` | — |
| Cenário | `Campos obrigatórios` | `4475b3e42bdd3bec` | — |
| Cenário | `Mudar o custo` | `5dabecaa382bce41` | — |
| Cenário | `Excluir` | `d7c6d96072e34f3f` | — |
| RN | `RN-TAR-ESTRELA-008` | `8e156eda00f5d40c` | — |
| RN | `RN-TAR-ESTRELA-009` | `8cf77686dbbe90f8` | — |
| Contrato | `codigo/contratos/planner/commands/DeleteReward.v1.json` | `009b6f4a9eaec37e` | — |
| Contrato | `codigo/contratos/planner/queries/ListRewards.v1.json` | `046d9f474f04f8d3` | — |
| Contrato | `codigo/contratos/planner/events/RewardDeleted.v1.json` | `beeca9dd856f7457` | — |
| Contrato | `codigo/contratos/planner/events/RewardSaved.v1.json` | `d319a382e34029b0` | — |
| Contrato | `codigo/contratos/planner/commands/SaveReward.v1.json` | `1d083f378f191c4c` | — |
| Tela | `tarefas-e-calendario/Recompensas` | `f1749b9275420286` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TaskItem` | `2ee5e2552a7665d2` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-ESTRELA-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Criar uma recompensa |  |  |  |  |  |  |
| C02 Campos obrigatórios |  |  |  |  |  |  |
| C03 Mudar o custo |  |  |  |  |  |  |
| C04 Excluir |  |  |  |  |  |  |
| C01 Criar uma recompensa | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C02 Campos obrigatórios | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C03 Mudar o custo | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C04 Excluir | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C01 Criar uma recompensa | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-estrela.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Campos obrigatórios | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-estrela.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Mudar o custo | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-estrela.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Excluir | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-estrela.test.tsx` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `b80752aea` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#653; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-25 | `96c6187661` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#PRNUM; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
