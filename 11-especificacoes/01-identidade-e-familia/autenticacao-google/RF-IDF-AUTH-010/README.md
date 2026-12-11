---
id: ESP-RF-IDF-AUTH-010
status: gerado
rf: RF-IDF-AUTH-010
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google]
afeta: [servico-identidade-familia, app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# RF-IDF-AUTH-010 — Excluir conta (item "Excluir conta" no perfil)

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-AUTH-010](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-010--excluir-conta) · capacidade `autenticacao-google` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/autenticacao-google/RF-IDF-AUTH-010.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | implementada | pronta |
| `app-android` | [app-android.md](app-android.md) | em implementação | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`CMD-DeleteUserAccount` ([DeleteUserAccount.v1.json](../../../../codigo/contratos/family/commands/DeleteUserAccount.v1.json)), `EVT-MemberLeft` ([MemberLeft.v1.json](../../../../codigo/contratos/family/events/MemberLeft.v1.json)), `EVT-FamilyDeleted` ([FamilyDeleted.v1.json](../../../../codigo/contratos/family/events/FamilyDeleted.v1.json)), `EVT-UserAccountDeleted` ([UserAccountDeleted.v1.json](../../../../codigo/contratos/family/events/UserAccountDeleted.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[PerfilAdulto](../../../../05-design/telas/2-em-revisao/identidade-e-familia/PerfilAdulto/README.md) · componentes do design system: Avatar, Badge, Banner, Button, Card, Field, IconButton, NavigationRail, Sheet, TopBar
