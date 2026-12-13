---
id: UA-BKO-AUDIT
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/trilha-de-auditoria, 01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp]
afeta: [mcp-backoffice]
atualizado: 2026-12-13
---

# uso-via-assistente — trilha-de-auditoria

**Assistente da família:** nenhuma ferramenta (IA-P-12).

**Canal de IA do backoffice (servidor MCP):**

| Ferramenta MCP | Operação da API de gestão | Papel |
|---|---|---|
| `search_audit_log` | `QRY-AdminSearchAuditLog` | Admin, Leitura (tudo); Suporte, Curador (as próprias) |
| `export_audit_log` | `CMD-AdminExportAuditLog` (gera arquivo como recurso) | Admin da plataforma |

Não há ferramenta que altere ou apague a trilha. Nomes provisórios até o catálogo administrativo (ADR-0061). Exemplo de pedido: "quem acessou a família do guilherme nos últimos 30 dias?".
