---
id: ESP-RF-BKO-MCPMEM-002
status: gerado
rf: RF-BKO-MCPMEM-002
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-mcp-de-membros]
afeta: [servico-identidade-familia, web-admin-app]
atualizado: 2026-12-28
---

# RF-BKO-MCPMEM-002 — Retirar o MCP de um membro

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-BKO-MCPMEM-002](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-mcp-de-membros/historias-de-usuario/README.md#rf-bko-mcpmem-002--retirar-o-mcp-de-um-membro) · capacidade `acesso-mcp-de-membros` · revisão: aprovado em 2026-12-22-r07 · registro de validação: `06-qualidade/validacoes/05-backoffice/acesso-mcp-de-membros/RF-BKO-MCPMEM-002.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | implementada | pronta |
| `web-admin-app` | [web-admin-app.md](web-admin-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`CMD-AdminGrantMemberMcpAccess` ([AdminGrantMemberMcpAccess.v1.json](../../../../codigo/contratos/family/admin/commands/AdminGrantMemberMcpAccess.v1.json)), `CMD-AdminRevokeMemberMcpAccess` ([AdminRevokeMemberMcpAccess.v1.json](../../../../codigo/contratos/family/admin/commands/AdminRevokeMemberMcpAccess.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `web-admin-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[FichaUsuario](../../../../05-design/telas/3-aprovado/backoffice/FichaUsuario/README.md) · componentes do design system: Avatar, Badge, Banner, Button, Card, Chip, DataTable, Field, InlineConfirm, NavigationRail, SegmentedControl, Snackbar
