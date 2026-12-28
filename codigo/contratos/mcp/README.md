---
id: CODIGO-CONTRATOS-MCP
status: proposto
deriva_de: [ADR-0084, RF-IA-MCP-006, ADR-0018]
afeta: [mcp-membros, api-agente]
atualizado: 2026-12-28
---

# contratos/mcp

Evento do servidor MCP para membros (`mcp-membros`). As ferramentas não têm contrato aqui: são as dos serviços com `x-assistant.exposed`.

| Contrato | O que faz | Requisitos |
|---|---|---|
| [`EVT-MemberActionRecorded`](events/MemberActionRecorded.v1.json) | Diz o que o cliente de IA fez, tentou ou teve recusado. O `api-agente` o mostra em "Ações do assistente". | RF-IA-MCP-006 |
