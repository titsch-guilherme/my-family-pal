---
id: VAL-RF-ALI-ALIMENTO-020
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
rf: RF-ALI-ALIMENTO-020
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-ALI-ALIMENTO-020 Usar um produto de marca do Open Food Facts

Requisito: [RF-ALI-ALIMENTO-020](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-020--usar-um-produto-de-marca-do-open-food-facts) · capacidade `catalogo-de-alimentos` · matriz: [RF-ALI-ALIMENTO-020](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-ALIMENTO-020` | `ec4c882b4c26ee21` | — |
| Cenário | `Fonte do produto no detalhe` | `f3ec0f08e496e48a` | — |
| Cenário | `A cópia da família mantém a fonte` | `25b81b1e17946595` | — |
| Cenário | `Alérgenos que a fonte não informa` | `159dc5ec05c78470` | — |
| Cenário | `Alimento genérico antes do produto de marca` | `2c0c4ba5d71e3fc1` | — |
| Cenário | `Mesmo código nas duas fontes` | `c21a826d415e156f` | — |
| Cenário | `Nome do produto em português` | `9ba1418ccc23d37f` | — |
| Cenário | `Produto com dados ruins fica fora` | `6881726b4a30b351` | — |
| RN | `RN-ALI-ALIMENTO-022` | `9a1fa3c24c4ededb` | — |
| Contrato | `codigo/contratos/nutrition/commands/AddFoodToFamilyCatalog.v1.json` | `c0a34c6246897d96` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetFood.v1.json` | `486cb941530372d7` | — |
| Contrato | `codigo/contratos/nutrition/queries/LookupFoodByBarcode.v1.json` | `986eab8274f2b607` | — |
| Contrato | `codigo/contratos/nutrition/queries/SearchFoods.v1.json` | `a656e74fefed95c9` | — |
| Tela | `alimentacao/AdicionarAlimento` | `abb8ffcd6f04b711` | — |
| Tela | `alimentacao/Alimentos` | `b02ff1dfa0b29eab` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | — |
| Componente | `Fab` | `721c3d9673ee8979` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MacroSplit` | `86205948271f3231` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | — |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-ALIMENTO-020` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Fonte do produto no detalhe | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E1 | passou |
| C01 Fonte do produto no detalhe | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E1 | passou |
| C01 Fonte do produto no detalhe | and, ios, web | — | N/A — a tela vem no próximo PR do web e nos do Android e do iPhone; o serviço entra primeiro (DEC-1711) | — | — | pendente |
| C02 A cópia da família mantém a fonte | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E1 | passou |
| C02 A cópia da família mantém a fonte | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E1 | passou |
| C02 A cópia da família mantém a fonte | and, ios, web | — | N/A — a tela vem no próximo PR do web e nos do Android e do iPhone; o serviço entra primeiro (DEC-1711) | — | — | pendente |
| C03 Alérgenos que a fonte não informa | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E1 | passou |
| C03 Alérgenos que a fonte não informa | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E1 | passou |
| C03 Alérgenos que a fonte não informa | and, ios, web | — | N/A — a tela vem no próximo PR do web e nos do Android e do iPhone; o serviço entra primeiro (DEC-1711) | — | — | pendente |
| C04 Alimento genérico antes do produto de marca | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E1 | passou |
| C05 Mesmo código nas duas fontes | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E1 | passou |
| C06 Nome do produto em português | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E1 | passou |
| C06 Nome do produto em português | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E1 | passou |
| C07 Produto com dados ruins fica fora | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `c068d0050` | Local (Vitest) | passou | PR da carga e do serviço; suítes inteiras do `servico-alimentacao`: 265 testes no command-side e 271 no query-side |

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
