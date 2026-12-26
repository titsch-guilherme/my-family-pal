---
id: ESP-RF-ALI-ALIMENTO-009
status: gerado
rf: RF-ALI-ALIMENTO-009
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos]
afeta: [servico-alimentacao]
atualizado: 2026-12-26
---

# RF-ALI-ALIMENTO-009 — Catálogo base somente leitura para a família

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-ALIMENTO-009](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-009--catálogo-base-somente-leitura-para-a-família) · capacidade `catalogo-de-alimentos` · revisão: aprovado em 2026-12-12-r02 · registro de validação: `06-qualidade/validacoes/02-alimentacao/catalogo-de-alimentos/RF-ALI-ALIMENTO-009.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | implementada | pronta |

## Contratos (costura entre componentes)

`CMD-AddFoodToFamilyCatalog` ([AddFoodToFamilyCatalog.v1.json](../../../../codigo/contratos/nutrition/commands/AddFoodToFamilyCatalog.v1.json)), `CMD-DeleteFood` ([DeleteFood.v1.json](../../../../codigo/contratos/nutrition/commands/DeleteFood.v1.json)), `CMD-UpdateFood` ([UpdateFood.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateFood.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[Alimentos](../../../../05-design/telas/3-aprovado/alimentacao/Alimentos/README.md) · fluxos: [03-meta-restricoes-e-catalogo](../../../../05-design/fluxos/3-aprovado/alimentacao/03-meta-restricoes-e-catalogo/README.md) · componentes do design system: ActionDock, Badge, Banner, Button, Checkbox, Chip, EmptyState, Fab, Field, FoodItem, IconButton, ListItem, MacroSplit, NavigationRail, NutritionFacts, SegmentedControl, Sheet, Snackbar, TabBar, TopBar
