---
id: CODIGO-SERVICOS-MCP-BACKOFFICE
status: proposto
deriva_de: [04-componentes/mcp-backoffice, ADR-0062, ADR-0033]
afeta: [mcp-backoffice]
atualizado: 2026-12-24
---

# mcp-backoffice

Código do servidor MCP do backoffice. Ficha: [`04-componentes/mcp-backoffice`](../../../04-componentes/mcp-backoffice/README.md). Arquitetura: [`03-arquitetura/02-por-componente/mcp-backoffice`](../../../03-arquitetura/02-por-componente/mcp-backoffice/README.md).

Pacote `@mfp/mcp-backoffice`: Fastify num Lambda, com o SDK oficial do MCP (`@modelcontextprotocol/server`), sem estado. Fala as revisões 2025-11-25 e 2026-07-28 do protocolo.

| Pasta | O que tem |
|---|---|
| `src/domain` | A ferramenta derivada do contrato, a resposta, os erros e o limite de chamadas |
| `src/application` | A lista pelos papéis do operador e a chamada de uma ferramenta: escolhe a etapa e chama a API de gestão |
| `src/adapters/inbound/http` | Rota `/mcp`, metadados do recurso protegido e o servidor MCP |
| `src/adapters/outbound` | Validação do token do operador e cliente HTTP da API de gestão |
| `src/generated` | Lista dos contratos administrativos. Não editar: `pnpm generate:tools` |
| `tests` | Paridade com os contratos, cliente MCP oficial com a API simulada, tokens recusados e arquitetura |

## Contrato novo ou alterado

Contrato novo em `codigo/contratos/<serviço>/admin`: rode `pnpm generate:tools` e envie o arquivo gerado no mesmo PR. O teste de paridade falha sem isso. Uma mudança num contrato que já existe entra sozinha.

Fora do ambiente local, a ferramenta só aparece quando algum serviço implementa a operação: `scripts/build.ts` lê isso do código dos serviços.

## Comandos

```sh
pnpm --filter @mfp/mcp-backoffice run "/^(typecheck|test|build)$/"
```

Para usar com a API de gestão local, suba as duas e aponte `API_BASE_URL` para ela. O token local é o operador, como `rafa`, e os papéis são os que a API tem para ele. A API precisa de `OPERATOR_CLIENTS='{"local-mcp":"mcp"}'`.

## Variáveis

| Variável | Uso |
|---|---|
| `RESOURCE_URL` | Endereço público do servidor, que é também a audiência do token |
| `API_BASE_URL` | Origem da API de gestão, a única que recebe o token do operador |
| `DASHBOARD_URL` | Origem do painel, para o link da página que aprova uma ação com a passkey |
| `USER_POOL_ID` | Pool dos operadores |
| `MCP_CLIENT_IDS` | Clientes MCP cadastrados, separados por vírgula |
| `PSEUDONYM_SECRET` (ou `PSEUDONYM_SECRET_ID`) | Segredo do `actor_hash` dos logs |
