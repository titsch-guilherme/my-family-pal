---
id: VAL-RF-BKO-API-004
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, web-admin-app]
rf: RF-BKO-API-004
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-API-004 Gerir as receitas de uma família pela API

Requisito: [RF-BKO-API-004](../../../../01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario/README.md#rf-bko-api-004--gerir-as-receitas-de-uma-família-pela-api) · capacidade `api-de-gestao` · matriz: [RF-BKO-API-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-API-004` | `f2e4e493989974ae` | E1 |
| Cenário | `Corrigir ingrediente` | `b56a1f4f306eb2ad` | E1 |
| Cenário | `Criar receita em nome da equipe` | `dc21d5ffec908775` | E1 |
| Cenário | `Excluir` | `0c8b5cd5be69b8f2` | E1 |
| RN | `RN-BKO-API-002` | `933161c47de7b3c4` | E1 |
| RN | `RN-BKO-API-003` | `190af76fb9438660` | E1 |
| RN | `RN-BKO-API-004` | `5ac71c2723639dca` | E1 |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminCreateRecipe.v1.json` | `7c2ed6f0ccc13d8e` | E4 |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminDeleteRecipe.v1.json` | `4c261bf1ba785438` | E1 |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminGetRecipe.v1.json` | `11da8e300c33c822` | E4 |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminSearchRecipes.v1.json` | `183cb8e9f3285797` | E1 |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminUpdateRecipe.v1.json` | `7ae7c4c6c38a69af` | E4 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-API-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Corrigir ingrediente | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-004.test.ts` | Local (Vitest) | E1 | passou |
| C02 Criar receita em nome da equipe | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-004.test.ts` | Local (Vitest) | E1 | passou |
| C02 Criar receita em nome da equipe | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-api-004.test.ts` | Local (Vitest) | E1 | passou |
| C03 Excluir | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-004.test.ts` | Local (Vitest) | E1 | passou |
| C03 Excluir | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-004.test.ts` | Local (Vitest) | E1 | passou |
| C01 Corrigir ingrediente | id-fam | N/A | N/A — a receita é do serviço de alimentação | — | — | N/A |
| C02 Criar receita em nome da equipe | id-fam | N/A | N/A — a receita é do serviço de alimentação | — | — | N/A |
| C03 Excluir | id-fam | N/A | N/A — a receita é do serviço de alimentação | — | — | N/A |
| C01 Corrigir ingrediente | sau | N/A | N/A — a receita é do serviço de alimentação | — | — | N/A |
| C02 Criar receita em nome da equipe | sau | N/A | N/A — a receita é do serviço de alimentação | — | — | N/A |
| C03 Excluir | sau | N/A | N/A — a receita é do serviço de alimentação | — | — | N/A |
| C01 Corrigir ingrediente | admin | N/A | N/A — o RF não tem tela (API e MCP) | — | — | N/A |
| C02 Criar receita em nome da equipe | admin | N/A | N/A — o RF não tem tela (API e MCP) | — | — | N/A |
| C03 Excluir | admin | N/A | N/A — o RF não tem tela (API e MCP) | — | — | N/A |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `bfcb2da91` | Local (Vitest) | passou | PR das receitas na API de gestão; resultados em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-24 | `edac3e745` | Local (Vitest) | passou | PR dos alimentos, das metas e das restrições na API de gestão. Idioma dos ingredientes nos comandos de receita (`locale`, PR 508), com teste novo no C01; resultados em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E3 | 2026-12-24 | `a7b552f07` | dev | passou | PR de treinos e objetivos na API de gestão. As cinco operações chamadas no painel de dev por um operador de teste (`support`, primeiro acesso com passkey), sobre uma família de teste: criar, corrigir, ler, buscar e excluir, o app lendo o mesmo registro, 400 sem motivo e com o motivo na URL, 409 com a confirmação errada ou já usada, e a mesma resposta ao repetir a chave. As contas foram apagadas no fim. Não conferido: o registro na trilha |
| E4 | 2026-12-24 | `29f2def97` | Local (Vitest) | passou | PR de treinos e objetivos na API de gestão. Ingrediente flexível nos contratos de receita (PR 614): criar, corrigir e ler passam pelo mesmo caso de uso; resultados em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-24 | validação inicial | C01, C02, C03 | — | E1 |
| V2 | 2026-12-24 | Contrato `codigo/contratos/nutrition/admin/commands/AdminCreateRecipe.v1.json` 6295844e→eb4c5210; Contrato `codigo/contratos/nutrition/admin/commands/AdminUpdateRecipe.v1.json` accc12c0→7c60c88b | C01, C02, C03 | — | E2 |
| V3 | 2026-12-24 | Contrato `codigo/contratos/nutrition/admin/commands/AdminCreateRecipe.v1.json` eb4c5210→7c2ed6f0; Contrato `codigo/contratos/nutrition/admin/queries/AdminGetRecipe.v1.json` 0f10a52f→11da8e30; Contrato `codigo/contratos/nutrition/admin/commands/AdminUpdateRecipe.v1.json` 7c60c88b→7ae7c4c6 | C01, C02, C03 | — | E4 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

O C01 compara a receita corrigida pelo espelho com outra igual, corrigida pelo app. "Cardápios já gerados não mudam" é provado por nenhum outro registro da família ser gravado. Falta provar em dev, com o login de operador de teste, a chamada pela API de gestão com o DynamoDB real.
