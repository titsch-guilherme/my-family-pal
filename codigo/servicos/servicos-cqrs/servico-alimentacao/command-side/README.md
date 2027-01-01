---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-ALIMENTACAO-COMMAND-SIDE
status: proposto
deriva_de: [03-arquitetura/02-por-componente/servicos-cqrs, ADR-0006, ADR-0018, ADR-0019, ADR-0020, ADR-0033, ADR-0078]
afeta: [servicos-cqrs]
atualizado: 2026-12-22
---

# command-side (`@mfp/servico-alimentacao-command`)

Lado de escrita do serviço. Uma função Lambda (`main/lambda.ts`) atrás do API Gateway HTTP API; role IAM própria com escrita só na tabela `-write`.

```
src/
├── service-info.ts          SERVICE_NAME, SERVICE_SLUG, API_MAJOR (reescritos pelo scaffolding)
├── domain/                  item.ts: agregado Item, regras, evento ItemCreated (sem AWS/Fastify)
├── application/             create-item.ts: caso de uso do command (autoriza, aplica regra, persiste)
├── ports/                   item-repository.ts: ItemRepository, Clock, IdGenerator
├── adapters/
│   ├── inbound/http/        routes.ts (Fastify, via @mfp/service-kit), schemas.ts (JSON Schema do contrato)
│   └── outbound/
│       ├── dynamodb/        TransactWriteItems: estado + outbox + idempotência; DynamoIdempotencyStore (leitura)
│       ├── memory/          ItemRepository em memória (testes, execução local)
│       └── outbox/          domínio -> envelope CloudEvent (ADR-0018); item do outbox (TTL 90 d)
└── main/                    config.ts, container.ts (composition root), app.ts, lambda.ts, server.ts
```

## Fluxo de `CreateItem`

1. O `service-kit` exige ator (claims do autorizador JWT, ou `x-dev-actor` fora de prod) e `Idempotency-Key`; valida o corpo no JSON Schema; consulta a idempotência (repetição devolve a resposta original; mesma chave com corpo diferente dá `409`).
2. `createItemHandler` **autoriza** (pertença à família do corpo; nunca só a borda), aplica a regra de domínio e chama `ItemRepository.create`.
3. O adaptador DynamoDB grava, numa única `TransactWriteItems`: `FAMILY#<familyId>/ITEM#<id>`, `FAMILY#<familyId>/EVENT#<ulid>` (outbox, CloudEvent com `correlationid`, `causationid`, `traceparent`) e `IDEMP#<userId>#<key>/IDEMP` (TTL 24 h). Chave de idempotência duplicada cancela tudo e o kit reproduz a resposta.
4. Resposta `200` `CommandAccepted` com `aggregateId` e `{ version, eventIds }`.

`versions` (ADR-0078, DEC-900): `application/run.ts` devolve em cada command aceito os documentos que ele gravou ou excluiu, como `<tipo>/<id>` com a versão (`domain/versions.ts`). Ficam de fora os marcadores que só existem na escrita, o histórico de metas (projetado antes da meta) e as receitas recalculadas depois da transação do command (DEC-317).

## Validação de entrada: JSON Schema + Ajv nativo do Fastify (não zod)

O ADR-0018 define o JSON Schema como **fonte** dos contratos (`codigo/contratos/<servico>/commands|queries|events`), compartilhado com clientes nativos e com o catálogo de ferramentas do assistente (`x-assistant.*`). O Fastify já valida schemas JSON com Ajv na rota, o que (a) usa o mesmo artefato do contrato, sem uma segunda definição em zod que poderia divergir; (b) não acrescenta dependência nem custo de cold start; (c) devolve os erros no mesmo formato para todos os serviços (o `service-kit` converte em RFC 9457 com `errors[].pointer`). Os tipos TypeScript dos corpos são escritos à mão hoje e passarão a ser gerados dos schemas (ADR-0018). zod 4.6.7 continua disponível para validações internas que não sejam de contrato. Neste template o schema fica em `adapters/inbound/http/schemas.ts`; troque-o pelo JSON publicado em `codigo/contratos` quando existir.

## Configuração (variáveis de ambiente, definidas no IaC)

| Variável | Padrão | Uso |
|---|---|---|
| `SERVICE_ENV` | `local` | `local`/`test`/`dev`/`prod`; `STORE=memory` e `x-dev-actor` só em `local`/`test` |
| `STORE` | `memory` (local/test), `dynamodb` (demais) | adaptadores |
| `TABLE_NAME` | — | tabela `-write` (obrigatória com `dynamodb`) |
| `PSEUDONYM_SECRET` | — | segredo do HMAC de `actor_hash`/`family_hash` (obrigatório em `prod`) |
| `SERVICE_VERSION`, `LOG_LEVEL`, `PORT` | `dev`, por ambiente, `3000` | |

## Exportação dos dados do titular

Reação `data-export` (`src/main/data-export-lambda.ts`): consome `EVT-UserDataExportRequested` e grava no bucket das exportações a parte deste serviço nos dados da pessoa (`RF-BKO-ACAO-007`, `DEC-1490`), com fila, retentativa e DLQ. Só lê as tabelas do serviço, e só existe em ambiente com backoffice.

Reação `data-erasure` (`src/main/data-erasure-lambda.ts`): consome `EVT-FamilyDeleted`, 15 minutos depois, e apaga tudo o que era da família nas duas tabelas (`RNF-PRIV-006`, `DEC-2740`), com fila, retentativa e DLQ. Com `EVT-MemberLeft` e `EVT-MemberRemoved`, que também saem quando a conta é excluída, apaga só o que é da pessoa e tira dos cardápios as porções, metas, alimentos diários e avisos dela (`src/application/member-erasure.ts`), e a lista de compras passa a pedir só as porções de quem ficou (`RN-ALI-COMPRAS-007`, `DIV-2741`); receitas, alimentos e favoritos são da família e ficam (`RN-IDF-FAMILIA-008`, `RN-IDF-AUTH-010`, `DEC-2741`, PQ-215).

## Testes (`pnpm test`)

`domain.test.ts` (regras puras), `create-item.test.ts` (caso de uso + outbox em memória), `http.test.ts` (`app.inject()`: sucesso, idempotência, `Idempotency-Key` ausente, validação, 403, 401), `dynamo-item-repository.test.ts` (client mockado: chaves por família, transação única, conflitos), `lambda.test.ts` (evento do HTTP API com claims), `architecture.test.ts` (domain/application/ports sem Fastify/AWS SDK; AWS SDK só em `adapters/outbound/dynamodb`).
