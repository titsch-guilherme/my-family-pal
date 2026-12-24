---
id: ESP-RF-BKO-MCP-006
status: gerado
rf: RF-BKO-MCP-006
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp]
afeta: [mcp-backoffice, web-admin-app]
atualizado: 2026-12-24
---

# RF-BKO-MCP-006 — Lotes e resultados longos pelo MCP

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-BKO-MCP-006](../../../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario/README.md#rf-bko-mcp-006--lotes-e-resultados-longos-pelo-mcp) · capacidade `servidor-mcp` · revisão: aprovado em 2026-12-13-r01 · registro de validação: `06-qualidade/validacoes/05-backoffice/servidor-mcp/RF-BKO-MCP-006.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `mcp-backoffice` | [mcp-backoffice.md](mcp-backoffice.md) | em implementação | pronta |
| `web-admin-app` | [web-admin-app.md](web-admin-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`QRY-AdminGetUserDataExport` ([AdminGetUserDataExport.v1.json](../../../../codigo/contratos/family/admin/queries/AdminGetUserDataExport.v1.json)), `CMD-AdminSubmitCatalogBatch` ([AdminSubmitCatalogBatch.v1.json](../../../../codigo/contratos/nutrition/admin/commands/AdminSubmitCatalogBatch.v1.json)), `QRY-AdminGetCatalogBatch` ([AdminGetCatalogBatch.v1.json](../../../../codigo/contratos/nutrition/admin/queries/AdminGetCatalogBatch.v1.json)), `CMD-AdminExportAuditLog` ([AdminExportAuditLog.v1.json](../../../../codigo/contratos/backoffice/admin/commands/AdminExportAuditLog.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `mcp-backoffice`, `web-admin-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

Sem tela.
