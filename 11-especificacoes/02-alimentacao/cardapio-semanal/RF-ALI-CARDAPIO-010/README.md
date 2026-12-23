---
id: ESP-RF-ALI-CARDAPIO-010
status: gerado
rf: RF-ALI-CARDAPIO-010
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
atualizado: 2026-12-23
---

# RF-ALI-CARDAPIO-010 — Replicar (duplicar) uma refeição de outro dia ou refeição

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-CARDAPIO-010](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-010--replicar-duplicar-uma-refeição) · capacidade `cardapio-semanal` · revisão: aprovado em 2026-12-12-r07 · registro de validação: `06-qualidade/validacoes/02-alimentacao/cardapio-semanal/RF-ALI-CARDAPIO-010.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | a atualizar | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a atualizar | pronta |
| `web-app` | [web-app.md](web-app.md) | a atualizar | pronta |

## Contratos (costura entre componentes)

`CMD-DuplicateMeal` ([DuplicateMeal.v1.json](../../../../codigo/contratos/nutrition/commands/DuplicateMeal.v1.json)), `CMD-UpdateMenuMeal` ([UpdateMenuMeal.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json)), `EVT-WeeklyMenuUpdated` ([WeeklyMenuUpdated.v1.json](../../../../codigo/contratos/nutrition/events/WeeklyMenuUpdated.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Cardapio](../../../../05-design/telas/3-aprovado/alimentacao/Cardapio/README.md) · fluxos: [02-planejar-a-semana](../../../../05-design/fluxos/3-aprovado/alimentacao/02-planejar-a-semana/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, BannerStack, Button, Card, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, MealCard, NavigationRail, ProgressBar, SegmentedControl, SetupGuide, Sheet, Snackbar, TabBar, TopBar
