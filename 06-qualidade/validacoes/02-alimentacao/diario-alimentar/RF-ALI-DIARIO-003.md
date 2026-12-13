---
id: VAL-RF-ALI-DIARIO-003
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario]
afeta: []
rf: RF-ALI-DIARIO-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-ALI-DIARIO-003 Registrar um alimento numa refeição

Requisito: [RF-ALI-DIARIO-003](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-003--registrar-um-alimento-numa-refeição) · capacidade `diario-alimentar` · matriz: [RF-ALI-DIARIO-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-DIARIO-003` | `e805d44848547f17` | — |
| Cenário | `Registro com a medida do alimento` | `dc8291606ad232ac` | — |
| Cenário | `Trocar a medida` | `9e2e8932fff36ff0` | — |
| Cenário | `Escolher outra refeição` | `b467cc5d118e91b8` | — |
| Cenário | `Cadastrar a partir da busca` | `50581b7be2781057` | — |
| Cenário | `Quantidade inválida` | `f8c14fa9140a51e4` | — |
| Cenário | `Alimento com restrição do membro` | `f008bc0c84190ec5` | — |
| RN | `RN-ALI-DIARIO-001` | `43da9884d87b2d92` | — |
| RN | `RN-ALI-DIARIO-002` | `7211a3cb5d688ebe` | — |
| RN | `RN-ALI-DIARIO-006` | `ba91b933545abcdf` | — |
| RN | `RN-ALI-DIARIO-012` | `b17f066576f020b6` | — |
| RN | `RN-ALI-DIARIO-019` | `e8f741a586813586` | — |
| Contrato | `codigo/contratos/nutrition/events/DiaryEntriesLogged.v1.json` | `8438bf70eb8ab719` | — |
| Contrato | `codigo/contratos/nutrition/commands/LogFood.v1.json` | `f8bab0cf0a46df0a` | — |
| Tela | `alimentacao/AdicionarAlimento` | `c690642d80f89581` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MacroSplit` | `86205948271f3231` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | — |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` | — |
| Componente | `Sheet` | `d93df14393e5f570` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/01-registrar-no-diario` | `13ded2057ccde397` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-DIARIO-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Registro com a medida do alimento |  |  |  |  |  |  |
| C02 Trocar a medida |  |  |  |  |  |  |
| C03 Escolher outra refeição |  |  |  |  |  |  |
| C04 Cadastrar a partir da busca |  |  |  |  |  |  |
| C05 Quantidade inválida |  |  |  |  |  |  |
| C06 Alimento com restrição do membro |  |  |  |  |  |  |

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
