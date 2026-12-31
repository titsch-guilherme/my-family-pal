---
id: ESP-RF-TAR-AGENDA-005
status: gerado
rf: RF-TAR-AGENDA-005
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas]
afeta: [servico-tarefas-e-calendario, app-android, app-ios, web-app]
atualizado: 2026-12-31
---

# RF-TAR-AGENDA-005 — Avisar e reconectar quando a conexão cai

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-TAR-AGENDA-005](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas/historias-de-usuario/README.md#rf-tar-agenda-005--avisar-e-reconectar-quando-a-conexão-cai) · capacidade `agendas-externas` · revisão: aprovado em 2026-12-24-r03 · registro de validação: `06-qualidade/validacoes/08-tarefas-e-calendario/agendas-externas/RF-TAR-AGENDA-005.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-tarefas-e-calendario` | [servico-tarefas-e-calendario.md](servico-tarefas-e-calendario.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`QRY-ListCalendarConnections` ([ListCalendarConnections.v1.json](../../../../codigo/contratos/planner/queries/ListCalendarConnections.v1.json)), `CMD-StartCalendarConnection` ([StartCalendarConnection.v1.json](../../../../codigo/contratos/planner/commands/StartCalendarConnection.v1.json)), `CMD-FinishCalendarConnection` ([FinishCalendarConnection.v1.json](../../../../codigo/contratos/planner/commands/FinishCalendarConnection.v1.json)), `EVT-CalendarConnectionBroken` ([CalendarConnectionBroken.v1.json](../../../../codigo/contratos/planner/events/CalendarConnectionBroken.v1.json)), `CMD-SubscribeCalendarLink` ([SubscribeCalendarLink.v1.json](../../../../codigo/contratos/planner/commands/SubscribeCalendarLink.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-tarefas-e-calendario`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-tarefas-e-calendario` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[AgendasConectadas](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/AgendasConectadas/README.md), [Calendario](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/Calendario/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, Button, Checkbox, Chip, EmptyState, EventItem, Field, IconButton, ListItem, MonthGrid, NavigationRail, SegmentedControl, Sheet, Skeleton, Snackbar, TabBar, TopBar
