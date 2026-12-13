---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-SAUDE-QUERY-SIDE
status: proposto
deriva_de: [03-arquitetura/02-por-componente/servicos-cqrs, ADR-0006, ADR-0018, ADR-0019, ADR-0020, ADR-0033]
afeta: [servicos-cqrs]
atualizado: 2026-12-12
---

# query-side (`@mfp/servico-saude-query`)

Lado de leitura: as 12 queries de `codigo/contratos/health/queries` (`query-api`, `main/lambda.ts`) e o projetor SQS (`projector`, `main/projector-lambda.ts`).

```
src/
├── domain/        catalogs.ts, model.ts, access.ts (mesma matriz do command-side), views.ts (valores derivados)
├── application/   queries.ts (autorizam e leem), projector.ts, page-token.ts
├── ports/         read-model.ts: ReadModelRepository, WriteModelSource, Clock
└── adapters/      inbound/http (uma rota por contrato; idioma por Accept-Language ou `locale`), inbound/sqs, outbound/dynamodb, outbound/memory
```

- **Projetor**: eventos `mfp.health.*` fazem reler, na `-write` (leitura consistente), os documentos tocados e copiá-los para a `-read` só se mais novos; exclusão deixa marca (`deleted`), para uma cópia atrasada não voltar. Eventos `mfp.family.*` mantêm `FAMILY#<id>/DIRECTORY` (tipo, papel, conta vinculada e estado de cada membro), usado pela autorização dos dois lados.
- **Derivados na leitura** (`views.ts`): duração estimada (RN-SAU-TREINO-015), 1RM de Epley e volume (RN-SAU-EXERCICIO-006, RN-SAU-EXECUCAO-007), recordes a partir da segunda sessão (RN-SAU-EXERCICIO-007), andamento do objetivo (RN-SAU-OBJETIVO-004), próximo treino do plano (RN-SAU-TREINO-005, -010), sessão esquecida após 6 h.
- **Sessão em andamento** (`GetActiveWorkoutSession`): lida da `-write` (consistente), porque `LogWorkoutSet` não publica evento e a retomada precisa das séries já registradas.

| Variável | Padrão | Uso |
|---|---|---|
| `TABLE_NAME` | — | tabela `-read` |
| `WRITE_TABLE_NAME` | `TABLE_NAME` com `-write` | leitura do projetor e da sessão em andamento |
| `SEED_SAMPLE_FAMILY` | `true` com `memory` | só no `server.ts` local: família de exemplo (sem dados: no perfil memory nenhum evento chega a este processo). A Lambda não a lê (ADR-0067) |

Testes: `rf-sau-*.test.ts` (cenários de leitura), `projector.test.ts`, `http.test.ts`, `architecture.test.ts`.
