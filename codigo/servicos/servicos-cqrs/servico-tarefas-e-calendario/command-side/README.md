---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-TAREFAS-E-CALENDARIO-COMMAND-SIDE
status: proposto
deriva_de: [03-arquitetura/02-por-componente/servicos-cqrs, 01-requisitos-funcionais/08-tarefas-e-calendario, ADR-0006, ADR-0018, ADR-0019, ADR-0020, ADR-0033, ADR-0078]
afeta: [servicos-cqrs]
atualizado: 2026-12-24
---

# command-side (`@mfp/servico-tarefas-e-calendario-command`)

Lado de escrita: `CreateRoutine`, `CreateChore`, `UpdateTask`, `DeleteTask`, `SaveTaskTemplate`, `UpdateTaskTemplate`, `DeleteTaskTemplate`, `AdjustStars`, `SaveReward`, `DeleteReward`, `RedeemReward`, `DecideRewardRequest`, `CompleteTaskOccurrence`, `ReopenTaskOccurrence`, `SkipTaskOccurrence`, `UnskipTaskOccurrence` e `ClaimTaskOccurrence`, de `codigo/contratos/planner/commands`. Uma função Lambda (`main/lambda.ts`) com escrita na tabela `-write` e leitura do item `DIRECTORY` da `-read`.

```
src/
├── domain/        tasks.ts (criar), changes.ts (editar, excluir), marks.ts (marcar, desmarcar, pular, pegar), work.ts (unidade de trabalho), events.ts, versions.ts
├── application/   commands.ts: autoriza, lê o necessário, aplica a regra e grava
├── ports/         task-repository.ts: TaskRepository, MemberDirectory, Clock, IdGenerator
├── adapters/      inbound/http, outbound/dynamodb, outbound/memory (só local e testes), outbound/outbox
└── main/          container.ts (AWS), local.ts (memória), app.ts, lambda.ts, server.ts
```

- **Uma transação por command**: documentos, outbox (`EVENT#<ulid>`, TTL de 90 dias) e idempotência. Um conflito de versão refaz o command sobre o estado novo, até 3 tentativas. Assim, dois aparelhos que marcam a mesma tarefa contam uma vez só, e o segundo recebe `alreadyDone: true`.
- **"Hoje" vem do aparelho** (DEC-1244): o serviço aceita um `today` até um dia antes ou depois do dia em UTC. Fora disso, responde `invalid-today`.
- **Eventos** (`mfp.planner.<Evento>.v1`): sem título, descrição nem hora da tarefa.

| Código | Quando |
|---|---|
| `invalid-today`, `date-not-allowed` | Relógio do aparelho muito errado; dia fora do que a tarefa permite marcar |
| `task-not-found`, `version-conflict` | A tarefa foi excluída (404); mudou enquanto era editada (409) |
| `date-outside-cycle` | A nova data passa da vez anterior ou da próxima |
| `rotation-needs-following`, `one-member-only` | Troca de pessoas que não cabe em "só esta" |
| `too-many-exceptions` | Mais de 300 mudanças de uma vez só na mesma série |
| `occurrence-not-found` | A chave não é de nenhuma ocorrência (404) |
| `occurrence-skipped`, `occurrence-done`, `occurrence-handled`, `occurrence-closed` | O estado atual da ocorrência não permite a ação |
| `next-occurrence-started`, `next-occurrence-handled` | Já não dá para desfazer: a seguinte começou, ou já foi feita |
| `not-recurring`, `not-open` | Pular uma tarefa única; pegar uma tarefa que tem dono |
| `time-not-on-date`, `recurrence-without-dates` | Hora que não cai na data; repetição que termina antes do primeiro dia |
| `too-many-tasks` | A família já tem 500 tarefas ativas |
| `adult-required`, `dependent-own-tasks-only` | O dependente só marca as próprias e as livres (403) |

## Configuração

| Variável | Padrão | Uso |
|---|---|---|
| `SERVICE_ENV`, `STORE` | `local`, `memory` (local e teste) | Como no template |
| `TABLE_NAME` | — | Tabela `-write` (obrigatória com `dynamodb`) |
| `READ_TABLE_NAME` | `TABLE_NAME` com `-read` | Projeção da família |
| `SEED_SAMPLE_FAMILY` | `true` com `memory` | Só no `server.ts` local. A Lambda não conhece semente nem memória (ADR-0067) |

## Testes (`pnpm test`)

`rf-tar-*.test.ts` (um teste por cenário, `[RF-TAR-...] Cnn`; toda resposta aceita é conferida com o `x-result` do contrato), `dynamo-task-repository.test.ts` (os commands sobre uma tabela falsa), `lambda.test.ts` e `architecture.test.ts`.

## Exportação dos dados do titular

Reação `data-export` (`src/main/data-export-lambda.ts`): consome `EVT-UserDataExportRequested` e grava no bucket das exportações a parte deste serviço nos dados da pessoa (`RF-BKO-ACAO-007`, `DEC-1490`), com fila, retentativa e DLQ. Só lê as tabelas do serviço, e só existe em ambiente com backoffice.
