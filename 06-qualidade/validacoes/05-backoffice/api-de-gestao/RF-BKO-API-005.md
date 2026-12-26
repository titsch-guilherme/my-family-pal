---
id: VAL-RF-BKO-API-005
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, web-admin-app]
rf: RF-BKO-API-005
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-BKO-API-005 Gerir alimentos, metas e restrições pela API

Requisito: [RF-BKO-API-005](../../../../01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario/README.md#rf-bko-api-005--gerir-alimentos-metas-e-restrições-pela-api) · capacidade `api-de-gestao` · matriz: [RF-BKO-API-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-API-005` | `bad2e54172d89686` | E1 |
| Cenário | `Corrigir um alimento da família` | `54694efa4010b233` | E1 |
| Cenário | `Meta de macros pede revelação` | `5d8e845edefdd0ca` | E1 |
| Cenário | `Dependente` | `fd7e3f1d79eeb37d` | E1 |
| RN | `RN-BKO-API-002` | `933161c47de7b3c4` | E1 |
| RN | `RN-BKO-API-003` | `190af76fb9438660` | E1 |
| RN | `RN-BKO-API-004` | `5ac71c2723639dca` | E1 |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminCreateFood.v1.json` | `798fe99be3818f2c` | E1 |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminDeleteFood.v1.json` | `4c55d520b39b0120` | E1 |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminGetDietaryRestrictions.v1.json` | `ff3ecfa9a0ca1381` | E1 |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminGetFood.v1.json` | `a0126bc59c967a0c` | E4 |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminGetFoodDiary.v1.json` | `f41dde77619c2537` | E1 |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminGetMemberMacroTargets.v1.json` | `567584dfef7b45e1` | E5 |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminSearchFoods.v1.json` | `52a79e005b79abfe` | E2 |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminSetDietaryRestrictions.v1.json` | `e166e8a77eeb2778` | E1 |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminSetMemberMacroTargets.v1.json` | `f1aa2b6f70248a72` | E1 |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminUpdateFood.v1.json` | `0368859c0c50aa0c` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-API-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Corrigir um alimento da família | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-005.test.ts` | Local (Vitest) | E5 | passou |
| C01 Corrigir um alimento da família | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-005.test.ts` | Local (Vitest) | E5 | passou |
| C02 Meta de macros pede revelação | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-005-member.test.ts` | Local (Vitest) | E5 | passou |
| C03 Dependente | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-005-member.test.ts` | Local (Vitest) | E5 | passou |
| C01 Corrigir um alimento da família | id-fam | N/A | N/A — alimentos, metas e restrições são do serviço de alimentação; revelar é do RF-BKO-VISAO-005 | — | — | N/A |
| C02 Meta de macros pede revelação | id-fam | N/A | N/A — alimentos, metas e restrições são do serviço de alimentação; revelar é do RF-BKO-VISAO-005 | — | — | N/A |
| C03 Dependente | id-fam | N/A | N/A — alimentos, metas e restrições são do serviço de alimentação; revelar é do RF-BKO-VISAO-005 | — | — | N/A |
| C01 Corrigir um alimento da família | sau | N/A | N/A — alimentos, metas e restrições são do serviço de alimentação | — | — | N/A |
| C02 Meta de macros pede revelação | sau | N/A | N/A — alimentos, metas e restrições são do serviço de alimentação | — | — | N/A |
| C03 Dependente | sau | N/A | N/A — alimentos, metas e restrições são do serviço de alimentação | — | — | N/A |
| C01 Corrigir um alimento da família | admin | N/A | N/A — o RF não tem tela (API e MCP) | — | — | N/A |
| C02 Meta de macros pede revelação | admin | N/A | N/A — o RF não tem tela (API e MCP) | — | — | N/A |
| C03 Dependente | admin | N/A | N/A — o RF não tem tela (API e MCP) | — | — | N/A |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `d4ffe4c1d` | Local (Vitest) | passou | PR dos alimentos, das metas e das restrições na API de gestão; resultados em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-24 | `ab5e26e27` | Local (Vitest) | passou | PR dos alimentos, das metas e das restrições na API de gestão. Contratos de busca e detalhe de alimento mudados na main, sem mudança no código destas operações; resultados em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E3 | 2026-12-24 | `bacc6077f` | Local (Vitest) | passou | PR #611, na revisão, depois de trazer a main com o alimento composto (PR 580): command-side 276 e query-side 283 passaram |
| E4 | 2026-12-24 | `79142362f` | Local (Vitest) | passou | PR #636, da carga dos produtos de marca: `dataSource` no detalhe do alimento; command-side 297 e query-side 300 passaram |
| E5 | 2026-12-25 | `50390f1d3` | Local (Vitest) | passou | PR da prova em dev da API de gestão: contrato das metas mudado na main; command-side 399 e query-side 326; resultados em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E6 | 2026-12-25 | `9382f11b6` | dev | passou | PR da prova em dev da API de gestão. Com operador e família de teste, apagados no fim: buscar, criar, corrigir, ler e excluir um alimento; metas, restrições e diário escondidos sem revelação (as alterações dão 403), iguais ao app depois de revelar, e a alteração das metas aparece no histórico com o autor "Equipe My Family Pal". Revelação vencida (outra família de teste, 03:28 UTC): a prévia das restrições feita antes do fim não vale depois dele, uma prévia nova também não (403), e a consulta das restrições volta a esconder. Na trilha, a alteração de metas e a de restrições dizem só os campos que mudaram, a recusa sem revelação aparece, e a prévia não deixa registro |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-24 | validação inicial | C01, C02, C03 | — | E1 |
| V2 | 2026-12-24 | Contrato `codigo/contratos/nutrition/admin/queries/AdminGetFood.v1.json` 97a43ddf→4d43d6a3; Contrato `codigo/contratos/nutrition/admin/queries/AdminSearchFoods.v1.json` abba1c3e→52a79e00 | C01, C02, C03 | — | E2 |
| V3 | 2026-12-24 | Contrato `codigo/contratos/nutrition/admin/queries/AdminGetFood.v1.json` 4d43d6a3→447b4e61 | C01, C02, C03 | — | E3 |
| V4 | 2026-12-24 | Contrato `codigo/contratos/nutrition/admin/queries/AdminGetFood.v1.json` 447b4e61→a0126bc5 | C01, C02, C03 | — | E4 |
| V5 | 2026-12-25 | Contrato `codigo/contratos/nutrition/admin/queries/AdminGetMemberMacroTargets.v1.json` fcb083f1→567584df | C01, C02, C03 | — | E5 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

As consultas (alimentos, metas, restrições e diário) têm testes em `query-side/tests/rf-bko-api-005.test.ts` e `rf-bko-api-005-member.test.ts`: sem revelação ativa a resposta é só `hidden`, e nada é lido. A prévia e a trilha dizem que campos de saúde mudam, nunca os valores (DEC-1504). O diário é só leitura (RN-BKO-API-004). Provado em dev (E6).
