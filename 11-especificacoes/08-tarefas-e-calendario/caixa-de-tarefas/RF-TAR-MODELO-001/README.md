---
id: ESP-RF-TAR-MODELO-001
status: gerado
rf: RF-TAR-MODELO-001
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/caixa-de-tarefas]
afeta: [servico-tarefas-e-calendario, app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# RF-TAR-MODELO-001 — Guardar uma tarefa na caixa de tarefas

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-TAR-MODELO-001](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/caixa-de-tarefas/historias-de-usuario/README.md#rf-tar-modelo-001--guardar-uma-tarefa-na-caixa-de-tarefas) · capacidade `caixa-de-tarefas` · revisão: aprovado em 2026-12-24-r03 · registro de validação: `06-qualidade/validacoes/08-tarefas-e-calendario/caixa-de-tarefas/RF-TAR-MODELO-001.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-tarefas-e-calendario` | [servico-tarefas-e-calendario.md](servico-tarefas-e-calendario.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`CMD-SaveTaskTemplate` ([SaveTaskTemplate.v1.json](../../../../codigo/contratos/planner/commands/SaveTaskTemplate.v1.json)), `EVT-TaskTemplateSaved` ([TaskTemplateSaved.v1.json](../../../../codigo/contratos/planner/events/TaskTemplateSaved.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-tarefas-e-calendario`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-tarefas-e-calendario` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[CaixaTarefas](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/CaixaTarefas/README.md), [FormularioTarefa](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/FormularioTarefa/README.md) · componentes do design system: ActionDock, Avatar, Banner, Button, Checkbox, Chip, DatePicker, EmptyState, Field, IconButton, ListItem, NavigationRail, SegmentedControl, Sheet, Snackbar, TopBar
