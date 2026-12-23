---
id: VAL-RF-ALI-ALIMENTO-019
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario]
afeta: []
rf: RF-ALI-ALIMENTO-019
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-23
---

# Validação — RF-ALI-ALIMENTO-019 Refeições em que o alimento entra no cardápio

Requisito: [RF-ALI-ALIMENTO-019](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-019--refeições-em-que-o-alimento-entra-no-cardápio) · capacidade `catalogo-de-alimentos` · matriz: [RF-ALI-ALIMENTO-019](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-ALIMENTO-019` | `7a39304f3999c02c` | — |
| Cenário | `Marcar as refeições de um alimento da família` | `775885051b3d0ba2` | — |
| Cenário | `Marcar um alimento do catálogo base` | `d5f1fddf65fbbe87` | — |
| Cenário | `O cardápio usa o alimento nas refeições marcadas` | `77713d42fcb41164` | — |
| Cenário | `Alimento sem refeição marcada` | `146cd15397e2252b` | — |
| Cenário | `Alimento com restrição de um membro` | `cc4871622a09ce8a` | — |
| Contrato | `codigo/contratos/nutrition/events/FoodMenuMealsSet.v1.json` | `4cf71f34ab8b6466` | — |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `ef9f23e8cffd8809` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetFood.v1.json` | `17c9e4ecbf5f336a` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` | `f958d6b7b83b8491` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `8648b815779e1713` | — |
| Contrato | `codigo/contratos/nutrition/commands/SetFoodMenuMeals.v1.json` | `12a70637b792fabd` | — |
| Tela | `alimentacao/Alimentos` | `10d638328d76f057` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Fab` | `721c3d9673ee8979` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MacroSplit` | `86205948271f3231` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-ALIMENTO-019` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Marcar as refeições de um alimento da família |  |  |  |  |  |  |
| C02 Marcar um alimento do catálogo base |  |  |  |  |  |  |
| C03 O cardápio usa o alimento nas refeições marcadas |  |  |  |  |  |  |
| C04 Alimento sem refeição marcada |  |  |  |  |  |  |
| C05 Alimento com restrição de um membro |  |  |  |  |  |  |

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
