---
id: ESP-RF-SAU-EXECUCAO-015
status: gerado
rf: RF-SAU-EXECUCAO-015
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-28
---

# RF-SAU-EXECUCAO-015 — Treino em andamento à vista nas telas principais

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-SAU-EXECUCAO-015](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-015--treino-em-andamento-à-vista-nas-telas-principais) · capacidade `execucao-de-treino` · revisão: aprovado em 2026-12-19-r31 · registro de validação: `06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-015.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `app-android` | [app-android.md](app-android.md) | implementada | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`QRY-GetActiveWorkoutSession` ([GetActiveWorkoutSession.v1.json](../../../../codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[Objetivos](../../../../05-design/telas/3-aprovado/saude-e-exercicios/Objetivos/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, Button, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, NavigationRail, ProgressBar, SegmentedControl, SessionBar, Sheet, Snackbar, TabBar, TopBar
