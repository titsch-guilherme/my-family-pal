---
id: ESP-RF-ALI-MACRO-006
status: gerado
rf: RF-ALI-MACRO-006
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro]
afeta: [servico-alimentacao]
atualizado: 2026-12-16
---

# RF-ALI-MACRO-006 — Adulto vê e edita a meta de outro adulto (sem delegação)

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-MACRO-006](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario/README.md#rf-ali-macro-006--adulto-vê-e-edita-a-meta-de-outro-adulto-sem-delegação) · capacidade `macros-por-membro` · revisão: aprovado em 2026-12-12-r03 · registro de validação: `06-qualidade/validacoes/02-alimentacao/macros-por-membro/RF-ALI-MACRO-006.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`CMD-SetMemberMacroTargets` ([SetMemberMacroTargets.v1.json](../../../../codigo/contratos/nutrition/commands/SetMemberMacroTargets.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[MetaNutricional](../../../../05-design/telas/3-aprovado/alimentacao/MetaNutricional/README.md) · fluxos: [03-meta-restricoes-e-catalogo](../../../../05-design/fluxos/3-aprovado/alimentacao/03-meta-restricoes-e-catalogo/README.md) · componentes do design system: ActionDock, Avatar, Banner, Button, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, MacroSplit, NavigationRail, SegmentedControl, TabBar, TopBar
