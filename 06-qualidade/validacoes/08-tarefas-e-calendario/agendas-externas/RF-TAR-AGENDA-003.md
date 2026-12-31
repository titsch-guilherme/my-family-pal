---
id: VAL-RF-TAR-AGENDA-003
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas/historias-de-usuario]
afeta: [servico-tarefas-e-calendario]
rf: RF-TAR-AGENDA-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-TAR-AGENDA-003 Escolher agendas, donos e o que mostrar

Requisito: [RF-TAR-AGENDA-003](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas/historias-de-usuario/README.md#rf-tar-agenda-003--escolher-agendas-donos-e-o-que-mostrar-decidido-em-2026-12-24-tar-p-11) · capacidade `agendas-externas` · matriz: [RF-TAR-AGENDA-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-AGENDA-003` | `c17ec294e6b09701` | — |
| Cenário | `Ligar uma agenda` | `95486d4817bce9e9` | — |
| Cenário | `Mostrar só "Ocupado"` | `b0d4318b2bf0ab87` | — |
| Cenário | `De quem é a agenda` | `6a5587bbe1242620` | — |
| Cenário | `Só quem conectou muda` | `b63e04dfc465abd9` | — |
| RN | `RN-TAR-AGENDA-006` | `0a07d2de41a9c69e` | — |
| RN | `RN-TAR-AGENDA-007` | `d4fd957607074891` | — |
| RN | `RN-TAR-AGENDA-008` | `c6efcaa07a1e15f5` | — |
| Contrato | `codigo/contratos/planner/events/ExternalCalendarUpdated.v1.json` | `277c1a1293627a89` | — |
| Contrato | `codigo/contratos/planner/queries/ListCalendarConnections.v1.json` | `2662408a165caedf` | — |
| Contrato | `codigo/contratos/planner/commands/UpdateExternalCalendar.v1.json` | `dc91eaf517831e9a` | — |
| Tela | `tarefas-e-calendario/AgendasConectadas` | `0addf9a6915e2d94` | — |
| Tela | `tarefas-e-calendario/Calendario` | `e26bc6f0f8a74509` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-AGENDA-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ligar uma agenda | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-link.test.ts` | Local (Vitest) | E1 | passou |
| C02 Mostrar só "Ocupado" | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-link.test.ts` | Local (Vitest) | E1 | passou |
| C03 De quem é a agenda | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-agenda.test.ts` | Local (Vitest) | E1 | passou |
| C04 Só quem conectou muda | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-link.test.ts` | Local (Vitest) | E1 | passou |
| C01 Ligar uma agenda | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-agenda-001-005.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Mostrar só "Ocupado" | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-agenda-002-006.test.tsx` | Local (Vitest) | E2 | passou |
| C03 De quem é a agenda | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-agenda-002-006.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Só quem conectou muda | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-agenda-002-006.test.tsx` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-31 | `14e761d04` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1108; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-31 | `2c014b2ac3` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#PRNUM; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
