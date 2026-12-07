---
id: CODIGO-SERVICOS-API-AGENTE-TESTS
status: proposto
deriva_de: [04-componentes/api-agente, ADR-0030, ADR-0033]
afeta: [api-agente]
atualizado: 2026-12-07
---

# tests

Testes (incluindo avaliação do agente). Ficha: `04-componentes/api-agente`. Unidade e casos de uso com Vitest e fakes das portas (LLM, ferramentas, armazenamento); HTTP com `app.inject()` do Fastify sobre `/invocations` e `/ping`; teste de arquitetura das camadas ([`09-modulos-e-camadas`](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md)).
