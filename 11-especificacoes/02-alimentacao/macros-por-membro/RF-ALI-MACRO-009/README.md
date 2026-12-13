---
id: ESP-RF-ALI-MACRO-009
status: gerado
rf: RF-ALI-MACRO-009
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# RF-ALI-MACRO-009 — Definir a meta por calorias e distribuição em %

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-MACRO-009](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario/README.md#rf-ali-macro-009--definir-a-meta-por-calorias-e-distribuição-em-) · capacidade `macros-por-membro` · revisão: aprovado em 2026-12-12-r02 · registro de validação: `06-qualidade/validacoes/02-alimentacao/macros-por-membro/RF-ALI-MACRO-009.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | em implementação | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`CMD-SetMemberMacroTargets` ([SetMemberMacroTargets.v1.json](../../../../codigo/contratos/nutrition/commands/SetMemberMacroTargets.v1.json)), `EVT-MacroTargetsSet` ([MacroTargetsSet.v1.json](../../../../codigo/contratos/nutrition/events/MacroTargetsSet.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[MetaNutricional](../../../../05-design/telas/3-aprovado/alimentacao/MetaNutricional/README.md) · fluxos: [03-meta-restricoes-e-catalogo](../../../../05-design/fluxos/3-aprovado/alimentacao/03-meta-restricoes-e-catalogo/README.md) · componentes do design system: ActionDock, Avatar, Banner, Button, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, MacroSplit, NavigationRail, SegmentedControl, TabBar, TopBar
