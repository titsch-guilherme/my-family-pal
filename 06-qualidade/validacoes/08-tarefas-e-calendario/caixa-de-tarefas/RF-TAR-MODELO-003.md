---
id: VAL-RF-TAR-MODELO-003
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/caixa-de-tarefas/historias-de-usuario]
afeta: []
rf: RF-TAR-MODELO-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-TAR-MODELO-003 Mudar e excluir modelos

Requisito: [RF-TAR-MODELO-003](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/caixa-de-tarefas/historias-de-usuario/README.md#rf-tar-modelo-003--mudar-e-excluir-modelos) · capacidade `caixa-de-tarefas` · matriz: [RF-TAR-MODELO-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-MODELO-003` | `ea0299b7796c434f` | — |
| Cenário | `Mudar um modelo` | `85245a4452b62ee4` | — |
| Cenário | `Excluir um modelo` | `e1d882dcaa0f77df` | — |
| RN | `RN-TAR-MODELO-003` | `022d1e46c2ca798a` | — |
| RN | `RN-TAR-MODELO-004` | `2fcf7b4d5e805cd0` | — |
| Contrato | `codigo/contratos/planner/commands/DeleteTaskTemplate.v1.json` | `646104b2eb3520fb` | — |
| Contrato | `codigo/contratos/planner/events/TaskTemplateDeleted.v1.json` | `e4fccd1149708781` | — |
| Contrato | `codigo/contratos/planner/commands/UpdateTaskTemplate.v1.json` | `b7abe29910a4379a` | — |
| Tela | `tarefas-e-calendario/CaixaTarefas` | `c34cd9342513e640` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `DatePicker` | `c4b326c3acb4046a` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-MODELO-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Mudar um modelo |  |  |  |  |  |  |
| C02 Excluir um modelo |  |  |  |  |  |  |
| C01 Mudar um modelo | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-modelo.test.ts` | Local (Vitest) | E1 | passou |
| C02 Excluir um modelo | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-modelo.test.ts` | Local (Vitest) | E1 | passou |
| C01 Mudar um modelo | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-modelo.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Excluir um modelo | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-modelo.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Modelo que se repete todo mês | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-modelo.test.ts` | Local (Vitest) | E3 | passou |
| C03 Modelo que se repete todo mês | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-modelo.test.tsx` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `85f55a8d4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#607; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-31 | `63cca09ded` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1102; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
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
