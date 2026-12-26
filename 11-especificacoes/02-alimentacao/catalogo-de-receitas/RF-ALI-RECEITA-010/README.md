---
id: ESP-RF-ALI-RECEITA-010
status: gerado
rf: RF-ALI-RECEITA-010
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
atualizado: 2026-12-26
---

# RF-ALI-RECEITA-010 — Ver as receitas do app e adicionar à família

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-RECEITA-010](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario/README.md#rf-ali-receita-010--ver-as-receitas-do-app-e-adicionar-à-família) · capacidade `catalogo-de-receitas` · revisão: aprovado em 2026-12-19-r19 · registro de validação: `06-qualidade/validacoes/02-alimentacao/catalogo-de-receitas/RF-ALI-RECEITA-010.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | implementada | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`QRY-SearchBaseRecipes` ([SearchBaseRecipes.v1.json](../../../../codigo/contratos/nutrition/queries/SearchBaseRecipes.v1.json)), `QRY-GetBaseRecipe` ([GetBaseRecipe.v1.json](../../../../codigo/contratos/nutrition/queries/GetBaseRecipe.v1.json)), `CMD-AddRecipeToFamily` ([AddRecipeToFamily.v1.json](../../../../codigo/contratos/nutrition/commands/AddRecipeToFamily.v1.json)), `EVT-RecipeCreated` ([RecipeCreated.v1.json](../../../../codigo/contratos/nutrition/events/RecipeCreated.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Receitas](../../../../05-design/telas/3-aprovado/alimentacao/Receitas/README.md) · componentes do design system: ActionDock, Badge, Banner, Button, Card, Checkbox, Chip, EmptyState, Fab, Field, FoodItem, IconButton, ListItem, MacroSplit, NavigationRail, NutritionFacts, Sheet, Snackbar, TabBar, TopBar
