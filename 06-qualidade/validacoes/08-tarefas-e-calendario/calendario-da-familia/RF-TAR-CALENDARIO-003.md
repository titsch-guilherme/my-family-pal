---
id: VAL-RF-TAR-CALENDARIO-003
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia/historias-de-usuario]
afeta: []
rf: RF-TAR-CALENDARIO-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-TAR-CALENDARIO-003 Editar e excluir um evento

Requisito: [RF-TAR-CALENDARIO-003](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia/historias-de-usuario/README.md#rf-tar-calendario-003--editar-e-excluir-um-evento) · capacidade `calendario-da-familia` · matriz: [RF-TAR-CALENDARIO-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-CALENDARIO-003` | `e5cf017486d9c557` | — |
| Cenário | `Mudar só uma vez` | `ab14b51f9698546e` | — |
| Cenário | `Excluir os próximos` | `f9fc897e5ece2062` | — |
| Cenário | `Evento de agenda conectada` | `5be80e3f87786131` | — |
| RN | `RN-TAR-CALENDARIO-005` | `094929a8e2db4a3d` | — |
| RN | `RN-TAR-CALENDARIO-006` | `940d02e4201e8d8f` | — |
| RN | `RN-TAR-CALENDARIO-007` | `7c06c9b996adf341` | — |
| Contrato | `codigo/contratos/planner/events/CalendarEventDeleted.v1.json` | `adfe5604ce23b48d` | — |
| Contrato | `codigo/contratos/planner/events/CalendarEventUpdated.v1.json` | `1080fed2d7b0ae34` | — |
| Contrato | `codigo/contratos/planner/commands/DeleteEvent.v1.json` | `afd2d065762c94ac` | — |
| Contrato | `codigo/contratos/planner/commands/UpdateEvent.v1.json` | `1b45cfbb09a08712` | — |
| Tela | `tarefas-e-calendario/Calendario` | `e26bc6f0f8a74509` | — |
| Tela | `tarefas-e-calendario/FormularioEvento` | `9d583da72437a98c` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `DatePicker` | `c4b326c3acb4046a` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `EventItem` | `8f0b1cf7c3e7b123` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MonthGrid` | `80db64f978f300b8` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Skeleton` | `8c231d77db883013` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-CALENDARIO-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Mudar só uma vez |  |  |  |  |  |  |
| C02 Excluir os próximos |  |  |  |  |  |  |
| C03 Evento de agenda conectada |  |  |  |  |  |  |
| C01 Mudar só uma vez | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-calendario.test.ts` | Local (Vitest) | E1 | passou |
| C02 Excluir os próximos | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-calendario.test.ts` | Local (Vitest) | E1 | passou |
| C03 Evento de agenda conectada | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-agenda.test.ts` | Local (Vitest) | E2 | passou |
| C01 Mudar só uma vez | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-003.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Excluir os próximos | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-003.test.tsx` | Local (Vitest) | E3 | passou |
| C03 Evento de agenda conectada | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-agenda-002-006.test.tsx` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-31 | `6665c64e7` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1107; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-31 | `14e761d046` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1108; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E3 | 2026-12-31 | `2c014b2ac3` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#PRNUM; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
