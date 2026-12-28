---
id: COMP-mcp-membros
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/mcp-membros, 02-requisitos-nao-funcionais/02-por-componente/mcp-membros, ADR-0084]
afeta: [servicos-cqrs, api-agente]
atualizado: 2026-12-28
---

# mcp-membros

Servidor MCP para membros liberados um a um: as ferramentas do assistente, usadas a partir do cliente de IA da pessoa. Não é o assistente do app nem o MCP do backoffice.

## Resumo

| Item | Valor |
|---|---|
| Tipo | serviço |
| Stack | Node 26 + Fastify 5 em Lambda, transporte Streamable HTTP do MCP (versões exatas em `03-arquitetura/01-sistema/09-modulos-e-camadas`, seção 7) |
| Módulos | as ferramentas do assistente, as mesmas do `api-agente` (`DEC-2451`) |
| URL | `https://my-family-pal.com/mcp` (dev: `https://dev.my-family-pal.com/mcp`) |
| Dono | A definir |
| Status | em implementação: servidor com testes, ainda sem a conferência real do acesso e sem publicação |

## Requisitos de origem

- RF: [`acesso-por-mcp`](../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/README.md) e, para a liberação, [`acesso-mcp-de-membros`](../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-mcp-de-membros/README.md)
- RNF: [`mcp-membros`](../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md)

## Arquitetura, RNF e código

- Arquitetura: [`03-arquitetura/02-por-componente/mcp-membros`](../../03-arquitetura/02-por-componente/mcp-membros/README.md); decisão ADR-0084
- Código: [`codigo/servicos/mcp-membros`](../../codigo/servicos/mcp-membros/README.md)
