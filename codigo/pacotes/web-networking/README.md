---
id: CODIGO-PACOTES-WEB-NETWORKING
status: rascunho
deriva_de: [03-arquitetura/01-sistema/09-modulos-e-camadas, ADR-0018, 03-arquitetura/01-sistema/03-cqrs-e-eventos]
afeta: [web-app, web-admin-app, landing-page]
atualizado: 2026-12-07
---

# `@mfp/web-networking`

Cliente HTTP dos frontends web. Porta `HttpClient` + adaptador `fetch` que injeta os cabeçalhos obrigatórios e converte erros RFC 9457 em `HttpError` tipado. Sem dependência de React no ponto de entrada principal.

## API — `@mfp/web-networking`

| Export | Assinatura / papel |
|---|---|
| `HttpClient` (porta) | `request<T>(req: HttpRequest): Promise<HttpResponse<T>>` |
| `HttpRequest` | `{ method, path, query?, body?, headers?, idempotencyKey?, signal?, authenticated? = true }` |
| `HttpResponse<T>` | `{ status, headers, data: T, correlationId }` |
| `AccessTokenSource` (porta de sessão) | `{ getAccessToken(): Promise<string \| null> }` — `SessionProvider` de `@mfp/web-auth` satisfaz |
| `createFetchHttpClient(opts)` | `opts: { baseUrl, session?, fetch?, ids?, timeoutMs? = 15000, defaultHeaders?, onUnauthorized?, onAccountBlocked? }` |
| `command<TResult, TBody>(client, { service, major? = 1, name, body, idempotencyKey?, signal? })` | `POST /api/<service>/v<major>/commands/<name>` → `CommandAccepted<TResult>` |
| `query<TResult>(client, { service, major? = 1, name, params?, signal? })` | `GET /api/<service>/v<major>/queries/<name>?<params>` → `TResult` |
| `HttpError` | `kind: 'http' \| 'network' \| 'timeout' \| 'aborted' \| 'invalid-response'`, `status?`, `problem?: ProblemDetails`, `correlationId`, `isClientError`, `isUnauthorized` |
| `isHttpError`, `isProblemDetails` | type guards |
| `createCreationKeys(undoneBy)` | `creating(name, body, send)` repete a chave da mesma criação que ficou sem resposta (DIV-2084); `answered(name)` a esquece depois de um comando que possa ter mudado o que ela fez |
| `newIdempotencyKey()`, `createCorrelationId()`, `createTraceparent()`, `TRACEPARENT_PATTERN` | geradores (WebCrypto) |

Cabeçalhos enviados em toda requisição: `Authorization: Bearer` (se houver sessão e `authenticated !== false`), `X-Correlation-Id` (UUID por requisição), `traceparent` (W3C, novo trace por requisição), `Accept: application/json, application/problem+json`. `Idempotency-Key` só em commands: **gere uma chave por tentativa de ação do usuário** (clique) e repasse-a nas retentativas da mesma ação; `command()` gera uma se não receber.

Um command recusado pelo próprio gateway com 429 (sem `code` no corpo), também o que responde por `stream`, é enviado de novo até três vezes, com a mesma `Idempotency-Key`, depois de até 0,5, 1 e 2 segundos (DIV-2125): ele não chegou ao serviço. O 429 com `code` (`too-many-attempts`, por exemplo) é resposta do serviço e não se repete.

Respostas não-2xx viram `HttpError` com `problem` (o corpo RFC 9457, ou um sintetizado `{ type: 'about:blank', title, status }`). A mensagem do erro nunca inclui `detail` (pode ter dado pessoal).

## API — `@mfp/web-networking/react`

| Export | Papel |
|---|---|
| `HttpClientsProvider({ clients: { api?, agent? } })` | disponibiliza os clientes para a árvore |
| `useHttpClient(name: 'api' \| 'agent' = 'api')` | lê um cliente; lança se ausente |

## Exemplo (adaptador de saída de um módulo)

```ts
import { query, type HttpClient } from '@mfp/web-networking';
export const createHttpFamilyRepository = (http: HttpClient) => ({
  listMembers: () => query<Dto>(http, { service: 'family', name: 'ListFamilyMembers' }),
});
```

Testes: `pnpm --filter @mfp/web-networking test` (cabeçalhos, Idempotency-Key, query string, ProblemDetails, rede/cancelamento).
