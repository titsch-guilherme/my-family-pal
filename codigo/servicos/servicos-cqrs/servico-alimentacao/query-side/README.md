---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-ALIMENTACAO-QUERY-SIDE
status: proposto
deriva_de: [03-arquitetura/02-por-componente/servicos-cqrs, ADR-0006, ADR-0018, ADR-0019, ADR-0020, ADR-0033, ADR-0078]
afeta: [servicos-cqrs]
atualizado: 2026-12-22
---

# query-side (`@mfp/servico-alimentacao-query`)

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

- Conta bloqueada pelo backoffice, ou de família bloqueada, recebe `403 account-blocked`: o projetor guarda o bloqueio no diretório da família, usado pela autorização dos dois lados.
- Lê **só** a tabela de leitura do próprio serviço; toda consulta exige o `familyId` e confere a pertença do chamador (`GetItem`, `ListItems`). O cursor `nextToken` é validado contra a família da consulta.
- **Ler a própria escrita** (ADR-0078, DEC-900): antes de cada query, `application/read-your-writes.ts` confere `minVersion` (consultas de um item: alimento, receita, meta, dieta e alergias) e os pares de `versions` dos tipos que a query lê (`NUTRITION_READ_SCOPES`, de `contratos/nutrition/read-scopes.ts`), e responde `409 projection-behind` com `Retry-After` enquanto a `-read` estiver atrás, também sem o documento. Quem não é da família recebe o `403` antes da espera. A marca de exclusão conta como em dia, e a exclusão de alimento, receita ou registro do diário a deixa mesmo quando a cópia nunca chegou. `versions` aceita 4.000 caracteres, porque o id de um registro do diário leva o membro e o dia. O teste `adr-0078-versoes` falha se a tabela não disser um tipo que a query lê.
- **Alimentação do Início** (`GetHomeNutritionSummary`, `home-queries.ts` e `home.ts`): consumo de hoje contra a meta, refeições do cardápio e registradas por dia (até 92 dias) de cada membro ativo, e os passos do guia, com as mesmas contagens do guia do cardápio. O diário é lido por membro e mês, e os cardápios por semana. Só para adultos; dependente com conta recebe `403 adult-required`.
- **Projetor idempotente:** `upsertIfNewer` grava só se a versão do evento for maior (`ConditionExpression`); reentrega e eventos fora de ordem viram `skipped`; tipo desconhecido é ignorado; dado inválido falha a mensagem (retentativa e DLQ). O handler SQS responde com falhas parciais (`batchItemFailures`).
- O corpo da mensagem SQS vem do EventBridge: o CloudEvent do projeto está em `detail`.

## Configuração, validação e testes

Mesmas variáveis do command-side (`TABLE_NAME` aponta para a tabela `-read`; porta local `3001`) e mesma escolha de validação (JSON Schema + Ajv do Fastify). Em memória o query-side não recebe eventos do command-side (processos separados): os testes alimentam a projeção chamando o projetor.

`pnpm test`: `http.test.ts` (consultas sobre a projeção, 404, 409, 403, 401, 400, paginação e cursor forjado), `projector.test.ts` (idempotência, ordem, adaptador SQS), `dynamo-item-view-repository.test.ts` (client mockado), `architecture.test.ts`.

## Consultas do backoffice

`AdminGetMemberData` (RF-BKO-VISAO-004, contrato em `nutrition/admin`) responde na API de gestão, com o login dos operadores e a função `admin-query` (`main/admin-lambda.ts`), que só lê a `-read`. O [`@mfp/admin-kit`](../../../../pacotes/admin-kit/README.md) confere sessão, papel e motivo e escreve a trilha.

O dado sensível só abre depois de uma revelação (RF-BKO-VISAO-005): o projetor guarda uma cópia de `mfp.family.SensitiveDataRevealed` por membro e operador (`REVEAL#<memberId>#<operatorId>`), que expira com ela (TTL e conferência na leitura). Uma cópia atrasada nunca encurta a revelação aberta. Sem revelação, a consulta nem lê o dado e responde `hidden` (DEC-1410).
