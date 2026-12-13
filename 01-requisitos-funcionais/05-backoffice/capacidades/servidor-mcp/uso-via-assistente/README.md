---
id: UA-BKO-MCP
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp, 01-requisitos-funcionais/04-assistente-ia]
afeta: [mcp-backoffice]
atualizado: 2026-12-13
---

# uso-via-assistente — servidor-mcp

Esta capacidade **é** o uso via IA do backoffice (invariante 5 do `AGENTS.md`): as ferramentas de cada capacidade estão no `uso-via-assistente` dela e, juntas, cobrem todo o catálogo administrativo (`RN-BKO-MCP-002`). Ferramentas próprias desta capacidade:

| Ferramenta MCP | Operação | Papel |
|---|---|---|
| `list_connected_clients` | `QRY-AdminListConnectedClients` (do próprio operador; todos, para o administrador) | todos |
| `revoke_connected_client` | `CMD-AdminRevokeConnectedClient` | todos (os próprios); Admin (de qualquer operador) |

**Diferença em relação ao assistente da família (módulo 04):**

| | Assistente da família (`api-agente`) | Servidor MCP do backoffice (`mcp-backoffice`) |
|---|---|---|
| Quem usa | Membro da família, no app | Operador, num cliente MCP |
| Login | Pool das famílias (Google) | Pool do backoffice (passkey + MFA) |
| Age com | Capacidades do membro (ADR-0017) | Papéis do operador (ADR-0062) |
| Modelo de IA | O do produto (provedor de LLM em decisão no módulo 04) | O do cliente do operador; o servidor não chama modelo nenhum |
| Ferramentas | Geradas dos contratos públicos | Geradas do contrato administrativo |
| Confirmação | Botão no app (5 min) | Duas etapas com id de confirmação (5 min) e passkey para irreversíveis |

Os dois nunca compartilham token, sessão nem caminho de rede.
