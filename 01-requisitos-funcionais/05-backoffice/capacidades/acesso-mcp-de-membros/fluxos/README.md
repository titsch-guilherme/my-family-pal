---
id: FL-BKO-MCPMEM
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-mcp-de-membros]
afeta: [web-admin-app, mcp-backoffice, servico-identidade-familia]
atualizado: 2026-12-22
---

# fluxos — acesso-mcp-de-membros

### FL-BKO-MCPMEM-01 — Liberar e retirar

- Ator principal: administrador da plataforma.
- Requisitos: RF-BKO-MCPMEM-001, RF-BKO-MCPMEM-002.

**Caminho feliz**
1. O operador busca a pessoa e abre a ficha do membro.
2. Escolhe "Liberar MCP", informa o motivo e confirma com a passkey.
3. O serviço confere que é um adulto ativo com conta e grava a liberação.
4. O membro passa a ver a tela do MCP no app (`FL-IA-MCP-01`).
5. Quando for o caso, o operador escolhe "Retirar MCP" e informa o motivo. A chamada seguinte do membro é recusada.

**Alternativos**
- A1. Dependente, pendente ou conta bloqueada: o serviço recusa no passo 3.
- A2. O membro sai da família: o acesso termina sem operador, e a trilha registra o sistema.
