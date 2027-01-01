---
id: ESP-RF-ALI-DIARIO-021
status: gerado
rf: RF-ALI-DIARIO-021
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar]
afeta: [app-android, app-ios, web-app]
atualizado: 2027-01-01
---

# RF-ALI-DIARIO-021 — Registrar mesmo saindo da tela

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-DIARIO-021](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-021--registrar-mesmo-saindo-da-tela) · capacidade `diario-alimentar` · revisão: aprovado em 2027-01-01-r40 · registro de validação: `06-qualidade/validacoes/02-alimentacao/diario-alimentar/RF-ALI-DIARIO-021.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`CMD-LogFood` ([LogFood.v1.json](../../../../codigo/contratos/nutrition/commands/LogFood.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[AdicionarAlimento](../../../../05-design/telas/3-aprovado/alimentacao/AdicionarAlimento/README.md) · componentes do design system: ActionDock, Banner, Button, Chip, EmptyState, EnergySummaryCompact, Field, FoodItem, IconButton, ListItem, MacroSplit, NavigationRail, NutritionFacts, ScannerFrame, Sheet, Slider, Snackbar, TopBar
