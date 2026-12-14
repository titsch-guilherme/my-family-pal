---
id: ESP-RF-ALI-ALIMENTO-012
status: gerado
rf: RF-ALI-ALIMENTO-012
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# RF-ALI-ALIMENTO-012 — Categoria do alimento

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-ALIMENTO-012](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-012--categoria-do-alimento) · capacidade `catalogo-de-alimentos` · revisão: aprovado em 2026-12-12-r03 · registro de validação: `06-qualidade/validacoes/02-alimentacao/catalogo-de-alimentos/RF-ALI-ALIMENTO-012.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | em implementação | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`CMD-CreateFood` ([CreateFood.v1.json](../../../../codigo/contratos/nutrition/commands/CreateFood.v1.json)), `CMD-UpdateFood` ([UpdateFood.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateFood.v1.json)), `QRY-SearchFoods` ([SearchFoods.v1.json](../../../../codigo/contratos/nutrition/queries/SearchFoods.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Alimentos](../../../../05-design/telas/3-aprovado/alimentacao/Alimentos/README.md) · fluxos: [03-meta-restricoes-e-catalogo](../../../../05-design/fluxos/3-aprovado/alimentacao/03-meta-restricoes-e-catalogo/README.md) · componentes do design system: ActionDock, Badge, Banner, Button, Checkbox, Chip, EmptyState, Fab, Field, FoodItem, IconButton, ListItem, MacroSplit, NavigationRail, NutritionFacts, SegmentedControl, Sheet, Snackbar, TabBar, TopBar
