---
id: ESP-RF-TAR-HABITO-001
status: gerado
rf: RF-TAR-HABITO-001
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/habitos-e-cronometro]
afeta: [servico-tarefas-e-calendario, app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# RF-TAR-HABITO-001 — Ver o histórico de um hábito

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-TAR-HABITO-001](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/habitos-e-cronometro/historias-de-usuario/README.md#rf-tar-habito-001--ver-o-histórico-de-um-hábito) · capacidade `habitos-e-cronometro` · revisão: aprovado em 2026-12-24-r03 · registro de validação: `06-qualidade/validacoes/08-tarefas-e-calendario/habitos-e-cronometro/RF-TAR-HABITO-001.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-tarefas-e-calendario` | [servico-tarefas-e-calendario.md](servico-tarefas-e-calendario.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`QRY-GetHabitProgress` ([GetHabitProgress.v1.json](../../../../codigo/contratos/planner/queries/GetHabitProgress.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-tarefas-e-calendario`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-tarefas-e-calendario` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Habito](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/Habito/README.md), [QuadroTarefas](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/QuadroTarefas/README.md) · componentes do design system: ActionDock, Avatar, Banner, Button, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, MonthGrid, NavigationRail, ProgressBar, SegmentedControl, Sheet, Skeleton, Snackbar, StatGroup, TabBar, TaskItem, TopBar, Widget
