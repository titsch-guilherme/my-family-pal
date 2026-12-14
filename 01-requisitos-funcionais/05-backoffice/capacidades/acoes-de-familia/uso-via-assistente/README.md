---
id: UA-BKO-ACAO
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acoes-de-familia, 01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp]
afeta: [mcp-backoffice]
atualizado: 2026-12-14
---

# uso-via-assistente — acoes-de-familia

**Assistente da família:** nenhuma ferramenta (decidido em 2026-12-07, IA-P-12).

**Canal de IA do backoffice (servidor MCP):** cada ação é uma ferramenta com confirmação em duas etapas (`RF-BKO-MCP-004`): a primeira chamada devolve a prévia do efeito; a segunda, com o id da prévia, executa. Irreversíveis também pedem a passkey no navegador.

| Ferramenta MCP | Operação da API de gestão | Papel | Confirmação |
|---|---|---|---|
| `block_user` / `unblock_user` | `CMD-AdminBlockUser` / `CMD-AdminUnblockUser` | Suporte, Admin | duas etapas |
| `block_family` / `unblock_family` | `CMD-AdminBlockFamily` / `CMD-AdminUnblockFamily` | Suporte, Admin | duas etapas |
| `end_user_sessions` | `CMD-AdminEndUserSessions` | Suporte, Admin | duas etapas |
| `cancel_invite` | `CMD-AdminRevokeInvite` (espelho de `CMD-RevokeInvite`) | Suporte, Admin | duas etapas |
| `promote_member` / `demote_member` | `CMD-AdminPromoteMember` / `CMD-AdminDemoteMember` (espelhos de `CMD-ChangeMemberRole`, com o papel fixo) | Suporte, Admin | duas etapas |
| `remove_member` | `CMD-AdminRemoveMember` (espelho de `CMD-RemoveMember`) | Suporte, Admin | duas etapas + passkey |
| `export_user_data` | `CMD-AdminExportUserData` | Admin da plataforma | duas etapas |
| `delete_user_account` | `CMD-AdminDeleteUserAccount` (espelho de `CMD-DeleteUserAccount`) | Admin da plataforma | duas etapas + passkey |

Nomes provisórios até o catálogo administrativo (ADR-0061). Exemplo de pedido: "bloqueia a marina@exemplo.com por abuso, caso 1234" → o cliente mostra "Bloquear Marina (Família de Guilherme): encerra 2 sessões" e só bloqueia depois da confirmação.
