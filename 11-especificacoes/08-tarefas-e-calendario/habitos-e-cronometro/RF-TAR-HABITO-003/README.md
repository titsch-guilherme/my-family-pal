---
id: ESP-RF-TAR-HABITO-003
status: gerado
rf: RF-TAR-HABITO-003
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/habitos-e-cronometro]
afeta: [servico-tarefas-e-calendario, app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# RF-TAR-HABITO-003 — Dar uma duração à tarefa

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-TAR-HABITO-003](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/habitos-e-cronometro/historias-de-usuario/README.md#rf-tar-habito-003--dar-uma-duração-à-tarefa-decidido-em-2026-12-24-tar-p-24) · capacidade `habitos-e-cronometro` · revisão: aprovado em 2026-12-24-r03 · registro de validação: `06-qualidade/validacoes/08-tarefas-e-calendario/habitos-e-cronometro/RF-TAR-HABITO-003.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-tarefas-e-calendario` | [servico-tarefas-e-calendario.md](servico-tarefas-e-calendario.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`CMD-CreateRoutine` ([CreateRoutine.v1.json](../../../../codigo/contratos/planner/commands/CreateRoutine.v1.json)), `CMD-CreateChore` ([CreateChore.v1.json](../../../../codigo/contratos/planner/commands/CreateChore.v1.json)), `CMD-UpdateTask` ([UpdateTask.v1.json](../../../../codigo/contratos/planner/commands/UpdateTask.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-tarefas-e-calendario`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-tarefas-e-calendario` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Cronometro](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/Cronometro/README.md), [FormularioTarefa](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/FormularioTarefa/README.md) · componentes do design system: ActionDock, Avatar, Banner, Button, Checkbox, Chip, DatePicker, Field, IconButton, ListItem, NavigationRail, SegmentedControl, Sheet, Snackbar, TopBar
