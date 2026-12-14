---
id: ESP-RF-ALI-DIARIO-009
status: gerado
rf: RF-ALI-DIARIO-009
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# RF-ALI-DIARIO-009 — Favoritos e recentes

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-DIARIO-009](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-009--favoritos-e-recentes) · capacidade `diario-alimentar` · revisão: aprovado em 2026-12-12-r02 · registro de validação: `06-qualidade/validacoes/02-alimentacao/diario-alimentar/RF-ALI-DIARIO-009.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | em implementação | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`CMD-SetFavoriteItem` ([SetFavoriteItem.v1.json](../../../../codigo/contratos/nutrition/commands/SetFavoriteItem.v1.json)), `QRY-ListRecentAndFavoriteItems` ([ListRecentAndFavoriteItems.v1.json](../../../../codigo/contratos/nutrition/queries/ListRecentAndFavoriteItems.v1.json)), `EVT-FavoriteItemSet` ([FavoriteItemSet.v1.json](../../../../codigo/contratos/nutrition/events/FavoriteItemSet.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[AdicionarAlimento](../../../../05-design/telas/3-aprovado/alimentacao/AdicionarAlimento/README.md) · fluxos: [01-registrar-no-diario](../../../../05-design/fluxos/3-aprovado/alimentacao/01-registrar-no-diario/README.md) · componentes do design system: ActionDock, Banner, Button, Chip, EmptyState, EnergySummaryCompact, Field, FoodItem, IconButton, ListItem, MacroSplit, NavigationRail, NutritionFacts, ScannerFrame, Sheet, Snackbar, TopBar
