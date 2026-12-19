---
id: ESP-RF-SAU-PROGRESSO-009
status: gerado
rf: RF-SAU-PROGRESSO-009
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-19
---

# RF-SAU-PROGRESSO-009 — Peso e medidas na unidade do usuário

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-SAU-PROGRESSO-009](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario/README.md#rf-sau-progresso-009--peso-e-medidas-na-unidade-do-usuário) · capacidade `progresso` · revisão: aprovado em 2026-12-19-r28 · registro de validação: `06-qualidade/validacoes/03-saude-e-exercicios/progresso/RF-SAU-PROGRESSO-009.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`QRY-GetMyPreferences` ([GetMyPreferences.v1.json](../../../../codigo/contratos/family/queries/GetMyPreferences.v1.json)), `CMD-RecordProgress` ([RecordProgress.v1.json](../../../../codigo/contratos/health/commands/RecordProgress.v1.json)), `CMD-CreateGoal` ([CreateGoal.v1.json](../../../../codigo/contratos/health/commands/CreateGoal.v1.json)), `QRY-GetProgressHistory` ([GetProgressHistory.v1.json](../../../../codigo/contratos/health/queries/GetProgressHistory.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[AvaliacaoCorporal](../../../../05-design/telas/3-aprovado/saude-e-exercicios/AvaliacaoCorporal/README.md), [Objetivos](../../../../05-design/telas/3-aprovado/saude-e-exercicios/Objetivos/README.md), [Progresso](../../../../05-design/telas/3-aprovado/saude-e-exercicios/Progresso/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, Button, Card, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, NavigationRail, ProgressBar, ProgressChart, SegmentedControl, Sheet, Snackbar, StatGroup, TabBar, TopBar
