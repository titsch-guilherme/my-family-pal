---
id: VAL-RF-TAR-HABITO-001
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/habitos-e-cronometro/historias-de-usuario]
afeta: []
rf: RF-TAR-HABITO-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-TAR-HABITO-001 Ver o histórico de um hábito

Requisito: [RF-TAR-HABITO-001](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/habitos-e-cronometro/historias-de-usuario/README.md#rf-tar-habito-001--ver-o-histórico-de-um-hábito) · capacidade `habitos-e-cronometro` · matriz: [RF-TAR-HABITO-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-HABITO-001` | `038e587fb7c5768f` | — |
| Cenário | `Mês do hábito` | `0b6ddaf9a430ebda` | — |
| Cenário | `Dias sem marcar` | `748d921749bc1851` | — |
| Cenário | `Dias não previstos` | `d264ec419e7fb4a7` | — |
| Cenário | `Dependente com conta` | `0a8ebcf13e6279f3` | — |
| RN | `RN-TAR-HABITO-001` | `9b35eae66ca0fdd9` | — |
| RN | `RN-TAR-HABITO-002` | `5d2adecd915b683b` | — |
| RN | `RN-TAR-HABITO-006` | `f0854f7c569b5c6a` | — |
| Contrato | `codigo/contratos/planner/queries/GetHabitProgress.v1.json` | `fb96a7f7e617d804` | — |
| Tela | `tarefas-e-calendario/Habito` | `0ceecc76e7cd5e3c` | — |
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
| Componente | `MonthGrid` | `80db64f978f300b8` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Skeleton` | `8c231d77db883013` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `StatGroup` | `cc5cce7564c42049` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TaskItem` | `2ee5e2552a7665d2` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Componente | `Widget` | `322dbe14ab5ce256` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-HABITO-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Mês do hábito |  |  |  |  |  |  |
| C02 Dias sem marcar |  |  |  |  |  |  |
| C03 Dias não previstos |  |  |  |  |  |  |
| C04 Dependente com conta |  |  |  |  |  |  |
| C01 Mês do hábito | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-habito.test.ts` | Local (Vitest) | E1 | passou |
| C03 Dias não previstos | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-habito.test.ts` | Local (Vitest) | E1 | passou |
| C04 Dependente com conta | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-habito.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dias sem marcar | tar | — | N/A — a cor e o texto dos dias vazios são da tela | — | — | — |
| C01 Mês do hábito | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-habito.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Dias sem marcar | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-habito.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Dias não previstos | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-habito.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Dependente com conta | web | — | N/A — a recusa é do serviço, e o caso não pede teste na tela; provado no servico-tarefas-e-calendario | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-25 | `186cd4de5f` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#664; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-31 | `56bb820486` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#PRNUM; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
