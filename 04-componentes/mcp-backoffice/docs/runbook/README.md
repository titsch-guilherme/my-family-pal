---
id: COMP-mcp-backoffice-runbook
status: rascunho
deriva_de: [04-componentes/mcp-backoffice]
afeta: [mcp-backoffice]
atualizado: 2026-12-24
---

# Runbook — mcp-backoffice

O servidor ainda não está publicado. Cadastrar um cliente MCP e revogar os clientes de um operador entram aqui com a publicação em `dev`.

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
