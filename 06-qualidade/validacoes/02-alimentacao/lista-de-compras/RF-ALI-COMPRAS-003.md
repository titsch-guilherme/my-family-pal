---
id: VAL-RF-ALI-COMPRAS-003
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario]
afeta: []
rf: RF-ALI-COMPRAS-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-ALI-COMPRAS-003 Manter a lista em dia quando o cardápio muda

Requisito: [RF-ALI-COMPRAS-003](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario/README.md#rf-ali-compras-003--manter-a-lista-em-dia-quando-o-cardápio-muda) · capacidade `lista-de-compras` · matriz: [RF-ALI-COMPRAS-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-COMPRAS-003` | `9bac69d8db526706` | — |
| Cenário | `Tirar uma refeição do cardápio` | `47c8b73467dbe8dd` | — |
| Cenário | `Precisa de mais depois de comprado` | `ff619d44d6371c77` | — |
| Cenário | `Precisa de menos depois de comprado` | `9d12967a25903b80` | — |
| Cenário | `Item removido não volta na mesma semana` | `ba95b536f0e31816` | — |
| Cenário | `Gerar o cardápio de novo` | `ef72e01046c7a856` | — |
| Cenário | `A semana termina` | `30531d1ccbf385a4` | — |
| RN | `RN-ALI-COMPRAS-005` | `d25ede89926fad18` | — |
| RN | `RN-ALI-COMPRAS-007` | `11adec3b86e41ed3` | — |
| RN | `RN-ALI-COMPRAS-008` | `713d2d97052de5fd` | — |
| RN | `RN-ALI-COMPRAS-009` | `898969f399e6786a` | — |
| Contrato | `codigo/contratos/nutrition/commands/ApproveWeeklyMenu.v1.json` | `5dd29ca38f080cbc` | — |
| Contrato | `codigo/contratos/nutrition/commands/DuplicateMeal.v1.json` | `2d15cb2914617cb5` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetShoppingList.v1.json` | `319a093f23fa5c47` | — |
| Contrato | `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` | `ea8f890840e3caf9` | — |
| Contrato | `codigo/contratos/nutrition/events/WeeklyMenuUpdated.v1.json` | `f5bce5987cfa1fcc` | — |
| Tela | `alimentacao/ListaDeCompras` | `4c24bbb93344952c` | — |
| Componente | `Accordion` | `ceea928c8d42482f` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Skeleton` | `8c231d77db883013` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-COMPRAS-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Tirar uma refeição do cardápio |  |  |  |  |  |  |
| C02 Precisa de mais depois de comprado |  |  |  |  |  |  |
| C03 Precisa de menos depois de comprado |  |  |  |  |  |  |
| C04 Item removido não volta na mesma semana |  |  |  |  |  |  |
| C05 Gerar o cardápio de novo |  |  |  |  |  |  |
| C06 A semana termina |  |  |  |  |  |  |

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
