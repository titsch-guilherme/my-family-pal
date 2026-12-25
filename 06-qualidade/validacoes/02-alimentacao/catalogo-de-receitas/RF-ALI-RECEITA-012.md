---
id: VAL-RF-ALI-RECEITA-012
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
rf: RF-ALI-RECEITA-012
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-ALI-RECEITA-012 Marcar um ingrediente como flexível

Requisito: [RF-ALI-RECEITA-012](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario/README.md#rf-ali-receita-012--marcar-um-ingrediente-como-flexível) · capacidade `catalogo-de-receitas` · matriz: [RF-ALI-RECEITA-012](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-RECEITA-012` | `d94b218f68a736c5` | — |
| Cenário | `Marcar como flexível` | `e049ec95520278d3` | — |
| Cenário | `Ingrediente novo vem fixo` | `019ca2c2a01f33e7` | — |
| Cenário | `Desmarcar` | `18f63891eec0327a` | — |
| Cenário | `Ingrediente sem calorias` | `83522f2686693d70` | — |
| Cenário | `Cardápio que já existe` | `46a54d760aafa427` | — |
| Cenário | `Receita trazida do app` | `1373e54f1e5eb92a` | — |
| RN | `RN-ALI-RECEITA-014` | `816f619703486d0f` | — |
| Contrato | `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` | `2e1fd4831be42988` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetRecipe.v1.json` | `e66916f4f79d851e` | — |
| Contrato | `codigo/contratos/nutrition/commands/UpdateRecipe.v1.json` | `7d2140c22bb5038a` | — |
| Tela | `alimentacao/Receitas` | `8a15d005f4e57c3e` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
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
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-RECEITA-012` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Marcar como flexível | and, ios, web |  |  |  |  |  |
| C02 Ingrediente novo vem fixo | and, ios, web |  |  |  |  |  |
| C03 Desmarcar | and, ios, web |  |  |  |  |  |
| C04 Ingrediente sem calorias | and, ios, web |  |  |  |  |  |
| C05 Cardápio que já existe | and, ios, web |  |  |  |  |  |
| C06 Receita trazida do app | ali, and, ios, web |  |  |  |  |  |
| C01 Marcar como flexível | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-012.test.ts` | Local (Vitest) | E1 | passou |
| C02 Ingrediente novo vem fixo | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-012.test.ts` | Local (Vitest) | E1 | passou |
| C03 Desmarcar | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-012.test.ts` | Local (Vitest) | E1 | passou |
| C04 Ingrediente sem calorias | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-012.test.ts` | Local (Vitest) | E1 | passou |
| C05 Cardápio que já existe | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-012.test.ts` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `255f2bf6a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#614; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |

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
