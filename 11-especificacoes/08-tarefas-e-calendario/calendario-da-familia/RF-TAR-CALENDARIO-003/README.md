---
id: ESP-RF-TAR-CALENDARIO-003
status: gerado
rf: RF-TAR-CALENDARIO-003
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia]
afeta: [servico-tarefas-e-calendario, app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# RF-TAR-CALENDARIO-003 — Editar e excluir um evento

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-TAR-CALENDARIO-003](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia/historias-de-usuario/README.md#rf-tar-calendario-003--editar-e-excluir-um-evento) · capacidade `calendario-da-familia` · revisão: aprovado em 2026-12-24-r03 · registro de validação: `06-qualidade/validacoes/08-tarefas-e-calendario/calendario-da-familia/RF-TAR-CALENDARIO-003.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-tarefas-e-calendario` | [servico-tarefas-e-calendario.md](servico-tarefas-e-calendario.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`CMD-UpdateEvent` ([UpdateEvent.v1.json](../../../../codigo/contratos/planner/commands/UpdateEvent.v1.json)), `CMD-DeleteEvent` ([DeleteEvent.v1.json](../../../../codigo/contratos/planner/commands/DeleteEvent.v1.json)), `EVT-CalendarEventUpdated` ([CalendarEventUpdated.v1.json](../../../../codigo/contratos/planner/events/CalendarEventUpdated.v1.json)), `EVT-CalendarEventDeleted` ([CalendarEventDeleted.v1.json](../../../../codigo/contratos/planner/events/CalendarEventDeleted.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-tarefas-e-calendario`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-tarefas-e-calendario` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Calendario](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/Calendario/README.md), [FormularioEvento](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/FormularioEvento/README.md) · componentes do design system: ActionDock, Avatar, Banner, Button, Checkbox, Chip, DatePicker, EmptyState, EventItem, Field, IconButton, ListItem, MonthGrid, NavigationRail, SegmentedControl, Sheet, Skeleton, Snackbar, TabBar, TopBar
