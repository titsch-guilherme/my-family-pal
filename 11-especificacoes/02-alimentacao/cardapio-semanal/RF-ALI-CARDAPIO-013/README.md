---
id: ESP-RF-ALI-CARDAPIO-013
status: gerado
rf: RF-ALI-CARDAPIO-013
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# RF-ALI-CARDAPIO-013 — Guia de primeiro uso do cardápio

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-CARDAPIO-013](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-013--guia-de-primeiro-uso-do-cardápio) · capacidade `cardapio-semanal` · revisão: aprovado em 2026-12-19-r18 · registro de validação: `06-qualidade/validacoes/02-alimentacao/cardapio-semanal/RF-ALI-CARDAPIO-013.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | implementada | pronta |
| `app-android` | [app-android.md](app-android.md) | em implementação | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`CMD-DismissMenuSetupGuide` ([DismissMenuSetupGuide.v1.json](../../../../codigo/contratos/nutrition/commands/DismissMenuSetupGuide.v1.json)), `QRY-GetMenuSetupGuide` ([GetMenuSetupGuide.v1.json](../../../../codigo/contratos/nutrition/queries/GetMenuSetupGuide.v1.json)), `EVT-MenuSetupGuideDismissed` ([MenuSetupGuideDismissed.v1.json](../../../../codigo/contratos/nutrition/events/MenuSetupGuideDismissed.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Cardapio](../../../../05-design/telas/3-aprovado/alimentacao/Cardapio/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, BannerStack, Button, Card, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, MealCard, NavigationRail, ProgressBar, SegmentedControl, SetupGuide, Sheet, Snackbar, TabBar, TopBar
