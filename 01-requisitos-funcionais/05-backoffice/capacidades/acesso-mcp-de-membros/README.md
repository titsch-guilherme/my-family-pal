---
id: CAP-BKO-MCPMEM
status: aprovado
deriva_de: [01-requisitos-funcionais/05-backoffice, 01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp, 98-prompt/2026-12-22-001-mcp-para-membros.md, DEC-940, DEC-943]
afeta: [web-admin-app, mcp-backoffice, servico-identidade-familia]
atualizado: 2026-12-22
---

# acesso-mcp-de-membros

## Resumo

Onde a equipe decide **quais membros** podem usar o My Family Pal por MCP, um por vez. O acesso nasce desligado para todos (DEC-940). O que o membro faz depois de liberado está no módulo 04, em [`acesso-por-mcp`](../../../04-assistente-ia/capacidades/acesso-por-mcp/README.md).

Não confundir com [`servidor-mcp`](../servidor-mcp/README.md), que é o MCP dos próprios operadores e não muda.

## Atores

Administrador da plataforma (libera e retira); Suporte e Leitura (consultam).

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-BKO-MCPMEM-001 | Liberar o MCP para um membro | pedido (2026-12-22); DEC-940, DEC-943 | aprovado |
| RF-BKO-MCPMEM-002 | Retirar o MCP de um membro | pedido (2026-12-22); DEC-940 | aprovado |
| RF-BKO-MCPMEM-003 | Ver quem tem acesso ao MCP | derivado | aprovado |

Documentos: [histórias](historias-de-usuario/README.md) · [regras](regras-de-negocio/README.md) · [fluxos](fluxos/README.md) · [uso via assistente](uso-via-assistente/README.md).

## Relações

- Decisão técnica: ADR-0084. Operações pela API de gestão (ADR-0061); schemas depois da aprovação.
- Design: a ação na ficha do membro e a lista de liberados ainda serão desenhadas.
