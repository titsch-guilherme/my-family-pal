---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-SAUDE-QUERY-SIDE
status: proposto
deriva_de: [03-arquitetura/02-por-componente/servicos-cqrs, ADR-0006, ADR-0018, ADR-0019, ADR-0020, ADR-0033, ADR-0078]
afeta: [servicos-cqrs]
atualizado: 2026-12-20
---

# query-side (`@mfp/servico-saude-query`)

Lado de leitura: as 12 queries de `codigo/contratos/health/queries` (`query-api`, `main/lambda.ts`) e o projetor SQS (`projector`, `main/projector-lambda.ts`).

```
src/
├── domain/        catalogs.ts, model.ts, access.ts (mesma matriz do command-side), views.ts (valores derivados)
├── application/   queries.ts (autorizam e leem), read-your-writes.ts (espera da versão), projector.ts, page-token.ts
├── ports/         read-model.ts: ReadModelRepository, WriteModelSource, Clock
└── adapters/      inbound/http (uma rota por contrato; idioma por Accept-Language ou `locale`), inbound/sqs, outbound/dynamodb, outbound/memory
```

- **Projetor**: eventos `mfp.health.*` fazem reler, na `-write` (leitura consistente), os documentos tocados e copiá-los para a `-read` só se mais novos; exclusão deixa marca (`deleted`), para uma cópia atrasada não voltar. Eventos `mfp.family.*` mantêm `FAMILY#<id>/DIRECTORY` (tipo, papel, conta vinculada e estado de cada membro), usado pela autorização dos dois lados. O bloqueio pelo backoffice (`UserBlocked`, `FamilyBlocked` e os de desbloqueio) também fica ali: conta bloqueada recebe `403 account-blocked`.
- **Derivados na leitura** (`views.ts`): duração estimada (RN-SAU-TREINO-015), 1RM de Epley e volume (RN-SAU-EXERCICIO-006, RN-SAU-EXECUCAO-007), recordes a partir da segunda sessão (RN-SAU-EXERCICIO-007), andamento do objetivo (RN-SAU-OBJETIVO-004), próximo treino do plano (RN-SAU-TREINO-005, -010), sessão esquecida após 6 h.
- **Ler a própria escrita** (ADR-0078, DEC-900): antes de cada query, `read-your-writes.ts` confere `minVersion` (consultas de um item: exercício, treino, resumo da sessão, objetivo, perfil) e os pares de `versions` dos tipos que a query lê (`READ_SCOPES` em `queries.ts`, tirado de `HEALTH_READ_SCOPES` de `contratos/health/read-scopes.ts`, a mesma tabela pela qual o web manda), e responde `409 projection-behind` com `Retry-After: 1` enquanto a `-read` estiver atrás, também sem o documento. Antes da espera, quem não é da família recebe o `403`, para não saber por um `409` que um documento existe. A marca de exclusão conta como em dia. O teste `adr-0078-versoes` lê cada query por um modelo que anota os tipos lidos e falha se faltar algum em `READ_SCOPES`.
- **Saúde do Início** (`GetHomeHealthSummary`, `home.ts`): treino de hoje, treinos feitos, dias cumpridos (até 92 dias) e objetivo em destaque de cada membro que o adulto pode ver. Os dias contam pelo plano em vigor no fim de cada dia (o treino feito pelo plano que valia na hora também cumpre o dia), lido do `PLANLOG`, que o projetor copia antes do plano (DEC-318). Dependente com conta recebe `403 adult-required`.
- **Sessão em andamento** (`GetActiveWorkoutSession`): lida da `-write` (consistente), porque `LogWorkoutSet` não publica evento e a retomada precisa das séries já registradas.

| Variável | Padrão | Uso |
|---|---|---|
| `TABLE_NAME` | — | tabela `-read` |
| `WRITE_TABLE_NAME` | `TABLE_NAME` com `-write` | leitura do projetor e da sessão em andamento |
| `SEED_SAMPLE_FAMILY` | `true` com `memory` | só no `server.ts` local: família de exemplo (sem dados: no perfil memory nenhum evento chega a este processo). A Lambda não a lê (ADR-0067) |

Testes: `rf-sau-*.test.ts` (cenários de leitura), `rf-ini-painel.test.ts`, `adr-0078-versoes.test.ts`, `projector.test.ts`, `http.test.ts`, `architecture.test.ts`.

## Consultas do backoffice

`AdminGetMemberData` (RF-BKO-VISAO-004, contrato em `health/admin`) responde na API de gestão, com o login dos operadores e a função `admin-query` (`main/admin-lambda.ts`), que só lê a `-read`. O [`@mfp/admin-kit`](../../../../pacotes/admin-kit/README.md) confere sessão, papel e motivo e escreve a trilha.

A mesma função responde as consultas de treinos, plano, objetivos, progresso e avaliações de um membro (RF-BKO-API-009), só com a revelação ativa.

O dado sensível só abre depois de uma revelação (RF-BKO-VISAO-005): o projetor guarda uma cópia de `mfp.family.SensitiveDataRevealed` por membro e operador (`REVEAL#<memberId>#<operatorId>`), que expira com ela (TTL e conferência na leitura). Uma cópia atrasada nunca encurta a revelação aberta. Sem revelação, a consulta nem lê o dado e responde `hidden` (DEC-1410).
