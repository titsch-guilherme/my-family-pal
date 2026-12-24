---
id: ESP-RF-BKO-MCP-001
status: gerado
rf: RF-BKO-MCP-001
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp]
afeta: [mcp-backoffice, web-admin-app]
atualizado: 2026-12-24
---

# RF-BKO-MCP-001 — Conectar um cliente MCP com o login do operador

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-BKO-MCP-001](../../../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario/README.md#rf-bko-mcp-001--conectar-um-cliente-mcp-com-o-login-do-operador) · capacidade `servidor-mcp` · revisão: aprovado em 2026-12-13-r01 · registro de validação: `06-qualidade/validacoes/05-backoffice/servidor-mcp/RF-BKO-MCP-001.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `mcp-backoffice` | [mcp-backoffice.md](mcp-backoffice.md) | em implementação | pronta |
| `web-admin-app` | [web-admin-app.md](web-admin-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`QRY-AdminGetMyOperator` ([AdminGetMyOperator.v1.json](../../../../codigo/contratos/backoffice/admin/queries/AdminGetMyOperator.v1.json)), `QRY-AdminListConnectedClients` ([AdminListConnectedClients.v1.json](../../../../codigo/contratos/backoffice/admin/queries/AdminListConnectedClients.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `mcp-backoffice`, `web-admin-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[Entrar](../../../../05-design/telas/3-aprovado/backoffice/Entrar/README.md) · componentes do design system: Badge, Banner, Button, Card, Field, Sheet
