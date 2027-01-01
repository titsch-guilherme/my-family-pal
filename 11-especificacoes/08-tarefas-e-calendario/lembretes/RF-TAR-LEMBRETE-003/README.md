---
id: ESP-RF-TAR-LEMBRETE-003
status: gerado
rf: RF-TAR-LEMBRETE-003
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes]
afeta: [servico-tarefas-e-calendario, servico-notificacoes, app-android, app-ios, web-app]
atualizado: 2026-12-31
---

# RF-TAR-LEMBRETE-003 — Lembrar de um evento

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-TAR-LEMBRETE-003](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/historias-de-usuario/README.md#rf-tar-lembrete-003--lembrar-de-um-evento) · capacidade `lembretes` · revisão: aprovado em 2026-12-24-r03 · registro de validação: `06-qualidade/validacoes/08-tarefas-e-calendario/lembretes/RF-TAR-LEMBRETE-003.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-tarefas-e-calendario` | [servico-tarefas-e-calendario.md](servico-tarefas-e-calendario.md) | em implementação | pronta |
| `servico-notificacoes` | [servico-notificacoes.md](servico-notificacoes.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`CMD-CreateEvent` ([CreateEvent.v1.json](../../../../codigo/contratos/planner/commands/CreateEvent.v1.json)), `CMD-UpdateEvent` ([UpdateEvent.v1.json](../../../../codigo/contratos/planner/commands/UpdateEvent.v1.json)), `EVT-ReminderScheduled` ([ReminderScheduled.v1.json](../../../../codigo/contratos/planner/events/ReminderScheduled.v1.json)), `EVT-ReminderCancelled` ([ReminderCancelled.v1.json](../../../../codigo/contratos/planner/events/ReminderCancelled.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-tarefas-e-calendario`, `servico-notificacoes`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-tarefas-e-calendario` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[FormularioEvento](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/FormularioEvento/README.md), [Lembretes](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/Lembretes/README.md) · componentes do design system: ActionDock, Avatar, Banner, Button, Checkbox, Chip, DatePicker, Field, IconButton, ListItem, NavigationRail, SegmentedControl, Sheet, Snackbar, TopBar
