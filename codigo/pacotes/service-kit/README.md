---
id: CODIGO-PACOTES-SERVICE-KIT
status: proposto
deriva_de: [ADR-0033, ADR-0018, ADR-0010, 03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/padroes-obrigatorios.md]
afeta: [servicos-cqrs, api-agente]
atualizado: 2026-12-07
---

# @mfp/service-kit

Kit técnico compartilhado pelos microsserviços CQRS ([ADR-0033](../../../03-arquitetura/01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md)). Pacote source-first (`exports` aponta para `src/*.ts`); roda no Node 26 por type stripping e no esbuild. Não tem regra de negócio nem conhece AWS: o adaptador Lambda (`@fastify/aws-lambda`) fica no `main/lambda.ts` de cada serviço. O `api-agente` pode reutilizar as partes genéricas (logger, correlação, erros).

## API pública

| Export | Para quê |
|---|---|
| `createServiceApp(options)` | Instância Fastify 5.12.8 pronta: logger pino JSON, contexto, autenticação, erros RFC 9457 e `GET /health`. Opções: `service`, `side` (`command`/`query`), `env`, `version`, `logLevel`, `logStream`, `devAuth`, `pseudonymSecret`, `idempotencyStore` |
| `registerCommand(app, def)` | `POST /api/<slug>/v<major>/commands/<Name>`: exige ator e `Idempotency-Key`, valida o corpo (JSON Schema/Ajv), reproduz repetições, `409` se a chave for reusada com outro corpo, `200 CommandAccepted` |
| `registerQuery(app, def)` | `GET /api/<slug>/v<major>/queries/<Name>`: exige ator, valida a query string |
| `IdempotencyStore`, `InMemoryIdempotencyStore`, `DuplicateRequestError` | Porta de idempotência (modos `after-response` e `transactional`); implementação em memória. DynamoDB fica no adaptador do serviço |
| `DomainError`, `ValidationError`, `UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `ConflictError` | Erros mapeados para problem+json (`type` = `https://my-family-pal.com/errors/<code>`) |
| `assertFamilyMember`, `assertFamilyAdmin`, `roleInFamily` | Autorização por pertença/papel a partir das claims (dica assinada: a decisão final é do serviço) |
| `Actor`, `RequestContext`, `ServiceApp` | Tipos; `request.actor` e `request.ctx` ficam disponíveis nos handlers |
| `buildProblem`, `sendProblem`, `parseTraceparent`, `ulid`, `createPseudonymizer`, `REDACT_PATHS` | Utilitários |

Subpaths puros (sem Fastify), para `domain/` e `application/` dos serviços: `@mfp/service-kit/errors` e `@mfp/service-kit/authz`. O índice (`@mfp/service-kit`) só entra em `application/` e `ports/` como `import type`.

## Comportamento

- **Correlação:** `X-Correlation-Id` aceito (se válido) ou gerado; `traceparent` W3C continuado com novo span; ambos voltam na resposta e entram em todos os logs (`correlation_id`, `trace_id`, `span_id`, `request_id` = `awsRequestId`/id do API Gateway).
- **Logs:** uma linha JSON por evento; campos base `service`, `side`, `env`, `version`, `level` (maiúsculas), `timestamp` ISO 8601, `message`; por requisição `operation`, `outcome` (`ok`/`rejected`/`error`), `error_code`, `actor_hash`, `family_hash` (HMAC com `pseudonymSecret`; nunca o id em claro). Access log próprio (o log automático do Fastify é desligado); sem corpo, sem `Authorization`/`Cookie`; `redact` como rede de proteção. Escrita síncrona em stdout.
- **Autenticação:** `request.actor` = `{ userId, familyId, roles, memberships, type }` a partir das claims `mfp:uid` e `mfp:memberships` (`<familyId>:<admin|member|dependent>`) do autorizador JWT do API Gateway HTTP API, lidas de `request.awsLambda.event.requestContext.authorizer.jwt.claims` (decoração do `@fastify/aws-lambda`, não forjável por header). `familyId` ativo = header `X-Family-Id` validado contra as pertenças, ou a única pertença. Fora de `prod` (padrão: `local` e `test`) aceita também o header `x-dev-actor` (JSON `{"userId","memberships":{"<familyId>":"admin"}}`); a factory recusa `devAuth` em `prod`.
- **Idempotência:** chave por `(userId, Idempotency-Key)`, impressão digital do command + corpo canônico, TTL 24 h. `after-response` (memória): o kit grava após o handler. `transactional` (DynamoDB): o adaptador grava na MESMA transação do estado e do outbox via `ctx.idempotency.recordFor(output)`; o kit só consulta antes e, se a transação acusar `DuplicateRequestError` (corrida), relê e reproduz.
- **Erros:** todo erro vira `application/problem+json` com `type`, `title`, `status`, `detail`, `instance`, `code`, `correlationId`, `traceId` e `errors[]` (`pointer` JSON Pointer; `?param` em query string; `header:<nome>`). Domínio `422`, validação `400`, `401`, `403`, `404`, `409`; qualquer exceção não prevista vira `500` genérico, sem detalhes (o detalhe vai só para o log).
- **Validação:** Ajv nativo do Fastify, sem coerção silenciosa de propriedades extras (`additionalProperties: false` nos contratos; `removeAdditional` desligado), `allErrors` ligado, extensão `x-assistant` aceita.

## Testes

`pnpm test` (Vitest + `app.inject()`): correlação e traceparent, redação e pseudonimização de logs, problem+json (400/401/403/404/409/422/500), `Idempotency-Key` ausente (400), repetição idempotente e conflito, claims do autorizador via `@fastify/aws-lambda`, recusa de `devAuth` em prod.
