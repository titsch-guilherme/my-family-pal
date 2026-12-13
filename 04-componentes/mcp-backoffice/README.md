---
id: COMP-mcp-backoffice
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/mcp-backoffice, 02-requisitos-nao-funcionais/02-por-componente/mcp-backoffice, ADR-0062]
afeta: [web-admin-app, servicos-cqrs]
atualizado: 2026-12-13
---

# mcp-backoffice

Servidor MCP do backoffice: expõe cada operação da API de gestão como ferramenta MCP para os clientes de IA dos operadores, com o login do pool do backoffice e confirmação em duas etapas. Não é o assistente da família e não acessa dados direto.

## Resumo

| Item | Valor |
|---|---|
| Tipo | serviço |
| Stack | Node 26 + Fastify 5 em Lambda, transporte Streamable HTTP do MCP (versões exatas em `03-arquitetura/01-sistema/09-modulos-e-camadas`, seção 7) |
| Módulos | ferramentas geradas dos schemas `codigo/contratos/*/admin` |
| URL | `https://admin.my-family-pal.com/mcp` (dev: `https://admin.dev.my-family-pal.com/mcp`) |
| Dono | A definir |
| Status | rascunho — proposto em 2026-12-13 (backoffice v1); sem código |

## Requisitos de origem

- RF: [`01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp`](../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/README.md) e o `uso-via-assistente` de cada capacidade do módulo 05
- RNF: [`02-requisitos-nao-funcionais/02-por-componente/mcp-backoffice`](../../02-requisitos-nao-funcionais/02-por-componente/mcp-backoffice/README.md), `01-sistema/seguranca`, `01-sistema/privacidade-e-conformidade`

## Arquitetura, RNF e código

- Arquitetura: [`03-arquitetura/02-por-componente/mcp-backoffice`](../../03-arquitetura/02-por-componente/mcp-backoffice/README.md); decisões ADR-0060, ADR-0061, ADR-0062
- Código: `codigo/servicos/mcp-backoffice` (a criar, depois da aprovação dos ADRs)
