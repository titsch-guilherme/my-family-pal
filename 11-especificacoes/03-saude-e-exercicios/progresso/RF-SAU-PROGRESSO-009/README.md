---
id: ESP-RF-SAU-PROGRESSO-009
status: gerado
rf: RF-SAU-PROGRESSO-009
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-30
---

# RF-SAU-PROGRESSO-009 — Peso e medidas na unidade do usuário

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-SAU-PROGRESSO-009](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario/README.md#rf-sau-progresso-009--peso-e-medidas-na-unidade-do-usuário) · capacidade `progresso` · revisão: aprovado em 2026-12-19-r28 · registro de validação: `06-qualidade/validacoes/03-saude-e-exercicios/progresso/RF-SAU-PROGRESSO-009.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `app-android` | [app-android.md](app-android.md) | implementada | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | implementada | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

sem contrato próprio (o serviço só guarda kg e cm; a unidade é da preferência de quem usa o app)

## Ordem e paralelismo

Sem contrato: os componentes (`app-android`, `app-ios`, `web-app`) são independentes entre si.

## Design

[AvaliacaoCorporal](../../../../05-design/telas/3-aprovado/saude-e-exercicios/AvaliacaoCorporal/README.md), [Objetivos](../../../../05-design/telas/3-aprovado/saude-e-exercicios/Objetivos/README.md), [Progresso](../../../../05-design/telas/3-aprovado/saude-e-exercicios/Progresso/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, Button, Card, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, NavigationRail, ProgressBar, ProgressChart, SegmentedControl, SessionBar, Sheet, Snackbar, StatGroup, TabBar, TopBar
