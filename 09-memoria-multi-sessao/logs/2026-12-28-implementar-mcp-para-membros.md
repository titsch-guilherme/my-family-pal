---
status: ativo
resumo: "MCP para membros (RF-IA-MCP-001 a 009): começa pelo login dos clientes Claude e pelo token sem dados pessoais; o servidor, a checagem do acesso, as telas e o E2E vêm nos PRs seguintes"
---
# 2026-12-28: Implementar o MCP para membros

- Pedido do Guilherme: implementar os dois MCPs. Tudo do lado dos membros já estava aprovado (RFs, ADR-0084, telas, perguntas).
- **Combinado com a thread do backoffice:** ela entrega primeiro a liberação (`mcpAccess` na conta, eventos, painel). A conexão é o `origin_jti` do token, e o fim do acesso guarda as conexões que caíram em `mcpClosedConnections`, por 30 dias.
- **PR 965 (login):** servidor de recurso, cliente `mcp-members` e política CIMD no pool das famílias, só em `dev`; o gatilho de token não põe dado nenhum no token desses clientes. DEC-2450: o `username` do Cognito não pode ser tirado.
- **Falta conferir em `dev`, antes de liberar alguém:** o login com uma conta Google e o conteúdo do token na conexão e na renovação.
- **Servidor (PR seguinte):** `codigo/servicos/mcp-membros` com 99 ferramentas do assistente, por `@mfp/api-agente/tools` (DEC-2451), e testes com o cliente MCP oficial sobre os serviços reais em memória. "Hoje" vem do fuso do aparelho que aceitou o aviso (DEC-2452). Sem entrada de Lambda até existirem a conferência real do acesso, a pausa, o token derivado e o registro.
- **Decisões:** o Guilherme confirmou as DEC-2450, DEC-2451 e DEC-2452 em 2026-12-28 02:31 UTC.
- **Revisão do PR 967:** a ferramenta que pede confirmação só às vezes pede o token de leitura quando já sabe que vai mostrar a prévia; o acesso vale só na família em que foi dado; `tools/list` conta no limite. Com o PR 966, `log_food` ganhou `ingredientAmounts`.
- **Próximos:** checagem do acesso e token derivado, aviso e conexões (depois do PR do backoffice); cliente e liberação de teste (RF-IA-MCP-009); pausa e ações no `api-agente`; telas no web; E2E. Android e iPhone depois: `ConexaoMcp`, a entrada em `HistoricoConversas` e "pelo Claude" em `AcoesDoAssistente`.
