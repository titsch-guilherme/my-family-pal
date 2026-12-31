---
id: ESP-RF-ALI-DIARIO-020
status: gerado
rf: RF-ALI-DIARIO-020
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
atualizado: 2026-12-31
---

# RF-ALI-DIARIO-020 — Alterar os valores de um registro de calorias rápidas

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-DIARIO-020](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-020--alterar-os-valores-de-um-registro-de-calorias-rápidas) · capacidade `diario-alimentar` · revisão: aprovado em 2026-12-31-r39 · registro de validação: `06-qualidade/validacoes/02-alimentacao/diario-alimentar/RF-ALI-DIARIO-020.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | a fazer | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`CMD-UpdateDiaryEntry` ([UpdateDiaryEntry.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateDiaryEntry.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Diario](../../../../05-design/telas/3-aprovado/alimentacao/Diario/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, Button, Checkbox, Chip, EnergySummary, EnergySummaryCompact, Fab, Field, IconButton, ListItem, MacroSplit, MealLog, NavigationRail, NutritionFacts, ProgressBar, SegmentedControl, Sheet, Slider, Snackbar, TabBar, TopBar
