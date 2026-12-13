---
id: CAP-BKO-MCP
status: proposto
deriva_de: [01-requisitos-funcionais/05-backoffice, 98-prompt/2026-12-13-007-backoffice-v1.md]
afeta: [mcp-backoffice, web-admin-app]
atualizado: 2026-12-13
---

# servidor-mcp

## Resumo

Uma interface para fazer **todas** as ações do backoffice por MCP (Model Context Protocol), a partir de um cliente de IA como o Claude Code ou o Claude Desktop (pedido: "uma interface para realizar todas as ações de Backoffice via MCP, também com login via SSO e MFA, tudo que puder ser feito no backoffice o MCP deve suportar"). O servidor fica em `admin.my-family-pal.com/mcp`, aceita só tokens do pool do backoffice obtidos pelo login do operador e expõe uma ferramenta para cada operação da API de gestão. As ferramentas são geradas do mesmo contrato da API, e um teste impede que uma operação fique sem ferramenta. O que muda dados passa por confirmação em duas etapas.

O servidor MCP do backoffice **não é o assistente da família**: é um canal do operador, com outro login e outra fronteira de confiança, e nunca chama o `api-agente` (invariante 4; IA-P-12). Decisão técnica: ADR-0062.

## Atores

Operador (qualquer papel, com as ferramentas do papel); cliente MCP cadastrado.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-BKO-MCP-001 | Conectar um cliente MCP com o login do operador | pedido (2026-12-13); [sugestão BKO-P-20] | proposto |
| RF-BKO-MCP-002 | Toda operação do backoffice é uma ferramenta | pedido (2026-12-13): "tudo que puder ser feito no backoffice o MCP deve suportar" | proposto |
| RF-BKO-MCP-003 | Ferramentas conforme o papel | derivado; `RN-BKO-ACESSO-007` | proposto |
| RF-BKO-MCP-004 | Confirmação em duas etapas para o que muda dados | derivado (segurança de agentes) | proposto |
| RF-BKO-MCP-005 | Motivo e dado sensível pelo MCP | derivado; `RN-BKO-VISAO-002`, `-005` | proposto |
| RF-BKO-MCP-006 | Lotes e resultados longos pelo MCP | pedido (2026-12-13); [sugestão BKO-P-21] | proposto |
| RF-BKO-MCP-007 | Ver e desconectar clientes MCP | derivado | proposto |
| RF-BKO-MCP-008 | Erros e limites claros para o cliente | derivado | proposto |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Componente novo: `mcp-backoffice` (`04-componentes/mcp-backoffice`, `03-arquitetura/02-por-componente/mcp-backoffice`, `02-requisitos-nao-funcionais/02-por-componente/mcp-backoffice`).
- Login: `RF-BKO-ACESSO-003`, ADR-0060. Operações: [`api-de-gestao`](../api-de-gestao/README.md), ADR-0061.
- Semelhança com o módulo 04: lá, as ferramentas do assistente também são geradas dos contratos (catálogo de ferramentas); aqui o mesmo padrão é aplicado ao contrato administrativo, sem compartilhar código de autorização nem token.
