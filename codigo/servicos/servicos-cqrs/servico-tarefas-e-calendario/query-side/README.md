---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-TAREFAS-E-CALENDARIO-QUERY-SIDE
status: proposto
deriva_de: [03-arquitetura/02-por-componente/servicos-cqrs, 01-requisitos-funcionais/08-tarefas-e-calendario, ADR-0006, ADR-0018, ADR-0019, ADR-0020, ADR-0033, ADR-0078]
afeta: [servicos-cqrs]
atualizado: 2026-12-24
---

# query-side (`@mfp/servico-tarefas-e-calendario-query`)

Lado de leitura: `GetTaskBoard`, `GetTask`, `SearchTasks`, `ListTaskTemplates`, `GetStars`, `ListRewards`, `GetHabitProgress`, `ListCalendarEntries`, `GetEvent` e `SearchCalendar`, de `codigo/contratos/planner/queries` (`main/lambda.ts`), e o projetor SQS (`main/projector-lambda.ts`).

```
src/
├── application/   queries.ts, search.ts, stars.ts, habits.ts, calendar.ts, read-your-writes.ts (espera da versão), projector.ts
├── ports/         read-model.ts: ReadModelRepository, WriteModelSource, Clock
├── adapters/      inbound/http, inbound/sqs, outbound/dynamodb, outbound/memory (só local e testes)
└── main/          container.ts (AWS), local.ts (memória), app.ts, lambda.ts, projector-lambda.ts, server.ts
```

- **Quadro**: de 1 a 7 dias, até 12 meses para trás e para a frente. O dependente com conta recebe só o próprio grupo e as tarefas livres.
- **Busca**: no título e na descrição, sem acentos nem maiúsculas, só entre as tarefas que ainda valem. Cada uma aparece uma vez, com a próxima vez que ninguém fez.
- **Hábito**: o mês, a sequência e o recorde de uma rotina são calculados na leitura, com as marcas de 12 meses buscadas por chave. O histórico atravessa as edições "esta e as próximas" pelo campo `follows` da série.
- **Calendário**: até 42 dias por leitura. O evento com hora vem com um dia de folga nas duas pontas, porque o dia é o do aparelho. Com `includeChores`, entram as tarefas domésticas com data, cada uma no próprio dia; rotina nunca entra.
- **Busca no calendário**: 12 meses para trás e para a frente. O evento que se repete aparece uma vez, no próximo dia ou, se já acabou, no último.
- **Projetor**: um evento `mfp.planner.*` faz reler na `-write` a série e a marca, e copiá-las só se forem mais novas. Repetição e ordem trocada não mudam o resultado. Eventos `mfp.family.*` mantêm `FAMILY#<id>/DIRECTORY`, usado pela autorização dos dois lados. O bloqueio pelo backoffice (`UserBlocked`, `FamilyBlocked` e os de desbloqueio) também fica ali: conta bloqueada recebe `403 account-blocked`.
- **Ler a própria escrita** (ADR-0078): com `versions`, responde `409 projection-behind` e `Retry-After: 1` enquanto a `-read` estiver atrás. Quem não é da família recebe `403` antes disso.

| Variável | Padrão | Uso |
|---|---|---|
| `TABLE_NAME` | — | Tabela `-read` |
| `WRITE_TABLE_NAME` | `TABLE_NAME` com `-write` | Leitura do projetor |
| `SEED_SAMPLE_FAMILY` | `true` com `memory` | Só no `server.ts` local (ADR-0067) |

Testes: `rf-tar-*.test.ts` (cenários de leitura, com a resposta conferida pelo contrato), `projector.test.ts` e `architecture.test.ts`.
