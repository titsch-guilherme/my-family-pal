---
id: VAL-RF-TAR-CHORE-005
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/tarefas-domesticas/historias-de-usuario]
afeta: []
rf: RF-TAR-CHORE-005
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-TAR-CHORE-005 Deixar livre para quem puder fazer

Requisito: [RF-TAR-CHORE-005](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/tarefas-domesticas/historias-de-usuario/README.md#rf-tar-chore-005--deixar-livre-para-quem-puder-fazer) · capacidade `tarefas-domesticas` · matriz: [RF-TAR-CHORE-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-CHORE-005` | `250c0e574d02beb9` | — |
| Cenário | `Aparece em "Livres"` | `77c2713506147dac` | — |
| Cenário | `Quem fez` | `6bc5054e035c0c65` | — |
| Cenário | `Pegar para mim` | `f40f5c18e98c2508` | — |
| Cenário | `Alguém pegou antes` | `028a1772f82e7a58` | — |
| RN | `RN-TAR-CHORE-012` | `3b7a1a64f9be6cd5` | — |
| RN | `RN-TAR-CHORE-013` | `030271c1d28e8938` | — |
| Contrato | `codigo/contratos/planner/commands/ClaimTaskOccurrence.v1.json` | `781f99abf06bd8ae` | — |
| Contrato | `codigo/contratos/planner/commands/CompleteTaskOccurrence.v1.json` | `f9902715ccd367d0` | — |
| Contrato | `codigo/contratos/planner/commands/CreateChore.v1.json` | `fe64695f38cfbdfe` | — |
| Contrato | `codigo/contratos/planner/events/TaskOccurrenceClaimed.v1.json` | `a0fd296106fccbc7` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-CHORE-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Aparece em "Livres" | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore.test.ts` | Local (Vitest) | E1 | passou |
| C02 Quem fez | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore.test.ts` | Local (Vitest) | E1 | passou |
| C03 Pegar para mim | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore.test.ts` | Local (Vitest) | E1 | passou |
| C04 Alguém pegou antes | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore.test.ts` | Local (Vitest) | E1 | passou |
| C01 Aparece em "Livres" | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-chore-005.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Quem fez | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-chore-005.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Pegar para mim | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-chore-005.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Alguém pegou antes | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-chore-005.test.tsx` | Local (Vitest) | E2 | passou |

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
