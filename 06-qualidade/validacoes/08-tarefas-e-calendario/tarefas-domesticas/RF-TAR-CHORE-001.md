---
id: VAL-RF-TAR-CHORE-001
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/tarefas-domesticas/historias-de-usuario]
afeta: []
rf: RF-TAR-CHORE-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-TAR-CHORE-001 Criar uma tarefa doméstica

Requisito: [RF-TAR-CHORE-001](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/tarefas-domesticas/historias-de-usuario/README.md#rf-tar-chore-001--criar-uma-tarefa-doméstica) · capacidade `tarefas-domesticas` · matriz: [RF-TAR-CHORE-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-CHORE-001` | `d705637a5173b380` | — |
| Cenário | `Com data` | `9eb20ec5998cacca` | — |
| Cenário | `Com hora` | `e8fd954eab3c20d4` | — |
| Cenário | `Sem data` | `4127e26b88968ed8` | — |
| Cenário | `Toda semana` | `1905b94fdc311d97` | — |
| Cenário | `Campos obrigatórios` | `f629018170fab5be` | — |
| Cenário | `Repetição exige data` | `4edd1b0bbed49ffd` | — |
| RN | `RN-TAR-CHORE-001` | `26cedc0a79578414` | — |
| RN | `RN-TAR-CHORE-002` | `05360338006ed2e1` | — |
| RN | `RN-TAR-CHORE-003` | `4fcf5f00c3547222` | — |
| RN | `RN-TAR-CHORE-004` | `d75c54cc4c00ed6f` | — |
| Contrato | `codigo/contratos/planner/commands/CreateChore.v1.json` | `fe64695f38cfbdfe` | — |
| Contrato | `codigo/contratos/planner/events/TaskCreated.v1.json` | `64f1bc5d2b521951` | — |
| Tela | `tarefas-e-calendario/FormularioTarefa` | `d990e1dfafaff174` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `DatePicker` | `c4b326c3acb4046a` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-CHORE-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Com data | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore.test.ts` | Local (Vitest) | E1 | passou |
| C02 Com hora | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore.test.ts` | Local (Vitest) | E1 | passou |
| C03 Sem data | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore.test.ts` | Local (Vitest) | E1 | passou |
| C04 Toda semana | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore.test.ts` | Local (Vitest) | E1 | passou |
| C05 Campos obrigatórios | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore.test.ts` | Local (Vitest) | E1 | passou |
| C06 Repetição exige data | tar | — | N/A — preencher a data com hoje é do formulário; o serviço recusa repetição sem data no C05 | — | — | — |
| C01 Com data | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-chore-001.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Com hora | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-chore-001.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Sem data | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-chore-001.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Toda semana | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-chore-001.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Campos obrigatórios | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-chore-001.test.tsx` | Local (Vitest) | E2 | passou |
| C06 Repetição exige data | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-chore-001.test.tsx` | Local (Vitest) | E2 | passou |
| C06 Repetição exige data | web | unitário | `codigo/apps/web-app/modules/tasks/tests/task-form.test.ts` | Local (Vitest) | E2 | passou |
| C07 Todo mês, pela semana | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore.test.ts` | Local (Vitest) | E3 | passou |
| C07 Todo mês, pela semana | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-chore-001.test.tsx` | Local (Vitest) | E3 | passou |
| C07 Todo mês, pela semana | web | unitário | `codigo/apps/web-app/modules/tasks/tests/task-form.test.ts` | Local (Vitest) | E3 | passou |
| C08 Todo mês, pelo número do dia | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore.test.ts` | Local (Vitest) | E3 | passou |
| C08 Todo mês, pelo número do dia | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-chore-001.test.tsx` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `2438fb8d4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#542; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-24 | `54445ad57e` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#659; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E3 | 2027-01-01 | `50e09309b9` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1138; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
