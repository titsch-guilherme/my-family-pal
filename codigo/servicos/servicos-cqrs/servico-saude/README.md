---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-SAUDE
status: proposto
deriva_de: [04-componentes/servicos-cqrs/servico-saude, ADR-0030, ADR-0033]
afeta: [servico-saude]
atualizado: 2026-12-07
---

# servico-saude

Código do serviço (ainda não criado). Crie a partir do template com `node scripts/new-service.ts servico-saude health` (a partir de `codigo/servicos/servicos-cqrs`): o script gera `command-side/` e `query-side/` (pacotes `@mfp/servico-saude-command` e `@mfp/servico-saude-query`) sem sobrescrever este README. Estrutura, regras e comandos: [`../_template-servico`](../_template-servico/README.md). Ficha: [`04-componentes/servicos-cqrs/servico-saude`](../../../../04-componentes/servicos-cqrs/servico-saude/README.md).

| Item | Valor |
|---|---|
| Linguagem/runtime | TypeScript em Node 26.14.0, Fastify 5.12.8, hexagonal, arm64 ([ADR-0033](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md), proposto) |
| Compute | Uma função Lambda para `command-side` e outra para `query-side`, mais projetores SQS (ADR-0006, proposto); entrada `main/lambda.ts` via `@fastify/aws-lambda` |
| Rotas | `/api/health/v1/commands/<Command>` e `/api/health/v1/queries/<Query>` (ADR-0018) |
| Schemas | `codigo/contratos/health/` |
| Requisitos | `01-requisitos-funcionais/03-saude-e-exercicios` |
