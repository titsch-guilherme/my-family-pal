---
id: ESP-RF-TAR-AGENDA-006
status: gerado
rf: RF-TAR-AGENDA-006
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas]
afeta: [servico-tarefas-e-calendario, app-android, app-ios, web-app]
atualizado: 2026-12-31
---

# RF-TAR-AGENDA-006 — Desconectar uma agenda ou conta

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-TAR-AGENDA-006](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas/historias-de-usuario/README.md#rf-tar-agenda-006--desconectar-uma-agenda-ou-conta) · capacidade `agendas-externas` · revisão: aprovado em 2026-12-24-r03 · registro de validação: `06-qualidade/validacoes/08-tarefas-e-calendario/agendas-externas/RF-TAR-AGENDA-006.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-tarefas-e-calendario` | [servico-tarefas-e-calendario.md](servico-tarefas-e-calendario.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`CMD-DisconnectCalendarAccount` ([DisconnectCalendarAccount.v1.json](../../../../codigo/contratos/planner/commands/DisconnectCalendarAccount.v1.json)), `CMD-RemoveExternalCalendar` ([RemoveExternalCalendar.v1.json](../../../../codigo/contratos/planner/commands/RemoveExternalCalendar.v1.json)), `EVT-CalendarAccountDisconnected` ([CalendarAccountDisconnected.v1.json](../../../../codigo/contratos/planner/events/CalendarAccountDisconnected.v1.json)), `EVT-ExternalCalendarRemoved` ([ExternalCalendarRemoved.v1.json](../../../../codigo/contratos/planner/events/ExternalCalendarRemoved.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-tarefas-e-calendario`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-tarefas-e-calendario` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[AgendasConectadas](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/AgendasConectadas/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, Button, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, NavigationRail, SegmentedControl, Sheet, Snackbar, TopBar
