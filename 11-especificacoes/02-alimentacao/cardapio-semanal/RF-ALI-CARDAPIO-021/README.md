---
id: ESP-RF-ALI-CARDAPIO-021
status: gerado
rf: RF-ALI-CARDAPIO-021
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
atualizado: 2027-01-01
---

# RF-ALI-CARDAPIO-021 — Montar uma refeição com vários alimentos

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-CARDAPIO-021](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-021--montar-uma-refeição-com-vários-alimentos) · capacidade `cardapio-semanal` · revisão: aprovado em 2026-12-31-r38 · registro de validação: `06-qualidade/validacoes/02-alimentacao/cardapio-semanal/RF-ALI-CARDAPIO-021.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | a atualizar | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a atualizar | pronta |

## Contratos (costura entre componentes)

`CMD-UpdateMenuMeal` ([UpdateMenuMeal.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json)), `CMD-GenerateWeeklyMenu` ([GenerateWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json)), `CMD-LogPlannedMeal` ([LogPlannedMeal.v1.json](../../../../codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json)), `QRY-GetWeeklyMenu` ([GetWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json)), `QRY-PreviewMenuDay` ([PreviewMenuDay.v1.json](../../../../codigo/contratos/nutrition/queries/PreviewMenuDay.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[AdicionarAlimento](../../../../05-design/telas/3-aprovado/alimentacao/AdicionarAlimento/README.md), [Cardapio](../../../../05-design/telas/3-aprovado/alimentacao/Cardapio/README.md) · fluxos: [02-planejar-a-semana](../../../../05-design/fluxos/3-aprovado/alimentacao/02-planejar-a-semana/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, BannerStack, Button, Card, Checkbox, Chip, EmptyState, EnergySummaryCompact, Field, FoodItem, IconButton, ListItem, MacroSplit, MealCard, ModuleScene, NavigationRail, NutritionFacts, ProgressBar, ScannerFrame, SegmentedControl, SetupGuide, Sheet, Slider, Snackbar, StepProgress, TabBar, TopBar
