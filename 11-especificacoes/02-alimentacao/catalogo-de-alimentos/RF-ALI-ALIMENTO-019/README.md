---
id: ESP-RF-ALI-ALIMENTO-019
status: gerado
rf: RF-ALI-ALIMENTO-019
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
atualizado: 2026-12-23
---

# RF-ALI-ALIMENTO-019 — Refeições em que o alimento entra no cardápio

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-ALIMENTO-019](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-019--refeições-em-que-o-alimento-entra-no-cardápio) · capacidade `catalogo-de-alimentos` · revisão: aprovado em 2026-12-19-r19 · registro de validação: `06-qualidade/validacoes/02-alimentacao/catalogo-de-alimentos/RF-ALI-ALIMENTO-019.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | a fazer | bloqueada |
| `app-android` | [app-android.md](app-android.md) | a fazer | bloqueada |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | bloqueada |
| `web-app` | [web-app.md](web-app.md) | a fazer | bloqueada |

## Contratos (costura entre componentes)

`CMD-SetFoodMenuMeals` ([SetFoodMenuMeals.v1.json](../../../../codigo/contratos/nutrition/commands/SetFoodMenuMeals.v1.json)), `QRY-GetFood` ([GetFood.v1.json](../../../../codigo/contratos/nutrition/queries/GetFood.v1.json)), `CMD-GenerateWeeklyMenu` ([GenerateWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json)), `QRY-GetWeeklyMenu` ([GetWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json)), `QRY-GetFoodDiary` ([GetFoodDiary.v1.json](../../../../codigo/contratos/nutrition/queries/GetFoodDiary.v1.json)), `EVT-FoodMenuMealsSet` ([FoodMenuMealsSet.v1.json](../../../../codigo/contratos/nutrition/events/FoodMenuMealsSet.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Alimentos](../../../../05-design/telas/3-aprovado/alimentacao/Alimentos/README.md) · componentes do design system: ActionDock, Badge, Banner, Button, Checkbox, Chip, EmptyState, Fab, Field, FoodItem, IconButton, ListItem, MacroSplit, NavigationRail, NutritionFacts, SegmentedControl, Sheet, Snackbar, TabBar, TopBar
