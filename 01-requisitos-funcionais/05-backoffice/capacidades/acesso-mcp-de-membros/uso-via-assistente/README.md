---
id: UA-BKO-MCPMEM
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-mcp-de-membros, 01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp]
afeta: [mcp-backoffice]
atualizado: 2026-12-22
---

# uso-via-assistente — acesso-mcp-de-membros

**Assistente da família:** nenhuma ferramenta. Ninguém da família libera o acesso.

**Canal de IA do backoffice (servidor MCP dos operadores):**

| Ferramenta MCP | Operação da API de gestão | Papel |
|---|---|---|
| `grant_member_mcp_access` | `CMD-AdminGrantMemberMcpAccess` (duas etapas, passkey) | Admin da plataforma |
| `revoke_member_mcp_access` | `CMD-AdminRevokeMemberMcpAccess` (duas etapas) | Admin da plataforma |
| `list_member_mcp_access` | `QRY-AdminListMemberMcpAccess` | Admin, Suporte, Leitura |

Nomes provisórios até o catálogo administrativo (ADR-0061). Exemplo de pedido: "quem está liberado para o MCP e não usa há 30 dias?".
