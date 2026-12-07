---
id: CODIGO-SERVICOS-API-AGENTE
status: proposto
deriva_de: [04-componentes/api-agente, ADR-0030, ADR-0033, ADR-0007]
afeta: [api-agente]
atualizado: 2026-12-07
---

# api-agente

Código do assistente. Ficha: [`04-componentes/api-agente`](../../../04-componentes/api-agente/README.md). Arquitetura: [`03-arquitetura/02-por-componente/api-agente`](../../../03-arquitetura/02-por-componente/api-agente/README.md).

- `src/` código ([estrutura interna](src/README.md))
- `tests/` testes ([convenções](tests/README.md))

## Stack

Node 26.14.0, TypeScript 7.0.2 e **Fastify 5.12.8**, arquitetura hexagonal ([ADR-0033](../../../03-arquitetura/01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md), seção "api-agente"). É um **servidor HTTP em container**, com o contrato do AgentCore (`POST /invocations`, `GET /ping`, porta **8080**), executável em Lambda via Lambda Web Adapter no plano B ([ADR-0007](../../../03-arquitetura/01-sistema/02-decisoes-adr/0007-compute-api-agente.md)). Pacote do workspace pnpm (`@mfp/api-agente`, `servicos/api-agente` em `pnpm-workspace.yaml`), ainda por criar. Fica **isolado**: não importa código de nenhum serviço CQRS e não usa o plugin de autenticação por claims do API Gateway do `@mfp/service-kit`; reutiliza só as partes genéricas (logger, correlação, erros RFC 9457) e `@mfp/contracts`.
