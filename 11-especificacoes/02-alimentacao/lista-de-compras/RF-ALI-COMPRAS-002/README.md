---
id: ESP-RF-ALI-COMPRAS-002
status: gerado
rf: RF-ALI-COMPRAS-002
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
atualizado: 2026-12-25
---

# RF-ALI-COMPRAS-002 — Receber na lista os ingredientes do cardápio aprovado

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-COMPRAS-002](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario/README.md#rf-ali-compras-002--receber-na-lista-os-ingredientes-do-cardápio-aprovado) · capacidade `lista-de-compras` · revisão: aprovado em 2026-12-24-r22 · registro de validação: `06-qualidade/validacoes/02-alimentacao/lista-de-compras/RF-ALI-COMPRAS-002.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | implementada | pronta |
| `app-android` | [app-android.md](app-android.md) | em implementação | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`CMD-ApproveWeeklyMenu` ([ApproveWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/commands/ApproveWeeklyMenu.v1.json)), `CMD-PrepareShoppingList` ([PrepareShoppingList.v1.json](../../../../codigo/contratos/nutrition/commands/PrepareShoppingList.v1.json)), `QRY-GetShoppingList` ([GetShoppingList.v1.json](../../../../codigo/contratos/nutrition/queries/GetShoppingList.v1.json)), `EVT-WeeklyMenuApproved` ([WeeklyMenuApproved.v1.json](../../../../codigo/contratos/nutrition/events/WeeklyMenuApproved.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Cardapio](../../../../05-design/telas/3-aprovado/alimentacao/Cardapio/README.md), [ListaDeCompras](../../../../05-design/telas/3-aprovado/alimentacao/ListaDeCompras/README.md) · componentes do design system: Accordion, ActionDock, Avatar, Badge, Banner, BannerStack, Button, Card, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, MealCard, NavigationRail, ProgressBar, SegmentedControl, SetupGuide, Sheet, Skeleton, Snackbar, TabBar, TopBar
