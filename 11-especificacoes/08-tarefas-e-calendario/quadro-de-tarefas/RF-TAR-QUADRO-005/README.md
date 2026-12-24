---
id: ESP-RF-TAR-QUADRO-005
status: gerado
rf: RF-TAR-QUADRO-005
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas]
afeta: [servico-tarefas-e-calendario, app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# RF-TAR-QUADRO-005 — Marcar e desmarcar como feita

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-TAR-QUADRO-005](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/historias-de-usuario/README.md#rf-tar-quadro-005--marcar-e-desmarcar-como-feita) · capacidade `quadro-de-tarefas` · revisão: aprovado em 2026-12-24-r03 · registro de validação: `06-qualidade/validacoes/08-tarefas-e-calendario/quadro-de-tarefas/RF-TAR-QUADRO-005.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-tarefas-e-calendario` | [servico-tarefas-e-calendario.md](servico-tarefas-e-calendario.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`CMD-CompleteTaskOccurrence` ([CompleteTaskOccurrence.v1.json](../../../../codigo/contratos/planner/commands/CompleteTaskOccurrence.v1.json)), `CMD-ReopenTaskOccurrence` ([ReopenTaskOccurrence.v1.json](../../../../codigo/contratos/planner/commands/ReopenTaskOccurrence.v1.json)), `EVT-TaskOccurrenceCompleted` ([TaskOccurrenceCompleted.v1.json](../../../../codigo/contratos/planner/events/TaskOccurrenceCompleted.v1.json)), `EVT-TaskOccurrenceReopened` ([TaskOccurrenceReopened.v1.json](../../../../codigo/contratos/planner/events/TaskOccurrenceReopened.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-tarefas-e-calendario`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-tarefas-e-calendario` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[QuadroTarefas](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/QuadroTarefas/README.md) · componentes do design system: ActionDock, Avatar, Banner, Button, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, NavigationRail, ProgressBar, SegmentedControl, Sheet, Skeleton, Snackbar, TabBar, TaskItem, TopBar, Widget
