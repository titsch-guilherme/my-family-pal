---
id: VAL-RF-TAR-CALENDARIO-001
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia/historias-de-usuario]
afeta: []
rf: RF-TAR-CALENDARIO-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-TAR-CALENDARIO-001 Ver o calendário da família

Requisito: [RF-TAR-CALENDARIO-001](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia/historias-de-usuario/README.md#rf-tar-calendario-001--ver-o-calendário-da-família) · capacidade `calendario-da-familia` · matriz: [RF-TAR-CALENDARIO-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-CALENDARIO-001` | `461f5a89c9dae3ad` | — |
| Cenário | `Mês` | `4c1a69827ad59085` | — |
| Cenário | `Semana` | `31cb904627dd7342` | — |
| Cenário | `Agenda` | `bbde0b3025454fcd` | — |
| Cenário | `Eventos que já passaram` | `34aed235c6ee1b28` | — |
| Cenário | `Vários dias` | `72f9e7f962dd8438` | — |
| Cenário | `Outro fuso` | `f9abc0d47ee763af` | — |
| RN | `RN-TAR-CALENDARIO-001` | `529e9289f9f7090c` | — |
| RN | `RN-TAR-CALENDARIO-002` | `8262173e7cb82e31` | — |
| RN | `RN-TAR-CALENDARIO-003` | `931508a3bd6420a1` | — |
| Contrato | `codigo/contratos/planner/queries/GetEvent.v1.json` | `714b703e37f8b4d7` | — |
| Contrato | `codigo/contratos/planner/queries/ListCalendarEntries.v1.json` | `64c1ebce0ed1bb27` | — |
| Tela | `tarefas-e-calendario/Calendario` | `e26bc6f0f8a74509` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-CALENDARIO-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Mês |  |  |  |  |  |  |
| C02 Semana |  |  |  |  |  |  |
| C03 Agenda |  |  |  |  |  |  |
| C04 Eventos que já passaram |  |  |  |  |  |  |
| C05 Vários dias |  |  |  |  |  |  |
| C06 Outro fuso |  |  |  |  |  |  |
| C01 Mês | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-calendario.test.ts` | Local (Vitest) | E1 | passou |
| C02 Semana | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-calendario.test.ts` | Local (Vitest) | E1 | passou |
| C03 Agenda | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-calendario.test.ts` | Local (Vitest) | E1 | passou |
| C05 Vários dias | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-calendario.test.ts` | Local (Vitest) | E1 | passou |
| C04 Eventos que já passaram | tar | — | N/A — o que já passou depende da hora do aparelho | — | — | — |
| C06 Outro fuso | tar | — | N/A — o fuso é do aparelho; o serviço responde em UTC (DEC-1244) | — | — | — |
| C01 Mês | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-001.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Semana | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-001.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Agenda | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-001.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Eventos que já passaram | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-001.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Vários dias | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-001.test.tsx` | Local (Vitest) | E2 | passou |
| C06 Outro fuso | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-001.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Eventos que já passaram | web | unitário | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-domain.test.ts` | Local (Vitest) | E3 | passou |
| C06 Outro fuso | web | unitário | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-domain.test.ts` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-31 | `6665c64e7` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1107; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-31 | `2c014b2ac3` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1132; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E3 | 2027-01-01 | `fb989c0515` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1132; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
