---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-IDENTIDADE-FAMILIA-QUERY-SIDE
status: proposto
deriva_de: [03-arquitetura/02-por-componente/servicos-cqrs, ADR-0006, ADR-0018, ADR-0019, ADR-0020, ADR-0033]
afeta: [servicos-cqrs]
atualizado: 2026-12-07
---

# query-side (`@mfp/servico-identidade-familia-query`)

Lado de leitura do serviço. Duas funções Lambda com roles IAM próprias, ambas só na tabela `-read`: `query-api` (`main/lambda.ts`, HTTP API) e `projector` (`main/projector-lambda.ts`, SQS).

```
src/
├── service-info.ts          SERVICE_NAME, SERVICE_SLUG, API_MAJOR (reescritos pelo scaffolding)
├── domain/                  item-view.ts: projeção ItemView, ItemPage
├── application/             queries.ts (GetItem, ListItems: autorizam e leem), project-item-created.ts (projetor), page-token.ts
├── ports/                   item-view-repository.ts (todo método exige familyId)
├── adapters/
│   ├── inbound/
│   │   ├── http/            routes.ts (Fastify, via @mfp/service-kit), schemas.ts (JSON Schema das queries)
│   │   └── sqs/             projector-handler.ts: SQS -> CloudEvent -> caso de uso; ReportBatchItemFailures
│   └── outbound/
│       ├── dynamodb/        Get/Query por FAMILY#<familyId>; upsert condicional por versão
│       └── memory/          projeção em memória (testes, execução local)
└── main/                    config.ts, container.ts (composition root), app.ts, lambda.ts, projector-lambda.ts, server.ts
```

## Regras

- Lê **só** a tabela de leitura do próprio serviço; toda consulta exige o `familyId` e confere a pertença do chamador (`GetItem`, `ListItems`). O cursor `nextToken` é validado contra a família da consulta.
- Consistência eventual: `GetItem` aceita `minVersion` (versão devolvida pelo command); se a projeção ainda estiver atrás, `409 projection-behind` e o cliente repete. A resposta traz `asOfVersion`.
- **Projetor idempotente:** `upsertIfNewer` grava só se a versão do evento for maior (`ConditionExpression`); reentrega e eventos fora de ordem viram `skipped`; tipo desconhecido é ignorado; dado inválido falha a mensagem (retentativa e DLQ). O handler SQS responde com falhas parciais (`batchItemFailures`).
- O corpo da mensagem SQS vem do EventBridge: o CloudEvent do projeto está em `detail`.

## Configuração, validação e testes

Mesmas variáveis do command-side (`TABLE_NAME` aponta para a tabela `-read`; porta local `3001`) e mesma escolha de validação (JSON Schema + Ajv do Fastify). Em memória o query-side não recebe eventos do command-side (processos separados): os testes alimentam a projeção chamando o projetor.

`pnpm test`: `http.test.ts` (consultas sobre a projeção, 404, 409, 403, 401, 400, paginação e cursor forjado), `projector.test.ts` (idempotência, ordem, adaptador SQS), `dynamo-item-view-repository.test.ts` (client mockado), `architecture.test.ts`.
