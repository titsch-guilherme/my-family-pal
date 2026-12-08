---
id: ESP-RF-IDF-CONVITE-002
status: gerado
rf: RF-IDF-CONVITE-002
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites]
afeta: [servico-identidade-familia, api-agente, app-android, app-ios]
atualizado: 2026-12-08
---

# RF-IDF-CONVITE-002 — Compartilhar convite pela folha nativa

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-CONVITE-002](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-002--compartilhar-convite-pela-folha-nativa) · capacidade `convites` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/convites/RF-IDF-CONVITE-002.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | a fazer | pronta |
| `api-agente` | [api-agente.md](api-agente.md) | a fazer | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`CMD-CreateInvite` ([CreateInvite.v1.json](../../../../codigo/contratos/family/commands/CreateInvite.v1.json)), `EVT-InviteCreated` ([InviteCreated.v1.json](../../../../codigo/contratos/family/events/InviteCreated.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `api-agente`, `app-android`, `app-ios`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Compartilhar](../../../../05-design/telas/3-aprovado/identidade-e-familia/Compartilhar/README.md), [Convite](../../../../05-design/telas/3-aprovado/identidade-e-familia/Convite/README.md) · fluxos: [02-adicionar-membro-e-convidar](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/02-adicionar-membro-e-convidar/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, Button, Checkbox, Field, IconButton, ListItem, NavigationRail, ProgressBar, Sheet, Snackbar, TabBar, TopBar
