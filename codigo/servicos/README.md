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
