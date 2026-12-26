---
id: ESP-RF-ALI-COMPRAS-008
status: gerado
rf: RF-ALI-COMPRAS-008
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-26
---

# RF-ALI-COMPRAS-008 — Abrir a lista de qualquer seção da Alimentação

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-COMPRAS-008](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario/README.md#rf-ali-compras-008--abrir-a-lista-de-qualquer-seção-da-alimentação) · capacidade `lista-de-compras` · revisão: aprovado em 2026-12-26-r32 · registro de validação: `06-qualidade/validacoes/02-alimentacao/lista-de-compras/RF-ALI-COMPRAS-008.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`QRY-GetShoppingList` ([GetShoppingList.v1.json](../../../../codigo/contratos/nutrition/queries/GetShoppingList.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[Alimentos](../../../../05-design/telas/3-aprovado/alimentacao/Alimentos/README.md), [Cardapio](../../../../05-design/telas/3-aprovado/alimentacao/Cardapio/README.md), [Diario](../../../../05-design/telas/3-aprovado/alimentacao/Diario/README.md), [ListaDeCompras](../../../../05-design/telas/3-aprovado/alimentacao/ListaDeCompras/README.md), [Receitas](../../../../05-design/telas/3-aprovado/alimentacao/Receitas/README.md) · componentes do design system: Accordion, ActionDock, Avatar, Badge, Banner, BannerStack, Button, Card, Checkbox, Chip, EmptyState, EnergySummary, Fab, Field, FoodItem, IconButton, ListItem, MacroSplit, MealCard, MealLog, NavigationRail, NutritionFacts, ProgressBar, ScannerFrame, SegmentedControl, SetupGuide, Sheet, Skeleton, Snackbar, TabBar, TopBar
