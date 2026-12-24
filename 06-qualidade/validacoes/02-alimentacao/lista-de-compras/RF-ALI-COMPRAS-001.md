---
id: VAL-RF-ALI-COMPRAS-001
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario]
afeta: []
rf: RF-ALI-COMPRAS-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-ALI-COMPRAS-001 Ver a lista de compras da família

Requisito: [RF-ALI-COMPRAS-001](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario/README.md#rf-ali-compras-001--ver-a-lista-de-compras-da-família) · capacidade `lista-de-compras` · matriz: [RF-ALI-COMPRAS-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-COMPRAS-001` | `99e114fc82da8eb8` | — |
| Cenário | `Abrir a lista pelo Cardápio` | `9573dfa253a0c852` | — |
| Cenário | `A mesma lista para todos` | `4cdd345208c5ff53` | — |
| Cenário | `Lista vazia` | `f0348ee174ddb9ef` | — |
| Cenário | `Dependente com conta usa a lista` | `ec8a67465ebf2570` | — |
| Cenário | `Sem conexão` | `ade1f9f124011193` | — |
| Cenário | `Quem não é da família` | `f1743b6fdaaaadb5` | — |
| RN | `RN-ALI-COMPRAS-001` | `6fdbdf6d9697391e` | — |
| RN | `RN-ALI-COMPRAS-014` | `b8f61a504fa7d917` | — |
| RN | `RN-ALI-COMPRAS-015` | `a7f91a7ab6944cc6` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetShoppingList.v1.json` | `319a093f23fa5c47` | — |
| Contrato | `codigo/contratos/nutrition/commands/PrepareShoppingList.v1.json` | `736ee1280774420a` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-COMPRAS-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Abrir a lista pelo Cardápio |  |  |  |  |  |  |
| C02 A mesma lista para todos |  |  |  |  |  |  |
| C03 Lista vazia |  |  |  |  |  |  |
| C04 Dependente com conta usa a lista |  |  |  |  |  |  |
| C05 Sem conexão |  |  |  |  |  |  |
| C06 Quem não é da família |  |  |  |  |  |  |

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
