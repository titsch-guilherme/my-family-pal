---
id: ESP-RF-BKO-MCP-007
status: gerado
rf: RF-BKO-MCP-007
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp]
afeta: [mcp-backoffice, web-admin-app]
atualizado: 2026-12-24
---

# RF-BKO-MCP-007 — Ver e desconectar clientes MCP

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-BKO-MCP-007](../../../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario/README.md#rf-bko-mcp-007--ver-e-desconectar-clientes-mcp) · capacidade `servidor-mcp` · revisão: aprovado em 2026-12-24-r51 · registro de validação: `06-qualidade/validacoes/05-backoffice/servidor-mcp/RF-BKO-MCP-007.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `mcp-backoffice` | [mcp-backoffice.md](mcp-backoffice.md) | a fazer | pronta |
| `web-admin-app` | [web-admin-app.md](web-admin-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`CMD-AdminDeactivateOperator` ([AdminDeactivateOperator.v1.json](../../../../codigo/contratos/backoffice/admin/commands/AdminDeactivateOperator.v1.json)), `QRY-AdminListConnectedClients` ([AdminListConnectedClients.v1.json](../../../../codigo/contratos/backoffice/admin/queries/AdminListConnectedClients.v1.json)), `CMD-AdminRevokeConnectedClient` ([AdminRevokeConnectedClient.v1.json](../../../../codigo/contratos/backoffice/admin/commands/AdminRevokeConnectedClient.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `mcp-backoffice`, `web-admin-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[MinhaConta](../../../../05-design/telas/3-aprovado/backoffice/MinhaConta/README.md), [Operadores](../../../../05-design/telas/3-aprovado/backoffice/Operadores/README.md) · componentes do design system: Avatar, Badge, Button, Card, Checkbox, DataTable, Field, NavigationRail, SegmentedControl, Sheet, Snackbar
