---
id: ESP-RF-BKO-AUDIT-001
status: gerado
rf: RF-BKO-AUDIT-001
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/trilha-de-auditoria]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, web-admin-app]
atualizado: 2026-12-25
---

# RF-BKO-AUDIT-001 — Registrar leituras e ações de todos os canais

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-BKO-AUDIT-001](../../../../01-requisitos-funcionais/05-backoffice/capacidades/trilha-de-auditoria/historias-de-usuario/README.md#rf-bko-audit-001--registrar-leituras-e-ações-de-todos-os-canais) · capacidade `trilha-de-auditoria` · revisão: aprovado em 2026-12-13-r01 · registro de validação: `06-qualidade/validacoes/05-backoffice/trilha-de-auditoria/RF-BKO-AUDIT-001.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | implementada | pronta |
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | implementada | pronta |
| `servico-saude` | [servico-saude.md](servico-saude.md) | implementada | pronta |
| `web-admin-app` | [web-admin-app.md](web-admin-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`QRY-AdminGetFamily` ([AdminGetFamily.v1.json](../../../../codigo/contratos/family/admin/queries/AdminGetFamily.v1.json)), `CMD-AdminBlockUser` ([AdminBlockUser.v1.json](../../../../codigo/contratos/family/admin/commands/AdminBlockUser.v1.json)), `QRY-AdminSearchAuditLog` ([AdminSearchAuditLog.v1.json](../../../../codigo/contratos/backoffice/admin/queries/AdminSearchAuditLog.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `servico-alimentacao`, `servico-saude`, `web-admin-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Trilha](../../../../05-design/telas/3-aprovado/backoffice/Trilha/README.md) · fluxos: [01-atender-suporte](../../../../05-design/fluxos/3-aprovado/backoffice/01-atender-suporte/README.md) · componentes do design system: Avatar, Badge, Button, Card, Chip, DataTable, Field, NavigationRail, Sheet
