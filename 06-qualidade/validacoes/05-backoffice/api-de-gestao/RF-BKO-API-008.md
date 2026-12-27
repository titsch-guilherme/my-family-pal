---
id: VAL-RF-BKO-API-008
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, web-admin-app]
rf: RF-BKO-API-008
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-BKO-API-008 Erros, limites e repetição segura

Requisito: [RF-BKO-API-008](../../../../01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario/README.md#rf-bko-api-008--erros-limites-e-repetição-segura) · capacidade `api-de-gestao` · matriz: [RF-BKO-API-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-API-008` | `3fa9e3e4b1ef0015` | E1 |
| Cenário | `Repetição com a mesma chave` | `bd8dc68631355eb8` | E1 |
| Cenário | `Limite de chamadas` | `c7855eb87684f191` | E1 |
| Cenário | `Formato de erro` | `83467f2c2d2c9422` | E1 |
| RN | `RN-BKO-API-006` | `3ebbea1cda043595` | E1 |
| Contrato | `codigo/contratos/family/admin/commands/AdminBlockUser.v1.json` | `38f7f1ff500aaa9f` | E1 |
| Contrato | `codigo/contratos/family/admin/queries/AdminGetFamily.v1.json` | `ff9af9b99ce8adbe` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-API-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Repetição com a mesma chave | id-fam | mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-api-008.test.ts` | Local (Vitest) | E2 | passou |
| C01 Repetição com a mesma chave | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-008.test.ts` | Local (Vitest) | E2 | passou |
| C01 Repetição com a mesma chave | sau | mockado | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-bko-api-008.test.ts` | Local (Vitest) | E2 | passou |
| C02 Limite de chamadas | id-fam | mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-api-008.test.ts` | Local (Vitest) | E2 | passou |
| C02 Limite de chamadas | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-008.test.ts` | Local (Vitest) | E2 | passou |
| C02 Limite de chamadas | sau | mockado | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-bko-api-008.test.ts` | Local (Vitest) | E2 | passou |
| C03 Formato de erro | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-api-008.test.ts` | Local (Vitest) | E2 | passou |
| C03 Formato de erro | id-fam | mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-api-008.test.ts` | Local (Vitest) | E2 | passou |
| C03 Formato de erro | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-008.test.ts` | Local (Vitest) | E2 | passou |
| C03 Formato de erro | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-008.test.ts` | Local (Vitest) | E2 | passou |
| C03 Formato de erro | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-bko-api-008.test.ts` | Local (Vitest) | E2 | passou |
| C03 Formato de erro | sau | mockado | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-bko-api-008.test.ts` | Local (Vitest) | E2 | passou |
| C01 Repetição com a mesma chave | admin | N/A | N/A — o RF não tem tela (API e MCP) | — | — | N/A |
| C02 Limite de chamadas | admin | N/A | N/A — o RF não tem tela (API e MCP) | — | — | N/A |
| C03 Formato de erro | admin | N/A | N/A — o RF não tem tela (API e MCP) | — | — | N/A |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-25 | `c65a6b6c1` | Local (Vitest) | passou | PR do limite de chamadas da API de gestão; resultados em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-25 | `50390f1d3` | Local (Vitest) | passou | PR da prova em dev da API de gestão: o limite passa a valer também para o operador com a sessão vencida; `admin-kit` 43, identidade 230 e 152, alimentação 399 e 326, saúde 299 e 173; resultados em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E3 | 2026-12-25 | `9382f11b6` | dev | passou | PR da prova em dev da API de gestão. Com operador e família de teste, apagados no fim: três rodadas de 60 chamadas ao mesmo tempo, divididas entre identidade, alimentação e saúde. Nas duas que couberam em um segundo passaram exatamente 20, somando os serviços; o resto deu 429. A repetição da chave foi provada com as receitas (RF-BKO-API-004, E3) |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-25 | validação inicial | C01, C02, C03 | — | E1 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

O limite e a contagem são do `@mfp/admin-kit` (`tests/limits.test.ts`), que também prova o limite do dia. A contagem fica na tabela de controle, comum aos serviços; a trilha guarda só a primeira recusa de cada segundo ou dia (DEC-1506). Provado em dev (E3).
