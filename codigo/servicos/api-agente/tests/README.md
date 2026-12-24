---
id: CODIGO-SERVICOS-API-AGENTE-TESTS
status: proposto
deriva_de: [04-componentes/api-agente, ADR-0030, ADR-0033]
afeta: [api-agente]
atualizado: 2026-12-24
---

# tests

Testes (incluindo avaliação do agente). Ficha: `04-componentes/api-agente`. Unidade e casos de uso com Vitest e fakes das portas (LLM, ferramentas, armazenamento); HTTP com `app.inject()` do Fastify sobre `/invocations` e `/ping`; teste de arquitetura das camadas ([`09-modulos-e-camadas`](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md)).

| Pasta ou arquivo | O que prova |
|---|---|
| `agent/`, `tools/` | Casos de teste dos RFs, camada Unitário: o agente inteiro por HTTP, com modelo roteirizado e serviços falsos |
| `conversations/` | Suíte B do [ADR-0085](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md), camada Mockado: conversas roteirizadas com o código de verdade dos serviços de família, de alimentação e de saúde, em memória (commands e consultas). `world.ts` monta a família |
| `scripted-model.ts` | O modelo roteirizado. Nenhum teste chama um modelo de verdade |
| `fake-table.ts` | O DynamoDB que os adaptadores usam: condições, transações, páginas e lotes recusados |
