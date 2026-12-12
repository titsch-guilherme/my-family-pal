---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-IDENTIDADE-FAMILIA
status: proposto
deriva_de: [04-componentes/servicos-cqrs/servico-identidade-familia, ADR-0030, ADR-0033]
afeta: [servico-identidade-familia]
atualizado: 2026-12-08
---

# servico-identidade-familia

Código do serviço: contas, famílias, membros, dependentes e convites de `01-identidade-e-familia` (lado de escrita em [`command-side`](command-side/README.md), leitura e projetor em [`query-side`](query-side/README.md)). Gerado com `node scripts/new-service.ts servico-identidade-familia family` (a partir de `codigo/servicos/servicos-cqrs`): o script gera `command-side/` e `query-side/` (pacotes `@mfp/servico-identidade-familia-command` e `@mfp/servico-identidade-familia-query`) sem sobrescrever este README. Estrutura, regras e comandos: [`../_template-servico`](../_template-servico/README.md). Ficha: [`04-componentes/servicos-cqrs/servico-identidade-familia`](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md).

| Item | Valor |
|---|---|
| Linguagem/runtime | TypeScript em Node 26.14.0, Fastify 5.12.8, hexagonal, arm64 ([ADR-0033](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md), proposto) |
| Compute | Uma função Lambda para `command-side` e outra para `query-side`, mais projetores SQS (ADR-0006, proposto); entrada `main/lambda.ts` via `@fastify/aws-lambda` |
| Rotas | `/api/family/v1/commands/<Command>` e `/api/family/v1/queries/<Query>` (ADR-0018) |
| Schemas | `codigo/contratos/family/` |
| Requisitos | `01-requisitos-funcionais/01-identidade-e-familia` |
