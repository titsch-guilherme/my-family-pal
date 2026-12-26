---
id: ESP-RF-ALI-ALIMENTO-022
status: gerado
rf: RF-ALI-ALIMENTO-022
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-26
---

# RF-ALI-ALIMENTO-022 — Escolher o ingrediente do alimento composto pelo código de barras

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-ALIMENTO-022](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-022--escolher-o-ingrediente-do-alimento-composto-pelo-código-de-barras) · capacidade `catalogo-de-alimentos` · revisão: aprovado em 2026-12-26-r31 · registro de validação: `06-qualidade/validacoes/02-alimentacao/catalogo-de-alimentos/RF-ALI-ALIMENTO-022.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`QRY-LookupFoodByBarcode` ([LookupFoodByBarcode.v1.json](../../../../codigo/contratos/nutrition/queries/LookupFoodByBarcode.v1.json)), `QRY-GetFood` ([GetFood.v1.json](../../../../codigo/contratos/nutrition/queries/GetFood.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[Alimentos](../../../../05-design/telas/3-aprovado/alimentacao/Alimentos/README.md) · componentes do design system: ActionDock, Badge, Banner, Button, Checkbox, Chip, EmptyState, Fab, Field, FoodItem, IconButton, ListItem, MacroSplit, NavigationRail, NutritionFacts, ScannerFrame, SegmentedControl, Sheet, Snackbar, TabBar, TopBar
