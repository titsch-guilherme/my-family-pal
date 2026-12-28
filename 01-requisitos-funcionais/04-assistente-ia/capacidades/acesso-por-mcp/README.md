---
id: CAP-IA-MCP
status: aprovado
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 98-prompt/2026-12-22-001-mcp-para-membros.md, DEC-940, DEC-941, DEC-942, DEC-943]
afeta: [mcp-membros, servico-identidade-familia, api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-22
---

# acesso-por-mcp

## Resumo

Um membro liberado usa o My Family Pal a partir de um cliente de IA dele, como o Claude, por MCP (Model Context Protocol). O pedido do responsável: "ter um serviço de MCP também para membros, o serviço de MCP não fica liberado para qualquer membro, é necessário que o acesso ao MCP seja liberado membro a membro". O acesso nasce desligado. Quem libera e retira é um operador, no backoffice ([`acesso-mcp-de-membros`](../../../05-backoffice/capacidades/acesso-mcp-de-membros/README.md)).

Pelo MCP, a pessoa consulta e altera o que o assistente também alcança, com as permissões dela e nada além. O que é sensível passa por prévia e confirmação, e o que tira o acesso de alguém fica só no app. O modelo de linguagem é o do cliente da pessoa, e o servidor não chama modelo nenhum.

**Não é o assistente** (não há conversa no app nem uso do `api-agente`) **e não é o MCP do backoffice**, que é de operadores, tem outro login e não muda. Decisão técnica: ADR-0084.

## Atores

Membro adulto liberado; cliente de IA conectado; operador (só para liberar e retirar, no módulo 05).

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IA-MCP-001 | Só o membro liberado usa o MCP | pedido (2026-12-22); DEC-940, DEC-943 | aprovado |
| RF-IA-MCP-002 | Conectar um cliente de IA com a conta do app | pedido (2026-12-22); derivado | aprovado |
| RF-IA-MCP-003 | Aviso e aceite antes de conectar | derivado (dados de saúde e de dependentes); RNF-PRIV-002 | aprovado |
| RF-IA-MCP-004 | As mesmas ferramentas do assistente, com as permissões da pessoa | DEC-941 | aprovado |
| RF-IA-MCP-005 | Prévia e confirmação, e ações que ficam só no app | DEC-942 | aprovado |
| RF-IA-MCP-006 | O que foi feito por MCP aparece em "Ações do assistente" | derivado; RF-IA-LIMITES-013 | aprovado |
| RF-IA-MCP-007 | Ver e desconectar os clientes conectados | derivado | aprovado |
| RF-IA-MCP-008 | Erros, limites e conteúdo para o cliente | derivado | aprovado |
| RF-IA-MCP-009 | Entrada de teste do MCP, só em dev | pedido (2026-12-23); DEC-949 | aprovado |
| RF-IA-MCP-010 | Permitir cada cliente de IA na primeira conexão | pedido (2026-12-28); DEC-2459 | proposto |

Documentos: [histórias](historias-de-usuario/README.md) · [regras](regras-de-negocio/README.md) · [fluxos](fluxos/README.md) · [uso via assistente](uso-via-assistente/README.md).

## Relações

- Componente novo: `mcp-membros` ([ficha](../../../../04-componentes/mcp-membros/README.md), [arquitetura](../../../../03-arquitetura/02-por-componente/mcp-membros/README.md), [RNF](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md)).
- Ferramentas: [`catalogo-de-ferramentas`](../catalogo-de-ferramentas/README.md), sem lista própria. Níveis de confirmação: [`confirmacoes-e-limites`](../confirmacoes-e-limites/README.md).
- Privacidade: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`. A validação jurídica do envio a um cliente de terceiros está em aberto (`PQ-421`).
- Design: telas `ConexaoMcp` (aviso, como conectar e clientes conectados) e `HistoricoConversas` (entrada).
