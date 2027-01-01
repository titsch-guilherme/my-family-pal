---
id: ESP-RF-TAR-HABITO-004
status: gerado
rf: RF-TAR-HABITO-004
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/habitos-e-cronometro]
afeta: [app-android, app-ios, web-app]
atualizado: 2027-01-01
---

# RF-TAR-HABITO-004 — Usar o cronômetro

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-TAR-HABITO-004](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/habitos-e-cronometro/historias-de-usuario/README.md#rf-tar-habito-004--usar-o-cronômetro-decidido-em-2026-12-24-tar-p-24) · capacidade `habitos-e-cronometro` · revisão: aprovado em 2027-01-01-r11 · registro de validação: `06-qualidade/validacoes/08-tarefas-e-calendario/habitos-e-cronometro/RF-TAR-HABITO-004.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`CMD-CompleteTaskOccurrence` ([CompleteTaskOccurrence.v1.json](../../../../codigo/contratos/planner/commands/CompleteTaskOccurrence.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[Cronometro](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/Cronometro/README.md) · componentes do design system: ActionDock, Button, IconButton, NavigationRail, SegmentedControl, Snackbar, TopBar
