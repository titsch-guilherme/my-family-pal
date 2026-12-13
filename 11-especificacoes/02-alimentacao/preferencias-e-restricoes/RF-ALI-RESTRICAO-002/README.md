---
id: ESP-RF-ALI-RESTRICAO-002
status: gerado
rf: RF-ALI-RESTRICAO-002
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# RF-ALI-RESTRICAO-002 — Definir alergias e intolerâncias do membro

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-RESTRICAO-002](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/historias-de-usuario/README.md#rf-ali-restricao-002--definir-alergias-e-intolerâncias-do-membro) · capacidade `preferencias-e-restricoes` · revisão: aprovado em 2026-12-12-r02 · registro de validação: `06-qualidade/validacoes/02-alimentacao/preferencias-e-restricoes/RF-ALI-RESTRICAO-002.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | em implementação | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`CMD-SetDietaryRestrictions` ([SetDietaryRestrictions.v1.json](../../../../codigo/contratos/nutrition/commands/SetDietaryRestrictions.v1.json)), `QRY-GetDietaryRestrictions` ([GetDietaryRestrictions.v1.json](../../../../codigo/contratos/nutrition/queries/GetDietaryRestrictions.v1.json)), `EVT-DietaryRestrictionsSet` ([DietaryRestrictionsSet.v1.json](../../../../codigo/contratos/nutrition/events/DietaryRestrictionsSet.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Restricoes](../../../../05-design/telas/3-aprovado/alimentacao/Restricoes/README.md) · fluxos: [03-meta-restricoes-e-catalogo](../../../../05-design/fluxos/3-aprovado/alimentacao/03-meta-restricoes-e-catalogo/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, Button, Checkbox, Chip, IconButton, NavigationRail, Snackbar, TabBar, TopBar
