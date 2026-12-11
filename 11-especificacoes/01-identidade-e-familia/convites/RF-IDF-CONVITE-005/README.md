---
id: ESP-RF-IDF-CONVITE-005
status: gerado
rf: RF-IDF-CONVITE-005
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites]
afeta: [servico-identidade-familia]
atualizado: 2026-12-10
---

# RF-IDF-CONVITE-005 — Validade e uso único do convite

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-CONVITE-005](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-005--validade-e-uso-único-do-convite-decidido-em-2026-12-07-pq-020) · capacidade `convites` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/convites/RF-IDF-CONVITE-005.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | implementada | pronta |

## Contratos (costura entre componentes)

`CMD-ExpireInvite` ([ExpireInvite.v1.json](../../../../codigo/contratos/family/commands/ExpireInvite.v1.json)), `EVT-InviteExpired` ([InviteExpired.v1.json](../../../../codigo/contratos/family/events/InviteExpired.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[Compartilhar](../../../../05-design/telas/2-em-revisao/identidade-e-familia/Compartilhar/README.md), [Familia](../../../../05-design/telas/3-aprovado/identidade-e-familia/Familia/README.md), [MembroPendente](../../../../05-design/telas/2-em-revisao/identidade-e-familia/MembroPendente/README.md) · fluxos: [02-adicionar-membro-e-convidar](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/02-adicionar-membro-e-convidar/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, Button, Card, Field, IconButton, ListItem, NavigationRail, ProgressBar, Sheet, Snackbar, TabBar, TopBar
