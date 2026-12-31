---
id: VAL-RF-TAR-AGENDA-006
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas/historias-de-usuario]
afeta: [servico-tarefas-e-calendario]
rf: RF-TAR-AGENDA-006
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-TAR-AGENDA-006 Desconectar uma agenda ou conta

Requisito: [RF-TAR-AGENDA-006](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas/historias-de-usuario/README.md#rf-tar-agenda-006--desconectar-uma-agenda-ou-conta) · capacidade `agendas-externas` · matriz: [RF-TAR-AGENDA-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-AGENDA-006` | `c1bc8d2213418f12` | — |
| Cenário | `Desconectar a conta` | `8798baed8f94ee45` | — |
| Cenário | `Sair da família` | `7505c744508e65f0` | — |
| Cenário | `Tirar um link` | `107c79fb8afb1dde` | — |
| RN | `RN-TAR-AGENDA-012` | `7aeacba80f86dff4` | — |
| Contrato | `codigo/contratos/planner/events/CalendarAccountDisconnected.v1.json` | `b679b04ce8649ac5` | — |
| Contrato | `codigo/contratos/planner/commands/DisconnectCalendarAccount.v1.json` | `44aa213e10cf1543` | — |
| Contrato | `codigo/contratos/planner/events/ExternalCalendarRemoved.v1.json` | `be0867932c92b766` | — |
| Contrato | `codigo/contratos/planner/commands/RemoveExternalCalendar.v1.json` | `c094ffba9aa9986f` | — |
| Tela | `tarefas-e-calendario/AgendasConectadas` | `0addf9a6915e2d94` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-AGENDA-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Desconectar a conta | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-google.test.ts` | Local (Vitest) | E2 | passou |
| C02 Sair da família | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-link.test.ts` | Local (Vitest) | E1 | passou |
| C03 Tirar um link | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-link.test.ts` | Local (Vitest) | E1 | passou |
| C01 Desconectar a conta | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-agenda-002-006.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Sair da família | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-agenda-002-006.test.tsx` | Local (Vitest) | E3 | passou |
| C03 Tirar um link | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-agenda-002-006.test.tsx` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-31 | `14e761d04` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1108; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-31 | `5a90910bf` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1109; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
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
