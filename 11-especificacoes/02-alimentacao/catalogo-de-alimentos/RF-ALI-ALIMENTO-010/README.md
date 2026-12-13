---
id: ESP-RF-ALI-ALIMENTO-010
status: gerado
rf: RF-ALI-ALIMENTO-010
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# RF-ALI-ALIMENTO-010 — Medidas do alimento ("Quanto?")

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-ALIMENTO-010](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-010--medidas-do-alimento-quanto) · capacidade `catalogo-de-alimentos` · revisão: aprovado em 2026-12-12-r02 · registro de validação: `06-qualidade/validacoes/02-alimentacao/catalogo-de-alimentos/RF-ALI-ALIMENTO-010.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | em implementação | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`CMD-AddFoodMeasure` ([AddFoodMeasure.v1.json](../../../../codigo/contratos/nutrition/commands/AddFoodMeasure.v1.json)), `QRY-GetFood` ([GetFood.v1.json](../../../../codigo/contratos/nutrition/queries/GetFood.v1.json)), `EVT-FoodUpdated` ([FoodUpdated.v1.json](../../../../codigo/contratos/nutrition/events/FoodUpdated.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[AdicionarAlimento](../../../../05-design/telas/3-aprovado/alimentacao/AdicionarAlimento/README.md), [Alimentos](../../../../05-design/telas/3-aprovado/alimentacao/Alimentos/README.md) · fluxos: [01-registrar-no-diario](../../../../05-design/fluxos/3-aprovado/alimentacao/01-registrar-no-diario/README.md), [03-meta-restricoes-e-catalogo](../../../../05-design/fluxos/3-aprovado/alimentacao/03-meta-restricoes-e-catalogo/README.md) · componentes do design system: ActionDock, Badge, Banner, Button, Checkbox, Chip, EmptyState, EnergySummaryCompact, Fab, Field, FoodItem, IconButton, ListItem, MacroSplit, NavigationRail, NutritionFacts, ScannerFrame, SegmentedControl, Sheet, Snackbar, TabBar, TopBar
