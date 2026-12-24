---
id: FL-BKO-MCP
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp]
afeta: [mcp-backoffice]
atualizado: 2026-12-24
---

# fluxos — servidor-mcp

### FL-BKO-MCP-01 — Pedido que muda dados

- Ator principal: operador, num cliente MCP conectado (FL-BKO-ACESSO-03).
- Requisitos: RF-BKO-MCP-002 a -005, -008.

**Caminho feliz**
1. O operador pede: "bloqueia a marina@exemplo.com por abuso, caso 1234".
2. O cliente chama `search_accounts` e depois `block_user` com o motivo.
3. O servidor devolve a prévia e o id de confirmação.
4. O cliente mostra a prévia; o operador confirma.
5. O cliente chama `block_user` com o id de confirmação; o servidor chama a API de gestão com o token do operador.
6. O resultado volta ao cliente; a trilha registra o canal `mcp`.

**Alternativos**
- A1 — Ação irreversível: no passo 5 o servidor devolve o link; o operador confere a ação na página, aprova com a passkey e o cliente confirma de novo. A aprovação vale só para essa ação.
- A2 — Confirmação vencida (5 min): volta ao passo 2.
- A3 — Papel não permite: a ferramenta nem aparece; se chamada, `role_not_allowed`.
