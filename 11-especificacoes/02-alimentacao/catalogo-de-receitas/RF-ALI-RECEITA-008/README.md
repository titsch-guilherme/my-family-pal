---
id: ESP-RF-ALI-RECEITA-008
status: gerado
rf: RF-ALI-RECEITA-008
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# RF-ALI-RECEITA-008 — Ingrediente numa medida do alimento

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-RECEITA-008](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario/README.md#rf-ali-receita-008--ingrediente-numa-medida-do-alimento) · capacidade `catalogo-de-receitas` · revisão: aprovado em 2026-12-12-r02 · registro de validação: `06-qualidade/validacoes/02-alimentacao/catalogo-de-receitas/RF-ALI-RECEITA-008.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | em implementação | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`CMD-CreateRecipe` ([CreateRecipe.v1.json](../../../../codigo/contratos/nutrition/commands/CreateRecipe.v1.json)), `CMD-UpdateRecipe` ([UpdateRecipe.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateRecipe.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Receitas](../../../../05-design/telas/3-aprovado/alimentacao/Receitas/README.md) · fluxos: [02-planejar-a-semana](../../../../05-design/fluxos/3-aprovado/alimentacao/02-planejar-a-semana/README.md) · componentes do design system: ActionDock, Badge, Banner, Button, Card, Checkbox, Chip, EmptyState, Fab, Field, FoodItem, IconButton, ListItem, MacroSplit, NavigationRail, NutritionFacts, Sheet, Snackbar, TabBar, TopBar
