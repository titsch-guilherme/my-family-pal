---
id: VAL-RF-BKO-API-009
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, web-admin-app]
rf: RF-BKO-API-009
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-BKO-API-009 Gerir treinos e objetivos de um membro pela API

Requisito: [RF-BKO-API-009](../../../../01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario/README.md#rf-bko-api-009--gerir-treinos-e-objetivos-de-um-membro-pela-api) · capacidade `api-de-gestao` · matriz: [RF-BKO-API-009](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-API-009` | `3b414de473d6a86f` | E1 |
| Cenário | `Corrigir um treino do plano` | `f0c7ad20b3eca658` | E1 |
| Cenário | `Sem revelação` | `c5c8d644402ce2ef` | E1 |
| Cenário | `Histórico de treinos não é editável` | `d6c00c56826bb1be` | E1 |
| RN | `RN-BKO-API-002` | `933161c47de7b3c4` | E1 |
| RN | `RN-BKO-API-003` | `190af76fb9438660` | E1 |
| RN | `RN-BKO-API-004` | `5ac71c2723639dca` | E1 |
| Contrato | `codigo/contratos/health/admin/commands/AdminCreateGoal.v1.json` | `8c258a9e52d82645` | E1 |
| Contrato | `codigo/contratos/health/admin/commands/AdminCreateWorkout.v1.json` | `764049b2f0267eaa` | E2 |
| Contrato | `codigo/contratos/health/admin/commands/AdminDeleteGoal.v1.json` | `19ebb0033b3908b4` | E1 |
| Contrato | `codigo/contratos/health/admin/commands/AdminDeleteWorkout.v1.json` | `2f0ab8135ebd40ff` | E1 |
| Contrato | `codigo/contratos/health/admin/queries/AdminGetGoal.v1.json` | `436f196c9b57c07c` | E1 |
| Contrato | `codigo/contratos/health/admin/queries/AdminGetProgressHistory.v1.json` | `09005a99ea10667e` | E1 |
| Contrato | `codigo/contratos/health/admin/queries/AdminGetWorkout.v1.json` | `d0b56bdcdb8e8d79` | E2 |
| Contrato | `codigo/contratos/health/admin/queries/AdminGetWorkoutPlan.v1.json` | `aaede4bb58edf37d` | E1 |
| Contrato | `codigo/contratos/health/admin/queries/AdminListBodyAssessments.v1.json` | `2b8af2e90ff5230c` | E1 |
| Contrato | `codigo/contratos/health/admin/queries/AdminListGoals.v1.json` | `f46fffdcb768b7d4` | E1 |
| Contrato | `codigo/contratos/health/admin/queries/AdminListWorkouts.v1.json` | `da03b859323de702` | E1 |
| Contrato | `codigo/contratos/health/admin/commands/AdminSetWorkoutPlan.v1.json` | `67e67377888a6ee4` | E1 |
| Contrato | `codigo/contratos/health/admin/commands/AdminUpdateGoal.v1.json` | `ccf54778c39d4cfa` | E1 |
| Contrato | `codigo/contratos/health/admin/commands/AdminUpdateWorkout.v1.json` | `bd3c544c1f71bc7f` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-API-009` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Corrigir um treino do plano | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-bko-api-009.test.ts` | Local (Vitest) | E2 | passou |
| C01 Corrigir um treino do plano | sau | mockado | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-bko-api-009.test.ts` | Local (Vitest) | E2 | passou |
| C02 Sem revelação | sau | mockado | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-bko-api-009.test.ts` | Local (Vitest) | E2 | passou |
| C03 Histórico de treinos não é editável | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-bko-api-009.test.ts` | Local (Vitest) | E2 | passou |
| C03 Histórico de treinos não é editável | sau | mockado | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-bko-api-009.test.ts` | Local (Vitest) | E2 | passou |
| C01 Corrigir um treino do plano | id-fam | N/A | N/A — treinos e objetivos são do serviço de saúde; revelar é do RF-BKO-VISAO-005 | — | — | N/A |
| C02 Sem revelação | id-fam | N/A | N/A — treinos e objetivos são do serviço de saúde; revelar é do RF-BKO-VISAO-005 | — | — | N/A |
| C03 Histórico de treinos não é editável | id-fam | N/A | N/A — treinos e objetivos são do serviço de saúde; revelar é do RF-BKO-VISAO-005 | — | — | N/A |
| C01 Corrigir um treino do plano | ali | N/A | N/A — treinos e objetivos são do serviço de saúde | — | — | N/A |
| C02 Sem revelação | ali | N/A | N/A — treinos e objetivos são do serviço de saúde | — | — | N/A |
| C03 Histórico de treinos não é editável | ali | N/A | N/A — treinos e objetivos são do serviço de saúde | — | — | N/A |
| C01 Corrigir um treino do plano | admin | N/A | N/A — o RF não tem tela (API e MCP) | — | — | N/A |
| C02 Sem revelação | admin | N/A | N/A — o RF não tem tela (API e MCP) | — | — | N/A |
| C03 Histórico de treinos não é editável | admin | N/A | N/A — o RF não tem tela (API e MCP) | — | — | N/A |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `35f8d9854` | Local (Vitest) | passou | PR dos treinos e dos objetivos na API de gestão; resultados em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-25 | `50390f1d3` | Local (Vitest) | passou | PR da prova em dev da API de gestão: contratos de treino mudados na main; command-side 299 e query-side 173; resultados em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E3 | 2026-12-25 | `9382f11b6` | dev | passou | PR da prova em dev da API de gestão. Com operador e família de teste, apagados no fim: as sete alterações (criar, corrigir e excluir treino; plano; criar, corrigir e excluir objetivo) e cinco consultas. Sem revelação, 403 e `hidden`; revelando, igual ao app. Revelação vencida (outra família de teste, 03:28 UTC, com o serviço de saúde já no `786723d93`): a prévia da correção de um objetivo feita antes do fim não vale depois dele, uma prévia nova também não (403), e a lista de objetivos volta a esconder. Na trilha, a criação do objetivo aparece com o motivo e sem nenhum valor; as outras alterações não foram conferidas nela |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-24 | validação inicial | C01, C02, C03 | — | E1 |
| V2 | 2026-12-25 | Contrato `codigo/contratos/health/admin/commands/AdminCreateWorkout.v1.json` 7bc8d92b→764049b2; Contrato `codigo/contratos/health/admin/queries/AdminGetWorkout.v1.json` 854f6a79→d0b56bdc; Contrato `codigo/contratos/health/admin/commands/AdminUpdateWorkout.v1.json` cf7e063a→bd3c544c | C01, C02, C03 | — | E2 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Os commands sem revelação ativa respondem 403 `sensitive_not_revealed` nas duas etapas, e as consultas respondem só `hidden`, sem ler nada. A prévia e a trilha dizem que campos mudam, nunca os valores (DEC-1505). Nenhuma operação de gestão escreve em sessões. Provado em dev (E3).
