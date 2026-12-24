---
id: VAL-RF-ALI-COMPRAS-002
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario]
afeta: []
rf: RF-ALI-COMPRAS-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-ALI-COMPRAS-002 Receber na lista os ingredientes do cardápio aprovado

Requisito: [RF-ALI-COMPRAS-002](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario/README.md#rf-ali-compras-002--receber-na-lista-os-ingredientes-do-cardápio-aprovado) · capacidade `lista-de-compras` · matriz: [RF-ALI-COMPRAS-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-COMPRAS-002` | `cbf719a50987af13` | — |
| Cenário | `Aprovar o cardápio preenche a lista` | `2c773ba1f2f2139d` | — |
| Cenário | `Rascunho não mexe na lista` | `6c3cb85e0847f74f` | — |
| Cenário | `O mesmo alimento em duas receitas` | `5335286ae7897f5f` | — |
| Cenário | `Aprovar no meio da semana` | `ac79a8f51e27151a` | — |
| Cenário | `Ingrediente flexível ajustado` | `2253919a6ad33536` | — |
| Cenário | `Unidade configurada no app` | `cb97859f9d23405e` | — |
| RN | `RN-ALI-COMPRAS-002` | `a6960a7de0e4ac08` | — |
| RN | `RN-ALI-COMPRAS-003` | `af042c941d552439` | — |
| RN | `RN-ALI-COMPRAS-004` | `c06aa2b396c0fac1` | — |
| RN | `RN-ALI-COMPRAS-005` | `d25ede89926fad18` | — |
| RN | `RN-ALI-COMPRAS-006` | `656b26995f3adb53` | — |
| Contrato | `codigo/contratos/nutrition/commands/ApproveWeeklyMenu.v1.json` | `5dd29ca38f080cbc` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetShoppingList.v1.json` | `319a093f23fa5c47` | — |
| Contrato | `codigo/contratos/nutrition/commands/PrepareShoppingList.v1.json` | `736ee1280774420a` | — |
| Contrato | `codigo/contratos/nutrition/events/WeeklyMenuApproved.v1.json` | `7d87be2ae0a1240e` | — |
| Tela | `alimentacao/Cardapio` | `0b7b890f0188861a` | — |
| Tela | `alimentacao/ListaDeCompras` | `4c24bbb93344952c` | — |
| Componente | `Accordion` | `ceea928c8d42482f` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `BannerStack` | `9d22d682b2284825` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MealCard` | `9641d3c1801d0c47` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `SetupGuide` | `90d8ae17502a4a3c` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Skeleton` | `8c231d77db883013` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-COMPRAS-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Aprovar o cardápio preenche a lista |  |  |  |  |  |  |
| C02 Rascunho não mexe na lista |  |  |  |  |  |  |
| C03 O mesmo alimento em duas receitas |  |  |  |  |  |  |
| C04 Aprovar no meio da semana |  |  |  |  |  |  |
| C05 Ingrediente flexível ajustado |  |  |  |  |  |  |
| C06 Unidade configurada no app |  |  |  |  |  |  |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|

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
