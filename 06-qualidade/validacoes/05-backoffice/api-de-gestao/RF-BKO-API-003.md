---
id: VAL-RF-BKO-API-003
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, web-admin-app]
rf: RF-BKO-API-003
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-BKO-API-003 Gerir o cardápio de uma família pela API

Requisito: [RF-BKO-API-003](../../../../01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario/README.md#rf-bko-api-003--gerir-o-cardápio-de-uma-família-pela-api) · capacidade `api-de-gestao` · matriz: [RF-BKO-API-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-BKO-API-003` | `a82347a5d1bed5af` | E1 | — |
| Cenário | `Ler o cardápio` | `c04bc845f72f3a96` | E1 | — |
| Cenário | `Trocar uma refeição` | `94b5a2449f72fcb5` | E1 | — |
| Cenário | `Gerar de novo` | `6dcc1b31e4117289` | E1 | — |
| Cenário | `Regra do domínio recusa` | `2d15704a0e579a37` | E1 | — |
| RN | `RN-BKO-API-002` | `933161c47de7b3c4` | E1 | — |
| RN | `RN-BKO-API-003` | `190af76fb9438660` | E1 | — |
| RN | `RN-BKO-API-004` | `5ac71c2723639dca` | E1 | — |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminGenerateWeeklyMenu.v1.json` | `b9e947ba203ec863` | E7 | admin, id-fam, sau |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminGetWeeklyMenu.v1.json` | `ffeaad4d5bbaaacf` | E7 | admin, id-fam, sau |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminUpdateMenuMeal.v1.json` | `7504071f7bd36bb8` | E7 | admin, id-fam, sau |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-API-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ler o cardápio | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-api-003.test.ts` | Local (Vitest) | E7 | passou |
| C02 Trocar uma refeição | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-003.test.ts` | Local (Vitest) | E7 | passou |
| C02 Trocar uma refeição | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-003.test.ts` | Local (Vitest) | E7 | passou |
| C03 Gerar de novo | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-003.test.ts` | Local (Vitest) | E7 | passou |
| C04 Regra do domínio recusa | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-003.test.ts` | Local (Vitest) | E7 | passou |
| C04 Regra do domínio recusa | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-003.test.ts` | Local (Vitest) | E7 | passou |
| C01 Ler o cardápio | id-fam | N/A | N/A — o cardápio é do serviço de alimentação; a linha do tempo tem o RF-BKO-VISAO-006 | — | — | N/A |
| C02 Trocar uma refeição | id-fam | N/A | N/A — o cardápio é do serviço de alimentação; a linha do tempo tem o RF-BKO-VISAO-006 | — | — | N/A |
| C03 Gerar de novo | id-fam | N/A | N/A — o cardápio é do serviço de alimentação; a linha do tempo tem o RF-BKO-VISAO-006 | — | — | N/A |
| C04 Regra do domínio recusa | id-fam | N/A | N/A — o cardápio é do serviço de alimentação; a linha do tempo tem o RF-BKO-VISAO-006 | — | — | N/A |
| C01 Ler o cardápio | sau | N/A | N/A — o cardápio é do serviço de alimentação | — | — | N/A |
| C02 Trocar uma refeição | sau | N/A | N/A — o cardápio é do serviço de alimentação | — | — | N/A |
| C03 Gerar de novo | sau | N/A | N/A — o cardápio é do serviço de alimentação | — | — | N/A |
| C04 Regra do domínio recusa | sau | N/A | N/A — o cardápio é do serviço de alimentação | — | — | N/A |
| C01 Ler o cardápio | admin | N/A | N/A — o RF não tem tela (API e MCP) | — | — | N/A |
| C02 Trocar uma refeição | admin | N/A | N/A — o RF não tem tela (API e MCP) | — | — | N/A |
| C03 Gerar de novo | admin | N/A | N/A — o RF não tem tela (API e MCP) | — | — | N/A |
| C04 Regra do domínio recusa | admin | N/A | N/A — o RF não tem tela (API e MCP) | — | — | N/A |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `7a3dae5f8` | Local (Vitest) | passou | PR do cardápio na API de gestão; resultados em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-25 | `1870e6d8b` | Local (Vitest) | passou | PR da revalidação do cardápio: a geração aceita o idioma (DEC-1565, PR 610), com um teste novo do lado do operador; resultados em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E3 | 2026-12-25 | `f8e004866` | dev | passou | PR da revalidação do cardápio. Com operador e família de teste, apagados no fim: ler (igual ao app), trocar o jantar de um cardápio aprovado (continua aprovado, e a lista de compras muda), gerar de novo (rascunho) e receita de fora da família (422). O registro na trilha não foi conferido |
| E4 | 2026-12-25 | `9382f11b6` | dev | passou | PR da prova em dev da API de gestão. Com operador e família de teste, apagados no fim: as mesmas chamadas da E3, agora com o PR 611; repetir a troca responde que a receita fica como está |
| E5 | 2026-12-25 | `50390f1d3` | Local (Vitest) | passou | PR da prova em dev da API de gestão: contratos do cardápio mudados na main; command-side 399 e query-side 326; resultados em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E6 | 2026-12-25 | `3c58b105b` | Local (Vitest) | passou | PR da troca com o aviso de alimento não marcado para a refeição: um teste novo no C02; command-side 415 e query-side 334; resultados em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E7 | 2026-12-31 | `11d447f52` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#1125 |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-24 | validação inicial | C01, C02, C03, C04 | — | E1 |
| V2 | 2026-12-25 | Contrato `codigo/contratos/nutrition/admin/commands/AdminGenerateWeeklyMenu.v1.json` f3ef6a45→fd0f63d3 | C01, C02, C03, C04 | — | E2 |
| V3 | 2026-12-25 | Contrato `codigo/contratos/nutrition/admin/queries/AdminGetWeeklyMenu.v1.json` 604bb16f→655a1034; Contrato `codigo/contratos/nutrition/admin/commands/AdminUpdateMenuMeal.v1.json` ea794166→deaebdea | C01, C02, C03, C04 | — | E5 |
| V4 | 2026-12-31 | só ali: Contrato `codigo/contratos/nutrition/admin/commands/AdminGenerateWeeklyMenu.v1.json` fd0f63d3→b9e947ba; Contrato `codigo/contratos/nutrition/admin/queries/AdminGetWeeklyMenu.v1.json` 655a1034→ffeaad4d; Contrato `codigo/contratos/nutrition/admin/commands/AdminUpdateMenuMeal.v1.json` deaebdea→7504071f | C01, C02, C03, C04 | — | E7 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

O serviço prova o evento `WeeklyMenuUpdated` com o ator da equipe; a frase "Cardápio alterado pela Equipe My Family Pal" é escrita pela linha do tempo (RF-BKO-VISAO-006). A cobertura das metas aparece ao operador por decisão do responsável (DEC-1502). Provado em dev (E3), numa versão anterior ao PR 611: repetir a mesma troca ainda dizia que as porções mudavam, o que bate com o defeito da ordem das chaves no DynamoDB, corrigido com o `sameValue` no 611. A E4 repetiu a chamada com o conserto no ar.
