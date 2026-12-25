---
id: ESP-RF-ALI-ALIMENTO-020
status: gerado
rf: RF-ALI-ALIMENTO-020
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
atualizado: 2026-12-25
---

# RF-ALI-ALIMENTO-020 — Usar um produto de marca do Open Food Facts

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-ALIMENTO-020](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-020--usar-um-produto-de-marca-do-open-food-facts) · capacidade `catalogo-de-alimentos` · revisão: aprovado em 2026-12-24-r25 · registro de validação: `06-qualidade/validacoes/02-alimentacao/catalogo-de-alimentos/RF-ALI-ALIMENTO-020.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | a fazer | bloqueada |
| `app-android` | [app-android.md](app-android.md) | a fazer | bloqueada |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | bloqueada |
| `web-app` | [web-app.md](web-app.md) | a fazer | bloqueada |

## Contratos (costura entre componentes)

`QRY-LookupFoodByBarcode` ([LookupFoodByBarcode.v1.json](../../../../codigo/contratos/nutrition/queries/LookupFoodByBarcode.v1.json)), `QRY-GetFood` ([GetFood.v1.json](../../../../codigo/contratos/nutrition/queries/GetFood.v1.json)), `QRY-SearchFoods` ([SearchFoods.v1.json](../../../../codigo/contratos/nutrition/queries/SearchFoods.v1.json)), `CMD-AddFoodToFamilyCatalog` ([AddFoodToFamilyCatalog.v1.json](../../../../codigo/contratos/nutrition/commands/AddFoodToFamilyCatalog.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[AdicionarAlimento](../../../../05-design/telas/3-aprovado/alimentacao/AdicionarAlimento/README.md), [Alimentos](../../../../05-design/telas/3-aprovado/alimentacao/Alimentos/README.md) · componentes do design system: ActionDock, Badge, Banner, Button, Checkbox, Chip, EmptyState, EnergySummaryCompact, Fab, Field, FoodItem, IconButton, ListItem, MacroSplit, NavigationRail, NutritionFacts, ScannerFrame, SegmentedControl, Sheet, Snackbar, TabBar, TopBar
