---
id: ESP-RF-ALI-RESTRICAO-005
status: gerado
rf: RF-ALI-RESTRICAO-005
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# RF-ALI-RESTRICAO-005 — Avisos de restrição no alimento, na receita e no diário

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-RESTRICAO-005](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/historias-de-usuario/README.md#rf-ali-restricao-005--avisos-de-restrição-no-alimento-na-receita-e-no-diário) · capacidade `preferencias-e-restricoes` · revisão: aprovado em 2026-12-12-r02 · registro de validação: `06-qualidade/validacoes/02-alimentacao/preferencias-e-restricoes/RF-ALI-RESTRICAO-005.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | a fazer | pronta |
| `app-android` | [app-android.md](app-android.md) | em implementação | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`QRY-GetDietaryRestrictions` ([GetDietaryRestrictions.v1.json](../../../../codigo/contratos/nutrition/queries/GetDietaryRestrictions.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[AdicionarAlimento](../../../../05-design/telas/3-aprovado/alimentacao/AdicionarAlimento/README.md), [Diario](../../../../05-design/telas/3-aprovado/alimentacao/Diario/README.md), [Receitas](../../../../05-design/telas/3-aprovado/alimentacao/Receitas/README.md) · fluxos: [01-registrar-no-diario](../../../../05-design/fluxos/3-aprovado/alimentacao/01-registrar-no-diario/README.md), [02-planejar-a-semana](../../../../05-design/fluxos/3-aprovado/alimentacao/02-planejar-a-semana/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, Button, Card, Checkbox, Chip, EmptyState, EnergySummary, EnergySummaryCompact, Fab, Field, FoodItem, IconButton, ListItem, MacroSplit, MealLog, NavigationRail, NutritionFacts, ProgressBar, ScannerFrame, SegmentedControl, Sheet, Snackbar, TabBar, TopBar
