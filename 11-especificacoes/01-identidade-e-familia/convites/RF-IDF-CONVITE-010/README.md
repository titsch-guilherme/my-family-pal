---
id: ESP-RF-IDF-CONVITE-010
status: gerado
rf: RF-IDF-CONVITE-010
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites]
afeta: [servico-identidade-familia, app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# RF-IDF-CONVITE-010 — Aceitar convite

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-CONVITE-010](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-010--aceitar-convite) · capacidade `convites` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/convites/RF-IDF-CONVITE-010.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | implementada | pronta |
| `app-android` | [app-android.md](app-android.md) | em implementação | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`CMD-AcceptInvite` ([AcceptInvite.v1.json](../../../../codigo/contratos/family/commands/AcceptInvite.v1.json)), `EVT-InviteAccepted` ([InviteAccepted.v1.json](../../../../codigo/contratos/family/events/InviteAccepted.v1.json)), `EVT-MemberJoined` ([MemberJoined.v1.json](../../../../codigo/contratos/family/events/MemberJoined.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[AceitarConvite](../../../../05-design/telas/3-aprovado/identidade-e-familia/AceitarConvite/README.md) · fluxos: [03-aceitar-convite](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/03-aceitar-convite/README.md) · componentes do design system: Avatar, Banner, Button, EmptyState, ProgressBar, Sheet
