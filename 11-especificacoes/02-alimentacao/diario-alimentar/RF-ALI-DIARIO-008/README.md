---
id: ESP-RF-ALI-DIARIO-008
status: gerado
rf: RF-ALI-DIARIO-008
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# RF-ALI-DIARIO-008 — Editar e remover um registro

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-DIARIO-008](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-008--editar-e-remover-um-registro) · capacidade `diario-alimentar` · revisão: aprovado em 2026-12-12-r02 · registro de validação: `06-qualidade/validacoes/02-alimentacao/diario-alimentar/RF-ALI-DIARIO-008.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | em implementação | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`CMD-DeleteDiaryEntry` ([DeleteDiaryEntry.v1.json](../../../../codigo/contratos/nutrition/commands/DeleteDiaryEntry.v1.json)), `CMD-UpdateDiaryEntry` ([UpdateDiaryEntry.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateDiaryEntry.v1.json)), `EVT-DiaryEntryDeleted` ([DiaryEntryDeleted.v1.json](../../../../codigo/contratos/nutrition/events/DiaryEntryDeleted.v1.json)), `EVT-DiaryEntryUpdated` ([DiaryEntryUpdated.v1.json](../../../../codigo/contratos/nutrition/events/DiaryEntryUpdated.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Diario](../../../../05-design/telas/3-aprovado/alimentacao/Diario/README.md) · fluxos: [01-registrar-no-diario](../../../../05-design/fluxos/3-aprovado/alimentacao/01-registrar-no-diario/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, Button, Chip, EnergySummary, Fab, Field, IconButton, ListItem, MacroSplit, MealLog, NavigationRail, NutritionFacts, ProgressBar, SegmentedControl, Sheet, Snackbar, TabBar, TopBar
