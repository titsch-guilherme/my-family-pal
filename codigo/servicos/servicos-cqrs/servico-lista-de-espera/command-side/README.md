---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-LISTA-DE-ESPERA-COMMAND-SIDE
status: implementado
deriva_de: [03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md, ADR-0006, ADR-0018, ADR-0019, ADR-0020, ADR-0033]
afeta: [servico-lista-de-espera]
atualizado: 2026-12-13
---

# command-side (`@mfp/servico-lista-de-espera-command`)

Três Lambdas do mesmo pacote (`pnpm build` → `dist/{lambda,mailer,notifications}/index.mjs`):

| Bundle | Entrada | Faz |
|---|---|---|
| `lambda` | `main/lambda.ts` (HTTP API) | `JoinWaitlist`, `ConfirmWaitlistEmail`, `LeaveWaitlist` e `POST /api/waitlist/v1/unsubscribe` (RFC 8058), sem autorizador |
| `mailer` | `main/mailer-lambda.ts` (SQS) | Reação a `WaitlistSignupRequested`: lê a inscrição e envia o e-mail de confirmação pelo SES |
| `notifications` | `main/notifications-lambda.ts` (SQS ← SNS ← SES) | Bounce permanente ou reclamação: apaga a inscrição |

```
src/
├── domain/waitlist-entry.ts     inscrição, prazos (7 dias), limite de reenvio, eventos (sem o e-mail)
├── application/commands.ts      inscrever, confirmar, sair, remover endereço recusado
├── application/confirmation-email.ts  textos en-US/pt-BR do e-mail e links da landing (token no fragmento)
├── ports/waitlist.ts            WaitlistRepository, TokenKeys, Mailer, Clock, IdGenerator
├── adapters/inbound/http        rotas públicas (schemas de codigo/contratos/waitlist)
├── adapters/inbound/sqs         e-mail de confirmação, notificações do SES
├── adapters/outbound/dynamodb   tabela -write: ENTRY#, EMAIL#, TOKEN#, outbox
├── adapters/outbound/ses        SES v2 com configuration set e cabeçalhos de saída em um clique
├── adapters/outbound/crypto     HMAC do e-mail e dos tokens (segredo do ambiente)
└── main/                        config, container, entradas Lambda e servidor local
```

## Configuração (variáveis do IaC)

| Variável | Padrão | Uso |
|---|---|---|
| `SERVICE_ENV` | `local` | `local`/`test` aceitam `STORE=memory`, `MAILER=memory` e o segredo de desenvolvimento |
| `TABLE_NAME` | — | tabela `mfp-<env>-lista-de-espera-write` |
| `WAITLIST_SECRET` | só local | HMAC do e-mail e dos tokens (`mfp/<env>/waitlist/hmac-secret`) |
| `SITE_ORIGIN` | `http://localhost:4100` | base dos links do e-mail |
| `MAILER`, `MAIL_FROM`, `SES_CONFIGURATION_SET` | `memory` local, `ses` fora | envio |
| `PSEUDONYM_SECRET`, `SERVICE_VERSION`, `LOG_LEVEL`, `PORT` | | como nos outros serviços |

## Testes (`pnpm test`)

`tests/waitlist.test.ts` cobre os cenários de `RF-LND-ESPERA-002` a `-006` pela HTTP (app Fastify com tabela e e-mail em memória); `tests/adapters.test.ts` cobre o DynamoDB (forma da transação e TTL), o SES, as notificações e as chaves; `tests/architecture.test.ts` as regras hexagonais.
