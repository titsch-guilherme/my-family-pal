---
status: ativo
resumo: "Telas web do MCP para membros: Conectar outra IA, a entrada em Conversas e o nome do cliente em Ações do assistente (RF-IA-MCP-001, 002, 003, 006 e 007)"
---
# 2026-12-28: Telas web do MCP para membros

- Pedido do Guilherme (os dois MCPs). O servidor e o serviço são da thread "Implementar o MCP para membros"; aqui, só o `web-app`.
- **Feito:** rota `/assistant/mcp` (`McpPage`), a entrada em Conversas só com `granted`, "pelo Claude" nas ações, e o gateway de `GetMyMcpAccess` e dos três commands, com a leitura até a versão (ADR-0078). DEC-2465 e DEC-2466.
- **Falta:** enviar o fuso do aparelho no `AcceptMcpNotice`, depois do PR do serviço que aceita o campo; as jornadas contra `dev` (RF-IA-MCP-002 C03, 003 C03 e C04, 007 C03), quando o serviço responder; Android e iPhone.
