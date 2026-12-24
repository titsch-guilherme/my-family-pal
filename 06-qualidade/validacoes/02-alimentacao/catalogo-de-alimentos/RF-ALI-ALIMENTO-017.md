---
id: VAL-RF-ALI-ALIMENTO-017
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario]
afeta: []
rf: RF-ALI-ALIMENTO-017
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-23
---

# Validação — RF-ALI-ALIMENTO-017 Gerar o catálogo inicial de alimentos (carga única)

Requisito: [RF-ALI-ALIMENTO-017](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-017--gerar-o-catálogo-inicial-de-alimentos-carga-única) · capacidade `catalogo-de-alimentos` · matriz: [RF-ALI-ALIMENTO-017](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-ALIMENTO-017` | `f670b51fabcd03e3` | — |
| Cenário | `Gerar o artefato` | `3ad9d70eac9a4f33` | — |
| Cenário | `Open Food Facts em partição separada` | `63e9a394f3392b03` | — |
| Cenário | `Carga no serviço` | `0cc04faa4ad29fb2` | — |
| Cenário | `Depois da carga inicial` | `3af8639ff97077ba` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-ALIMENTO-017` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Gerar o artefato | servico-alimentacao | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-017.test.ts` | Local (Vitest) | E1 | passou |
| C02 Open Food Facts em partição separada | servico-alimentacao | — | N/A — o Branded Foods com GTIN e o Open Food Facts entram no segundo PR da carga (artefato grande no S3, ADR-0074 item 2; `DEC-540`) | — | — | pendente |
| C03 Carga aplicada no deploy | servico-alimentacao | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-017.test.ts` | Local (Vitest) | E1 | passou |
| C03 Carga aplicada no deploy | servico-alimentacao | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-017.test.ts` | Local (Vitest) | E2 | passou |
| C04 Deploy com a mesma versão do artefato | servico-alimentacao | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-017.test.ts` | Local (Vitest) | E1 | passou |
| C05 Versão nova do artefato | servico-alimentacao | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-017.test.ts` | Local (Vitest) | E1 | passou |
| C06 Item corrigido no backoffice | servico-alimentacao | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-017.test.ts` | Local (Vitest) | E1 | passou |
| C01 Gerar o artefato | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-017.test.ts` | Local (Vitest) | E7 | passou |
| C03 Carga aplicada no deploy | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-017.test.ts` | Local (Vitest) | E7 | passou |
| C04 Deploy com a mesma versão do artefato | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-017.test.ts` | Local (Vitest) | E7 | passou |
| C05 Versão nova do artefato | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-017.test.ts` | Local (Vitest) | E7 | passou |
| C06 Item corrigido no backoffice | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-017.test.ts` | Local (Vitest) | E7 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-14 | `ba6782b0` | Local (Vitest) | passou | branch `claude/lote2-carga-alimentos` (PR da carga de alimentos, primeiro PR do lote 2) |
| E2 | 2026-12-15 | `9480a821` | Local (Vitest) | passou | PR 241: índice trocado por MiniSearch (ADR-0075); `query-side/tests/rf-ali-alimento-017.test.ts` e `busca-relevancia.test.ts`, 121 testes do query-side passaram |
| E3 | 2026-12-14 | `157f42c0` | dev | passou | Carga aplicada no deploy (C03): versão `2026-12-14.1`, 8.157 itens gravados, 0 conflitos, às 22:33 UTC; lido no registro `META#load` da tabela de escrita (FB-CAR-01) |
| E4 | 2026-12-15 | `135f4976` | prod | passou | Carga aplicada no deploy (C03): versão `2026-12-14.1`, 8.157 itens gravados, 0 conflitos, às 00:28 UTC; log da função de carga, [deploy-prod 49428211995](https://github.com/titsch-guilherme/my-family-pal/actions/runs/49428211995) |
| E5 | 2026-12-15 | `7264bfb2` | prod | passou | Deploy com a mesma versão (C04): `already-applied`, nada regravado, às 20:23 UTC; log da função de carga, [deploy-prod 49637119378](https://github.com/titsch-guilherme/my-family-pal/actions/runs/49637119378) |
| E6 | 2026-12-20 | `56c70ac6` | prod | passou | Deploy com a mesma versão do artefato (C04, CAR-01): versão `2026-12-14.1`, 8.157 itens no manifesto do commit; o passo de carga (`BaseCatalogLoadTrigger`) terminou sem erro às 19:46 UTC e a fumaça de prod passou em 5 de 5, [deploy-prod 50669112443](https://github.com/titsch-guilherme/my-family-pal/actions/runs/50669112443). Conferido em 2026-12-23 pelo log do deploy, só leitura; o relatório da função de carga (`already-applied`) não foi lido nesta execução |
| E7 | 2026-12-24 | `3de11e003` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#315; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |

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
| Carga no serviço (substituído por "Carga aplicada no deploy", ADR-0074) | 2026-12-14 | 02 r15 | — | nunca executado |
| Depois da carga inicial (substituído pelos cenários de versão nova e de correção do backoffice, ADR-0074) | 2026-12-14 | 02 r15 | — | nunca executado |

## 6. Desvios e observações

Nenhum.
