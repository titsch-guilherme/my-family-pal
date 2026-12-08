---
id: ESP-RF-IDF-CONVITE-014
status: gerado
rf: RF-IDF-CONVITE-014
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites]
afeta: [servico-identidade-familia, api-agente, app-android, app-ios]
atualizado: 2026-12-08
---

# RF-IDF-CONVITE-014 — Convite de vínculo de conta Google a perfil de dependente

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-CONVITE-014](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-014--convite-de-vínculo-de-conta-google-a-perfil-de-dependente) · capacidade `convites` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/convites/RF-IDF-CONVITE-014.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | a fazer | pronta |
| `api-agente` | [api-agente.md](api-agente.md) | a fazer | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`CMD-CreateAccountLinkInvite` ([CreateAccountLinkInvite.v1.json](../../../../codigo/contratos/family/commands/CreateAccountLinkInvite.v1.json)), `CMD-AcceptInvite` ([AcceptInvite.v1.json](../../../../codigo/contratos/family/commands/AcceptInvite.v1.json)), `EVT-AccountLinkedToMember` ([AccountLinkedToMember.v1.json](../../../../codigo/contratos/family/events/AccountLinkedToMember.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `api-agente`, `app-android`, `app-ios`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[AceitarConvite](../../../../05-design/telas/3-aprovado/identidade-e-familia/AceitarConvite/README.md), [Dependente](../../../../05-design/telas/3-aprovado/identidade-e-familia/Dependente/README.md) · fluxos: [03-aceitar-convite](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/03-aceitar-convite/README.md) · componentes do design system: Avatar, Badge, Banner, Button, Card, EmptyState, Field, IconButton, ListItem, NavigationRail, ProgressBar, Sheet, Snackbar, TopBar
