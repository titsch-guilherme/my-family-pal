---
id: VAL-RF-TAR-MODELO-001
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/caixa-de-tarefas/historias-de-usuario]
afeta: []
rf: RF-TAR-MODELO-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-TAR-MODELO-001 Guardar uma tarefa na caixa de tarefas

Requisito: [RF-TAR-MODELO-001](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/caixa-de-tarefas/historias-de-usuario/README.md#rf-tar-modelo-001--guardar-uma-tarefa-na-caixa-de-tarefas) · capacidade `caixa-de-tarefas` · matriz: [RF-TAR-MODELO-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-MODELO-001` | `ffeec8a0aedc4534` | — |
| Cenário | `Guardar ao criar` | `03199910c2888bd7` | — |
| Cenário | `Nome repetido` | `41d8dcf8a83d8408` | — |
| RN | `RN-TAR-MODELO-001` | `097be5b9d80edc86` | — |
| RN | `RN-TAR-MODELO-002` | `5585df198afcf2a6` | — |
| Contrato | `codigo/contratos/planner/commands/SaveTaskTemplate.v1.json` | `e15267bf00130fd2` | — |
| Contrato | `codigo/contratos/planner/events/TaskTemplateSaved.v1.json` | `29f9b2b4e5185be5` | — |
| Tela | `tarefas-e-calendario/CaixaTarefas` | `c34cd9342513e640` | — |
| Tela | `tarefas-e-calendario/FormularioTarefa` | `d990e1dfafaff174` | — |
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
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-MODELO-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Guardar ao criar |  |  |  |  |  |  |
| C02 Nome repetido |  |  |  |  |  |  |
| C01 Guardar ao criar | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-modelo.test.ts` | Local (Vitest) | E1 | passou |
| C02 Nome repetido | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-modelo.test.ts` | Local (Vitest) | E1 | passou |
| C01 Guardar ao criar | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-modelo.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Nome repetido | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-modelo.test.tsx` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `85f55a8d4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#607; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-31 | `63cca09ded` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1102; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
