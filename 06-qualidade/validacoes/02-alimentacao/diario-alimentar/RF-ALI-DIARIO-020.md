---
id: VAL-RF-ALI-DIARIO-020
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario]
afeta: [servico-alimentacao]
rf: RF-ALI-DIARIO-020
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-ALI-DIARIO-020 Alterar os valores de um registro de calorias rápidas

Requisito: [RF-ALI-DIARIO-020](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-020--alterar-os-valores-de-um-registro-de-calorias-rápidas) · capacidade `diario-alimentar` · matriz: [RF-ALI-DIARIO-020](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-DIARIO-020` | `6776edb3519d9602` | — |
| Cenário | `Mudar só as calorias` | `cd24a8e265b1cbd6` | — |
| Cenário | `Mudar só um macro` | `cb7737a63174cf93` | — |
| Cenário | `Preencher ou apagar um macro` | `a50581d37fc9ab4f` | — |
| Cenário | `Mudar a descrição` | `94bf3e18434a4095` | — |
| Cenário | `Macros acima das calorias` | `8a5da580da61e87b` | — |
| Cenário | `Valor fora do limite ao alterar` | `f916f22f58f9b5f1` | — |
| RN | `RN-ALI-DIARIO-023` | `97a9a082f02790ac` | — |
| Contrato | `codigo/contratos/nutrition/commands/UpdateDiaryEntry.v1.json` | `1eb1fb67c4166740` | — |
| Tela | `alimentacao/Diario` | `db6d6e6a5c0e8f76` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `EnergySummary` | `78a26a322201cfa5` | — |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | — |
| Componente | `Fab` | `721c3d9673ee8979` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MacroSplit` | `86205948271f3231` | — |
| Componente | `MealLog` | `79c4e265749b3e59` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Slider` | `6680928fe2752492` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-DIARIO-020` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Mudar só as calorias | ali |  |  |  |  |  |
| C02 Mudar só um macro | ali |  |  |  |  |  |
| C03 Preencher ou apagar um macro | ali |  |  |  |  |  |
| C04 Mudar a descrição | ali |  |  |  |  |  |
| C05 Macros acima das calorias | ali |  |  |  |  |  |
| C06 Valor fora do limite ao alterar | ali |  |  |  |  |  |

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
