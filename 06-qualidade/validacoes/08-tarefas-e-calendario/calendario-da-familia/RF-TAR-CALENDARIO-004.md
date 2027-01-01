---
id: VAL-RF-TAR-CALENDARIO-004
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia/historias-de-usuario]
afeta: []
rf: RF-TAR-CALENDARIO-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-TAR-CALENDARIO-004 Filtrar o calendário

Requisito: [RF-TAR-CALENDARIO-004](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia/historias-de-usuario/README.md#rf-tar-calendario-004--filtrar-o-calendário) · capacidade `calendario-da-familia` · matriz: [RF-TAR-CALENDARIO-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-CALENDARIO-004` | `ab3f6d4692477d78` | — |
| Cenário | `Por membro` | `8028db31dc2e2009` | — |
| Cenário | `Por agenda` | `3af4cd08367a66a7` | — |
| RN | `RN-TAR-CALENDARIO-008` | `4e843016fdd43747` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-CALENDARIO-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Por membro |  |  |  |  |  |  |
| C02 Por agenda |  |  |  |  |  |  |
| C01 Por membro | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-004-006.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Por agenda | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-agenda-002-006.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Por membro | web | unitário | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-domain.test.ts` | Local (Vitest) | E2 | passou |
| C02 Por agenda | web | unitário | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-domain.test.ts` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-31 | `2c014b2ac3` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1132; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2027-01-01 | `fb989c0515` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1132; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
