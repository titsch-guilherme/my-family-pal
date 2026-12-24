---
id: VAL-RF-BKO-API-002
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude]
rf: RF-BKO-API-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-API-002 Consultar usuários, famílias e dados dos membros pela API

Requisito: [RF-BKO-API-002](../../../../01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario/README.md#rf-bko-api-002--consultar-usuários-famílias-e-dados-dos-membros-pela-api) · capacidade `api-de-gestao` · matriz: [RF-BKO-API-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-API-002` | `3575453ca74a9020` | — |
| Cenário | `Ficha da família` | `81e1679356a381dc` | — |
| Cenário | `Motivo obrigatório` | `854384ac4c1871bc` | — |
| Cenário | `Dado sensível escondido` | `b60067eb00efc85e` | — |
| Cenário | `Revelado` | `08437572d6bfce5c` | — |
| RN | `RN-BKO-API-002` | `933161c47de7b3c4` | — |
| Contrato | `codigo/contratos/family/admin/queries/AdminGetFamily.v1.json` | `ff9af9b99ce8adbe` | — |
| Contrato | `codigo/contratos/health/admin/queries/AdminGetMemberData.v1.json` | `dbfbbd88f5ab1e26` | — |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminGetMemberData.v1.json` | `169321dfc90a749b` | — |
| Contrato | `codigo/contratos/family/admin/queries/AdminGetUser.v1.json` | `a5cd850342220e5f` | — |
| Contrato | `codigo/contratos/family/admin/queries/AdminSearchAccounts.v1.json` | `97160decc8285c16` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-API-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ficha da família | id-fam, ali, sau |  |  |  |  |  |
| C02 Motivo obrigatório | id-fam, ali, sau |  |  |  |  |  |
| C03 Dado sensível escondido | id-fam, ali, sau |  |  |  |  |  |
| C04 Revelado | id-fam, ali, sau |  |  |  |  |  |
| C01 Ficha da família | id-fam | mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-api-002.test.ts` | Local (Vitest) | E1 | passou |
| C02 Motivo obrigatório | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-api-002.test.ts` | Local (Vitest) | E1 | passou |
| C02 Motivo obrigatório | id-fam | mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-api-002.test.ts` | Local (Vitest) | E1 | passou |
| C03 Dado sensível escondido | id-fam | N/A | N/A — a identidade não guarda dado sensível de saúde; a meta é da alimentação (`ali`) | — | — | N/A |
| C04 Revelado | id-fam | N/A | N/A — idem C03 | — | — | N/A |
| C01 Ficha da família | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E2 | passou |
| C01 Ficha da família | sau | mockado | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E2 | passou |
| C02 Motivo obrigatório | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E2 | passou |
| C02 Motivo obrigatório | sau | mockado | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E2 | passou |
| C03 Dado sensível escondido | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-visao-005.test.ts` | Local (Vitest) | E2 | passou |
| C03 Dado sensível escondido | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E2 | passou |
| C03 Dado sensível escondido | sau | N/A | N/A — a meta é da alimentação (`ali`); a saúde é o RF-BKO-VISAO-004 | — | — | N/A |
| C04 Revelado | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E2 | passou |
| C04 Revelado | sau | N/A | N/A — a meta é da alimentação (`ali`); a saúde é o RF-BKO-VISAO-004 | — | — | N/A |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `a7d74a89d` | Local (Vitest) | passou | PR do serviço da busca e das fichas; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-24 | `54147aae4` | Local (Vitest) | passou | PR do serviço do revelar e dos dados do membro; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
