---
id: RN-BKO-MCPMEM
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-mcp-de-membros]
afeta: [web-admin-app, mcp-backoffice, servico-identidade-familia]
atualizado: 2026-12-22
---

# regras-de-negocio — acesso-mcp-de-membros

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-BKO-MCPMEM-001 | **Um membro por vez:** cada operação libera ou retira um único membro de uma família. Não há operação por família, por lista nem por regra automática de liberação. | pedido (2026-12-22); DEC-940 | RF-BKO-MCPMEM-001, RF-BKO-MCPMEM-002 |
| RN-BKO-MCPMEM-002 | **Quem altera:** só o Administrador da plataforma. Suporte e Leitura consultam; o Curador não vê. Liberar pede motivo e passkey, porque abre dados de uma família a um cliente de terceiros. Retirar pede motivo e confirmação, sem passkey, para ser rápido. | derivado; `RN-BKO-ACESSO-007` | RF-BKO-MCPMEM-001, RF-BKO-MCPMEM-002, RF-BKO-MCPMEM-003 |
| RN-BKO-MCPMEM-003 | **Quem pode ser liberado:** adulto ativo com conta. Dependente, membro pendente e conta bloqueada são recusados pelo serviço, mesmo se a chamada vier da API ou do MCP do backoffice. | DEC-943 | RF-BKO-MCPMEM-001 |
| RN-BKO-MCPMEM-004 | **Retirada imediata:** vale na chamada seguinte do membro e desconecta todos os clientes dele. O fim automático (saída, remoção, exclusão ou bloqueio) tem o mesmo efeito. | DEC-940; `RN-IA-MCP-001`, `-002` | RF-BKO-MCPMEM-002 |
| RN-BKO-MCPMEM-005 | **Registro:** cada mudança entra na trilha com membro, motivo, operador ou "sistema", canal e hora. A lista mostra o último uso, e nunca o conteúdo pedido pelo membro. | `RN-BKO-AUDIT-001`; RNF-PRIV-008 | RF-BKO-MCPMEM-001, RF-BKO-MCPMEM-002, RF-BKO-MCPMEM-003 |
