---
id: CODIGO-SERVICOS-MCP-MEMBROS
status: proposto
deriva_de: [04-componentes/mcp-membros, ADR-0084, ADR-0033]
afeta: [mcp-membros]
atualizado: 2026-12-28
---

# mcp-membros

Código do servidor MCP para membros liberados. Ficha: [`04-componentes/mcp-membros`](../../../04-componentes/mcp-membros/README.md). Arquitetura: [`03-arquitetura/02-por-componente/mcp-membros`](../../../03-arquitetura/02-por-componente/mcp-membros/README.md).

Pacote `@mfp/mcp-membros`: Fastify com o SDK oficial do MCP (`@modelcontextprotocol/server`), sem estado entre requisições.

Publicado só em `dev`, pela pilha `mfp-dev-mcp-membros` ([`codigo/infra`](../../infra/README.md)). `main/lambda.ts` é a entrada da Lambda; `main/cleanup-lambda.ts` é a da limpeza de hora em hora, que tira do pool os clientes de IA que ninguém usa (`DEC-2462`); `main/server.ts` e `main/local.ts` são só da máquina local, e o `build` falha se algo deles chegar ao pacote (ADR-0067).

| Pasta | O que tem |
|---|---|
| `src/domain` | Os erros com o próximo passo, a confirmação, o limite de chamadas, as páginas de 100 itens e onde fica no app o que só se faz lá |
| `src/main` | Configuração, composição na AWS e a local |
| `src/ports` | O que o servidor pede para fora: quem é a pessoa, se tem acesso, o que a equipe exige, o token derivado, o que guarda e o registro |
| `src/application` | A conferência feita em toda chamada, a lista conforme o papel, a prévia e a chamada de uma ferramenta |
| `src/adapters/inbound/http` | Rota `/mcp`, metadados do recurso protegido e o servidor MCP |
| `src/adapters/outbound` | Validação do token da pessoa, ferramentas do assistente, tabela do servidor, funções de outros serviços e evento das ações |
| `tests` | Cliente MCP oficial com serviços simulados e com os serviços reais em memória, paridade com os contratos, tokens recusados, tabela e arquitetura |

## Ferramentas

São as do assistente, por `@mfp/api-agente/tools` (`DEC-2451`). Contrato novo com `x-assistant.exposed`: rode `pnpm --filter @mfp/api-agente generate:tools`, e ele entra nos dois. O teste de paridade falha sem isso.

## Comandos

```sh
pnpm --filter @mfp/mcp-membros run "/^(typecheck|test|build)$/"
```

Local: `pnpm --filter @mfp/mcp-membros dev`, com `API_BASE_URL` apontando para os serviços locais. O token é o id de uma pessoa deles, como `Bearer guilherme`.

## Variáveis

| Variável | Uso |
|---|---|
| `RESOURCE_URL` | Endereço público do servidor, que é também a audiência do token |
| `API_BASE_URL` | Origem das rotas dos serviços, a única que recebe o token derivado: em `dev`, a API `mfp-dev-mcp-api` |
| `TABLE_NAME` | Tabela do servidor |
| `EVENT_BUS_NAME` | Barramento onde vai o registro das ações |
| `ACCESS_FUNCTION`, `TOKENS_FUNCTION`, `CONTROLS_FUNCTION` | Funções sem rota que ele pergunta: `mcp-gate` e `mcp-token` do serviço de família, `mcp-controls` do `api-agente` |
| `USER_POOL_ID` | Pool das famílias |
| `TEST_CLIENT_ID` | Cliente do E2E, que só aceita conta de teste; só em `dev` (RF-IA-MCP-009) |
| `PSEUDONYM_SECRET` | Segredo do `actor_hash` dos logs |
