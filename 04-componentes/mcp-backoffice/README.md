---
id: COMP-mcp-backoffice
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/mcp-backoffice, 02-requisitos-nao-funcionais/02-por-componente/mcp-backoffice, ADR-0062]
afeta: [web-admin-app, servicos-cqrs]
atualizado: 2026-12-24
---

# mcp-backoffice

Servidor MCP do backoffice: expõe cada operação da API de gestão como ferramenta MCP para os clientes de IA dos operadores, com o login do pool do backoffice e confirmação em duas etapas. Não é o assistente da família e não acessa dados direto.

## Resumo

| Item | Valor |
|---|---|
| Tipo | serviço |
| Stack | Node 26 + Fastify 5 em Lambda, transporte Streamable HTTP do MCP (versões exatas em `03-arquitetura/01-sistema/09-modulos-e-camadas`, seção 7) |
| Módulos | uma ferramenta por contrato de `codigo/contratos/*/admin` (87 em 2026-12-24) |
| URL | `https://admin.my-family-pal.com/mcp` (dev: `https://admin.dev.my-family-pal.com/mcp`) |
| Dono | A definir |
| Status | em implementação: servidor pronto (RF-BKO-MCP-001 a 006 e 008), ainda sem publicação em `dev` |

## Requisitos de origem

- RF: [`01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp`](../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/README.md) e o `uso-via-assistente` de cada capacidade do módulo 05
- RNF: [`02-requisitos-nao-funcionais/02-por-componente/mcp-backoffice`](../../02-requisitos-nao-funcionais/02-por-componente/mcp-backoffice/README.md), `01-sistema/seguranca`, `01-sistema/privacidade-e-conformidade`

## Arquitetura, RNF e código

- Arquitetura: [`03-arquitetura/02-por-componente/mcp-backoffice`](../../03-arquitetura/02-por-componente/mcp-backoffice/README.md); decisões ADR-0060, ADR-0061, ADR-0062
- Código: [`codigo/servicos/mcp-backoffice`](../../codigo/servicos/mcp-backoffice/README.md)

## O que falta

| Falta | Onde |
|---|---|
| Publicar em `dev`: clientes `mcp-*` e escopo `<endereço do MCP>/use` no pool (DEC-1463), audiência na API de gestão, rotas `/mcp` e dos metadados | `RF-BKO-MCP-001` |
| Página de aprovação com a passkey para uma ação (DEC-1460) e a cobrança dela na API para o canal `mcp` | `RF-BKO-MCP-004` C03 |
| `reveal_sensitive_data` em duas etapas (DIV-1460) | `RF-BKO-MCP-005` C03 |
| Lista de clientes conectados e desconexão | `RF-BKO-MCP-007` |
