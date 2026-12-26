---
id: ESP-RF-ALI-MACRO-007
status: gerado
rf: RF-ALI-MACRO-007
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro]
afeta: [servico-alimentacao]
atualizado: 2026-12-25
---

# RF-ALI-MACRO-007 — Visibilidade da meta entre membros

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-MACRO-007](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario/README.md#rf-ali-macro-007--visibilidade-da-meta-entre-membros) · capacidade `macros-por-membro` · revisão: aprovado em 2026-12-12-r02 · registro de validação: `06-qualidade/validacoes/02-alimentacao/macros-por-membro/RF-ALI-MACRO-007.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | implementada | pronta |

## Contratos (costura entre componentes)

`QRY-GetMemberMacroTargets` ([GetMemberMacroTargets.v1.json](../../../../codigo/contratos/nutrition/queries/GetMemberMacroTargets.v1.json)), `QRY-GetWeeklyMenu` ([GetWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[Cardapio](../../../../05-design/telas/3-aprovado/alimentacao/Cardapio/README.md), [MetaNutricional](../../../../05-design/telas/3-aprovado/alimentacao/MetaNutricional/README.md) · fluxos: [02-planejar-a-semana](../../../../05-design/fluxos/3-aprovado/alimentacao/02-planejar-a-semana/README.md), [03-meta-restricoes-e-catalogo](../../../../05-design/fluxos/3-aprovado/alimentacao/03-meta-restricoes-e-catalogo/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, BannerStack, Button, Card, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, MacroSplit, MealCard, NavigationRail, ProgressBar, SegmentedControl, SetupGuide, Sheet, Snackbar, TabBar, TopBar
