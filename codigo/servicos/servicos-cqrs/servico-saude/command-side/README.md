---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-SAUDE-COMMAND-SIDE
status: proposto
deriva_de: [03-arquitetura/02-por-componente/servicos-cqrs, ADR-0006, ADR-0018, ADR-0019, ADR-0020, ADR-0033]
afeta: [servicos-cqrs]
atualizado: 2026-12-12
---

# command-side (`@mfp/servico-saude-command`)

Lado de escrita do serviço: os 24 commands de `codigo/contratos/health/commands`. Uma função Lambda (`main/lambda.ts`) atrás do API Gateway HTTP API; role IAM com escrita na tabela `-write` e leitura do item `DIRECTORY` da `-read`.

```
src/
├── domain/        catalogs.ts (catálogos de exercícios e medidas de 01-requisitos-funcionais/_artefatos, embutidos no bundle)
│                  model.ts, events.ts, work.ts (unidade de trabalho: documentos lidos, gravados e eventos)
│                  access.ts (matriz adulto/responsável/dependente, DEC-027), exercises.ts, workouts.ts, sessions.ts, goals.ts
├── application/   commands.ts: um caso de uso por command (autoriza na projeção da família, lê, aplica a regra, grava)
├── ports/         health-repository.ts: HealthRepository, MemberDirectory, Clock, IdGenerator
├── adapters/
│   ├── inbound/http/   routes.ts (uma rota por contrato publicado), contract-schema.ts
│   └── outbound/       dynamodb/ (TransactWriteItems), memory/ (testes e perfil memory), outbox/ (CloudEvent)
└── main/          config.ts, container.ts, sample-family.ts (perfil memory), app.ts, lambda.ts, server.ts
```

- **Tabela `-write`**: `PK=FAMILY#<familyId>`, `SK=<KIND>#<id>` (`EXERCISE`, `WORKOUT`, `PLAN`, `SESSION`, `GOAL`, `ENTRY`, `ASSESSMENT`, `PLANLOG`) com `version` otimista; outbox `EVENT#<ulid>` (TTL 90 d); idempotência `IDEMP#<userId>#<key>`. Um command = uma transação (documentos + outbox + idempotência); conflito de versão refaz o command sobre o estado novo (3 tentativas).
- **Plano em vigor em cada dia** (`plan-log.ts`, `RN-INI-PAINEL-009`, DEC-318): todo command que muda o plano que um membro segue acrescenta um período ao documento `PLANLOG#<memberId>`, na mesma transação. Fica fora de `versions`.
- **Autorização**: pela projeção da família mantida pelo projetor do query-side a partir de `mfp.family.*` (`FAMILY#<id>/DIRECTORY` na `-read`), nunca só pelas claims. Dados em unidades SI (kg, cm, mm, s, m).
- **Eventos**: `mfp.health.<Evento>.v1` sem valores de medidas, cargas ou notas (só ids, tipos e contagens).
- **`multipleOf`**: o Ajv do kit compara divisões em ponto flutuante (78,1 ÷ 0,01 ≠ inteiro); a rota retira `multipleOf` do schema do Fastify e confere com tolerância em `contract-schema.ts` (mesmo `400`).

## Configuração

| Variável | Padrão | Uso |
|---|---|---|
| `SERVICE_ENV`, `STORE` | `local`, `memory` (local/test) | como no template |
| `TABLE_NAME` | — | tabela `-write` (obrigatória com `dynamodb`) |
| `READ_TABLE_NAME` | `TABLE_NAME` com `-read` | projeção da família |
| `SEED_SAMPLE_FAMILY` | `true` com `memory` | só no `server.ts` local: família de exemplo dos protótipos (`x-dev-actor` com `userId` `guilherme`, `marina`). A Lambda (`main/container.ts`) não conhece semente nem memória, e o synth recusa essa variável (ADR-0067) |

## Exportação dos dados do titular

Reação `data-export` (`src/main/data-export-lambda.ts`): consome `EVT-UserDataExportRequested` e grava no bucket das exportações a parte deste serviço nos dados da pessoa (`RF-BKO-ACAO-007`, `DEC-1490`), com fila, retentativa e DLQ. Só lê as tabelas do serviço, e só existe em ambiente com backoffice.

Reação `data-erasure` (`src/main/data-erasure-lambda.ts`): consome `EVT-FamilyDeleted`, 15 minutos depois, e apaga tudo o que era da família nas duas tabelas (`RNF-PRIV-006`, `DEC-2740`), com fila, retentativa e DLQ. Com `EVT-MemberLeft` e `EVT-MemberRemoved`, que também saem quando a conta é excluída, apaga só o que é da pessoa; os exercícios criados por ela são da família e ficam (`RN-IDF-FAMILIA-008`, `RN-IDF-AUTH-010`, `DEC-2741`).

## Testes (`pnpm test`)

`rf-sau-*.test.ts` (um teste por cenário Gherkin, nome `[RF-SAU-...] Cnn <título>`), `http.test.ts`, `lambda.test.ts`, `dynamo-health-repository.test.ts`, `architecture.test.ts`.
