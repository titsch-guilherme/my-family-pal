---
id: ESP-RF-ALI-ALIMENTO-021
status: gerado
rf: RF-ALI-ALIMENTO-021
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
atualizado: 2026-12-26
---

# RF-ALI-ALIMENTO-021 — Dividir o alimento composto em porções

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-ALIMENTO-021](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-021--dividir-o-alimento-composto-em-porções) · capacidade `catalogo-de-alimentos` · revisão: aprovado em 2026-12-25-r30 · registro de validação: `06-qualidade/validacoes/02-alimentacao/catalogo-de-alimentos/RF-ALI-ALIMENTO-021.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | implementada | pronta |
| `app-android` | [app-android.md](app-android.md) | implementada | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`CMD-CreateCompositeFood` ([CreateCompositeFood.v1.json](../../../../codigo/contratos/nutrition/commands/CreateCompositeFood.v1.json)), `CMD-UpdateCompositeFood` ([UpdateCompositeFood.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateCompositeFood.v1.json)), `QRY-GetFood` ([GetFood.v1.json](../../../../codigo/contratos/nutrition/queries/GetFood.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Alimentos](../../../../05-design/telas/3-aprovado/alimentacao/Alimentos/README.md) · componentes do design system: ActionDock, Badge, Banner, Button, Checkbox, Chip, EmptyState, Fab, Field, FoodItem, IconButton, ListItem, MacroSplit, NavigationRail, NutritionFacts, SegmentedControl, Sheet, Snackbar, TabBar, TopBar
