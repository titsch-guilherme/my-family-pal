---
status: ativo
data: 2026-12-28
resumo: "Liberar, retirar e listar quem tem o MCP para membros: serviço e trilha; o painel vem no PR seguinte"
pedido: 98-prompt/2026-12-28-mcp-do-backoffice-e-para-membros.md
atualizado: 2026-12-28
---
# 2026-12-28: MCP do backoffice e liberação aos membros

- **Neste PR:** a parte do serviço de `RF-BKO-MCPMEM-001` a `-003`: `AdminGrantMemberMcpAccess`, `AdminRevokeMemberMcpAccess` e `AdminListMemberMcpAccess`, o fim automático do acesso e o registro dele na trilha (`DEC-1470`). As ferramentas do MCP do backoffice já saíam dos contratos e passam a ter quem responda.
- **Combinado com a thread do MCP para membros:** `mcpAccess.clients` e `MCPUSE#<connectionId>` são gravados pelo servidor dela; `connectionId` é o `origin_jti` do login. O servidor recusa um login que esteja em `mcpClosedConnections`, em vez de comparar a hora do login com a da liberação, porque o `auth_time` do Cognito pode ser o do cookie ainda vivo (`pr-673.md`). As regras de `mcp-access.ts` servem também para liberar as contas de teste (`RF-IA-MCP-009`).
- **O bloqueio da família** não apaga a liberação de cada membro: o servidor para membros confere o bloqueio dela em toda chamada.
- **Falta:** o painel (cartão na ficha do usuário e aba "Acesso ao MCP"), a jornada `05-backoffice/04-cliente-mcp` em dev e os registros que dependem dela.
