---
id: VAL-RF-TAR-CALENDARIO-006
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia/historias-de-usuario]
afeta: []
rf: RF-TAR-CALENDARIO-006
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-TAR-CALENDARIO-006 Ver no calendário o que vem de outros módulos

Requisito: [RF-TAR-CALENDARIO-006](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia/historias-de-usuario/README.md#rf-tar-calendario-006--ver-no-calendário-o-que-vem-de-outros-módulos-decidido-em-2026-12-24-tar-p-15) · capacidade `calendario-da-familia` · matriz: [RF-TAR-CALENDARIO-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-CALENDARIO-006` | `d8a0bc289b3a0d4e` | — |
| Cenário | `Camadas desligadas no começo` | `09cf495b3f268a2f` | — |
| Cenário | `Ligar tarefas domésticas` | `374e90a039bb6056` | — |
| Cenário | `Só o que a pessoa já pode ver` | `31f8d2d5e06ebef2` | — |
| Cenário | `Um módulo falhou` | `f9da3365efe00bb4` | — |
| RN | `RN-TAR-CALENDARIO-010` | `38d038919dec84e7` | — |
| RN | `RN-TAR-CALENDARIO-011` | `9edf2afbdde6f19e` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `02a8cf1e7fd041b5` | — |
| Contrato | `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` | `47967893383123f2` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-CALENDARIO-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Camadas desligadas no começo |  |  |  |  |  |  |
| C02 Ligar tarefas domésticas |  |  |  |  |  |  |
| C03 Só o que a pessoa já pode ver |  |  |  |  |  |  |
| C04 Um módulo falhou |  |  |  |  |  |  |
| C01 Camadas desligadas no começo | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-calendario.test.ts` | Local (Vitest) | E1 | passou |
| C02 Ligar tarefas domésticas | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-calendario.test.ts` | Local (Vitest) | E1 | passou |
| C03 Só o que a pessoa já pode ver | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-calendario.test.ts` | Local (Vitest) | E1 | passou |
| C04 Um módulo falhou | tar | — | N/A — cada módulo responde por si; quem junta as camadas é o app | — | — | — |
| C01 Camadas desligadas no começo | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-004-006.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Ligar tarefas domésticas | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-004-006.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Só o que a pessoa já pode ver | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-004-006.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Um módulo falhou | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-004-006.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Um módulo falhou | web | unitário | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-domain.test.ts` | Local (Vitest) | E3 | passou |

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
