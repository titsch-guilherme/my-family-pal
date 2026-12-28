---
id: CODIGO-SERVICOS
status: rascunho
deriva_de: [codigo/README, ADR-0030, ADR-0033]
afeta: [servicos-cqrs, api-agente]
atualizado: 2026-12-07
---

# servicos

Back-end em Node 26.14.0 + Fastify, hexagonal ([ADR-0033](../../03-arquitetura/01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md)).

| Pasta | O que é | Estado | Ficha |
|---|---|---|---|
| [`servicos-cqrs/`](servicos-cqrs/README.md) | Um serviço por domínio (`command-side` + `query-side`), gerados de `_template-servico` com `scripts/new-service.ts`; kit em [`../pacotes/service-kit`](../pacotes/service-kit/README.md) | Template e kit verificados; serviços ainda não gerados | [`04-componentes/servicos-cqrs`](../../04-componentes/servicos-cqrs/README.md) |
| [`api-agente/`](api-agente/README.md) | Assistente isolado (invariante 4): servidor Fastify em container | Sem código | [`04-componentes/api-agente`](../../04-componentes/api-agente/README.md) |
| [`mcp-membros/`](mcp-membros/README.md) | Servidor MCP para membros liberados: as ferramentas do assistente no cliente de IA da pessoa (ADR-0084) | Em implementação; sem publicação | [`04-componentes/mcp-membros`](../../04-componentes/mcp-membros/README.md) |
| [`mcp-backoffice/`](mcp-backoffice/README.md) | Servidor MCP do backoffice: as operações da API de gestão como ferramentas (ADR-0062) | Implementado; sem publicação | [`04-componentes/mcp-backoffice`](../../04-componentes/mcp-backoffice/README.md) |
