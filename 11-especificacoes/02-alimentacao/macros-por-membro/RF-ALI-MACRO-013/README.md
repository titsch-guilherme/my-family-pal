---
id: ESP-RF-ALI-MACRO-013
status: gerado
rf: RF-ALI-MACRO-013
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
atualizado: 2026-12-25
---

# RF-ALI-MACRO-013 — Alimentos do dia a dia, descontados da meta no cardápio

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-MACRO-013](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario/README.md#rf-ali-macro-013--alimentos-do-dia-a-dia-descontados-da-meta-no-cardápio) · capacidade `macros-por-membro` · revisão: aprovado em 2026-12-19-r19 · registro de validação: `06-qualidade/validacoes/02-alimentacao/macros-por-membro/RF-ALI-MACRO-013.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | implementada | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`CMD-SetDailyFood` ([SetDailyFood.v1.json](../../../../codigo/contratos/nutrition/commands/SetDailyFood.v1.json)), `QRY-GetMemberMacroTargets` ([GetMemberMacroTargets.v1.json](../../../../codigo/contratos/nutrition/queries/GetMemberMacroTargets.v1.json)), `CMD-GenerateWeeklyMenu` ([GenerateWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json)), `CMD-UpdateMenuMeal` ([UpdateMenuMeal.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json)), `CMD-ApproveWeeklyMenu` ([ApproveWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/commands/ApproveWeeklyMenu.v1.json)), `EVT-DailyFoodSet` ([DailyFoodSet.v1.json](../../../../codigo/contratos/nutrition/events/DailyFoodSet.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[MetaNutricional](../../../../05-design/telas/3-aprovado/alimentacao/MetaNutricional/README.md) · componentes do design system: ActionDock, Avatar, Banner, Button, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, MacroSplit, NavigationRail, SegmentedControl, TabBar, TopBar
