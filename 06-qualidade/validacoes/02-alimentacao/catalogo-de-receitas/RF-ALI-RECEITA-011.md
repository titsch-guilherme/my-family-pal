---
id: VAL-RF-ALI-RECEITA-011
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario]
afeta: [servico-alimentacao]
rf: RF-ALI-RECEITA-011
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-ALI-RECEITA-011 Gerar o catálogo base de receitas e aplicá-lo no deploy

Requisito: [RF-ALI-RECEITA-011](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario/README.md#rf-ali-receita-011--gerar-o-catálogo-base-de-receitas-e-aplicá-lo-no-deploy) · capacidade `catalogo-de-receitas` · matriz: [RF-ALI-RECEITA-011](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-RECEITA-011` | `b86e4d9156fbdec0` | E1 |
| Cenário | `Gerar o artefato` | `4e241722bac55d37` | E1 |
| Cenário | `Ingrediente sem par` | `d7379cfc10d60981` | E1 |
| Cenário | `Refeições pela planilha` | `c857a35c76ae3be1` | E1 |
| Cenário | `Carga aplicada no deploy` | `497fca18142a08bd` | E1 |
| Cenário | `Versão nova sem uma receita` | `0733a64db1f9b781` | E1 |
| RN | `RN-ALI-RECEITA-011` | `e891117b37373a08` | E1 |
| RN | `RN-ALI-RECEITA-013` | `daf04ec072c74ae2` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-RECEITA-011` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Gerar o artefato | ali | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-011.test.ts` | Local (Vitest) | E3 | passou |
| C02 Ingrediente sem par | ali | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-011.test.ts` | Local (Vitest) | E3 | passou |
| C03 Refeições pela planilha | ali | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-011.test.ts` | Local (Vitest) | E3 | passou |
| C04 Carga aplicada no deploy | ali | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-011.test.ts` | Local (Vitest) | E3 | passou |
| C04 Carga aplicada no deploy | ali | E2E (Playwright, leitura pelo web-app) | `codigo/e2e-web/journeys/02-alimentacao/17-receitas-do-app.spec.mjs` | dev | E5 | passou |
| C05 Versão nova sem uma receita | ali | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-011.test.ts` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `85e2b5691` | Local (Vitest) | passou | PR da branch `claude/project-thread-2eoqjc` (carga do catálogo base de receitas): `rf-ali-receita-011.test.ts` (9 testes) e as 225 do command-side; o C04 em dev é conferido depois do primeiro deploy |
| E2 | 2026-12-24 | `e7a3cb95c` | Local (Vitest) | passou | com a main do PR 315 e o artefato gerado de novo sobre a carga de alimentos 2026-12-24.3; as 243 do command-side e as 255 do query-side; o C04 em dev é conferido depois do primeiro deploy |
| E3 | 2026-12-24 | `cfce45adf` | Local (Vitest) | passou | com a main do PR 580; command-side e query-side do `servico-alimentacao`; o C04 em dev é conferido depois do primeiro deploy |
| E4 | 2026-12-25 | `9a7054ab6` | dev (deploy-dev 51693950504) | passou | C04: no primeiro deploy com o PR 613, a função da carga foi atualizada e o gatilho `BaseCatalogLoadTrigger` terminou em UPDATE_COMPLETE, sem erro; a leitura das receitas em dev entra na jornada do RF-ALI-RECEITA-010 |
| E5 | 2026-12-25 | `01963b600` | dev (Playwright, Chromium) | passou | C04: a jornada `17-receitas-do-app` lê as 36 receitas da carga em dev |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-24 | validação inicial | C01, C02, C03, C04, C05 | — | E1 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
