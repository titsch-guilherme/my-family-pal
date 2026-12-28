---
id: ESP-RF-ALI-CARDAPIO-018
status: gerado
rf: RF-ALI-CARDAPIO-018
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-28
---

# RF-ALI-CARDAPIO-018 — Acompanhar a geração do cardápio

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-CARDAPIO-018](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-018--acompanhar-a-geração-do-cardápio) · capacidade `cardapio-semanal` · revisão: aprovado em 2026-12-27-r34 · registro de validação: `06-qualidade/validacoes/02-alimentacao/cardapio-semanal/RF-ALI-CARDAPIO-018.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `app-android` | [app-android.md](app-android.md) | a atualizar | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`CMD-GenerateWeeklyMenu` ([GenerateWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json)), `QRY-GetWeeklyMenu` ([GetWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[Cardapio](../../../../05-design/telas/3-aprovado/alimentacao/Cardapio/README.md) · fluxos: [02-planejar-a-semana](../../../../05-design/fluxos/3-aprovado/alimentacao/02-planejar-a-semana/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, BannerStack, Button, Card, Checkbox, Chip, EmptyState, EnergySummaryCompact, Field, IconButton, ListItem, MealCard, ModuleScene, NavigationRail, ProgressBar, SegmentedControl, SetupGuide, Sheet, Slider, Snackbar, StepProgress, TabBar, TopBar
