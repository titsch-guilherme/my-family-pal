---
id: COMP-mcp-backoffice-runbook
status: rascunho
deriva_de: [04-componentes/mcp-backoffice]
afeta: [mcp-backoffice]
atualizado: 2026-12-24
---

# Runbook — mcp-backoffice

Publicado só em `dev`: pilha `mfp-dev-mcp-backoffice`, em `https://admin.dev.my-family-pal.com/mcp`.

## Conectar um cliente

O id de cada cliente é público e está nas saídas da pilha `mfp-dev-backoffice-identity` (`McpClientIdclaudecode` e `McpClientIdclaudeai`).

- **Claude Code:** `claude mcp add --transport http --client-id <id> --callback-port 8765 mfp-backoffice-dev https://admin.dev.my-family-pal.com/mcp`, e depois `/mcp` para entrar. A porta é fixa porque o Cognito só aceita o endereço de retorno cadastrado.
- **claude.ai e Claude Desktop:** conector personalizado com o endereço do MCP e, nas opções avançadas, o id do cliente, sem segredo.

A sessão dura até 8 horas; depois disso o operador entra de novo.

## Cadastrar outro cliente

1. Em `codigo/infra/envs/<ambiente>.ts`, acrescente o nome e os endereços de retorno em `backoffice.mcpClients`.
2. O deploy cria o app client `mcp-<nome>`, só com o escopo do MCP, e o inclui no servidor e na API de gestão (canal `mcp` na trilha).

Para retirar um cliente, apague a linha: os tokens dele param no deploy seguinte.

## Desconectar um operador

Desativar o operador, ou usar "Sair de todos os aparelhos e clientes", revoga a renovação em todos os clientes. A API recusa um operador desativado na chamada seguinte; depois de "sair", o token já emitido vale até vencer (60 minutos no máximo).

## Ler as métricas por ferramenta

Namespace `MyFamilyPal/mcp-backoffice`, métrica `ToolCall`, dimensões `tool`, `outcome` (`done`, `preview`, `refused`) e, nas recusas, `reason` (o código do erro). A diferença entre `preview` e `done` da mesma ferramenta mostra as prévias não confirmadas. Os logs têm a ferramenta, o resultado e o `actor_hash`, nunca os parâmetros.

## O operador recebe um erro

| Código | O que é | O que fazer |
|---|---|---|
| 401 em toda chamada | Token vencido, de outro cliente ou emitido para outro endereço | Conectar o cliente de novo; se continuar, conferir `RESOURCE_URL` e `MCP_CLIENT_IDS` |
| `client_not_allowed` | Cliente fora da lista cadastrada | Conferir se o cliente deveria estar na lista |
| `operation_unavailable` | A ferramenta existe no contrato e a API não tem a rota | Conferir se o serviço da operação foi publicado |
| `service_unavailable` | A API de gestão não respondeu em 20 s ou deu erro 5xx | Procurar o `correlationId` nos logs da API |
| `rate_limited` | Mais de 20 chamadas por segundo do operador, ou limite da API | Esperar o tempo que veio no erro |
