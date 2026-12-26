---
id: ESP-RF-ALI-RESTRICAO-004
status: gerado
rf: RF-ALI-RESTRICAO-004
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
atualizado: 2026-12-25
---

# RF-ALI-RESTRICAO-004 — Cardápio respeita as restrições de quem come

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-RESTRICAO-004](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/historias-de-usuario/README.md#rf-ali-restricao-004--cardápio-respeita-as-restrições-de-quem-come) · capacidade `preferencias-e-restricoes` · revisão: aprovado em 2026-12-12-r03 · registro de validação: `06-qualidade/validacoes/02-alimentacao/preferencias-e-restricoes/RF-ALI-RESTRICAO-004.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | implementada | pronta |
| `app-android` | [app-android.md](app-android.md) | a atualizar | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a atualizar | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`CMD-GenerateWeeklyMenu` ([GenerateWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Cardapio](../../../../05-design/telas/3-aprovado/alimentacao/Cardapio/README.md) · fluxos: [02-planejar-a-semana](../../../../05-design/fluxos/3-aprovado/alimentacao/02-planejar-a-semana/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, BannerStack, Button, Card, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, MealCard, NavigationRail, ProgressBar, SegmentedControl, SetupGuide, Sheet, Snackbar, TabBar, TopBar
