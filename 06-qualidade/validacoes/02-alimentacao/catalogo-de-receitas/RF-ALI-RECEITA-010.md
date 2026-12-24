---
id: VAL-RF-ALI-RECEITA-010
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario]
afeta: []
rf: RF-ALI-RECEITA-010
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-ALI-RECEITA-010 Ver as receitas do app e adicionar à família

Requisito: [RF-ALI-RECEITA-010](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario/README.md#rf-ali-receita-010--ver-as-receitas-do-app-e-adicionar-à-família) · capacidade `catalogo-de-receitas` · matriz: [RF-ALI-RECEITA-010](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-RECEITA-010` | `4aa29e1acf96e391` | — |
| Cenário | `Ver as receitas do app` | `9a030bff55bfeb80` | — |
| Cenário | `Ver uma receita do app` | `a1cd7f2bd0c0ae30` | — |
| Cenário | `Adicionar à família` | `21632c0b7f0a094b` | — |
| Cenário | `A cópia é da família` | `edfd64c009225c48` | — |
| Cenário | `Receita do app fora do cardápio` | `b50dfcffba2dd837` | — |
| RN | `RN-ALI-RECEITA-011` | `e891117b37373a08` | — |
| RN | `RN-ALI-RECEITA-012` | `80836bf87e9d21a7` | — |
| Contrato | `codigo/contratos/nutrition/commands/AddRecipeToFamily.v1.json` | `e3c6e789a718ab26` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetBaseRecipe.v1.json` | `7f48d623f5a95c13` | — |
| Contrato | `codigo/contratos/nutrition/events/RecipeCreated.v1.json` | `23987f975eb68651` | — |
| Contrato | `codigo/contratos/nutrition/queries/SearchBaseRecipes.v1.json` | `706531866e2fc4ae` | — |
| Tela | `alimentacao/Receitas` | `36806a74563631eb` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-RECEITA-010` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ver as receitas do app | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-receita-010.test.ts` | Local (Vitest) | E1 | passou |
| C01 Ver as receitas do app | web | unidade | `codigo/apps/web-app/modules/recipes/tests/rf-ali-receita-010.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Ver uma receita do app | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-receita-010.test.ts` | Local (Vitest) | E1 | passou |
| C02 Ver uma receita do app | web | unidade | `codigo/apps/web-app/modules/recipes/tests/rf-ali-receita-010.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Adicionar à família | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-010.test.ts` | Local (Vitest) | E1 | passou |
| C03 Adicionar à família | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-receita-010.test.ts` | Local (Vitest) | E1 | passou |
| C03 Adicionar à família | web | unidade | `codigo/apps/web-app/modules/recipes/tests/rf-ali-receita-010.test.tsx` | Local (Vitest) | E1 | passou |
| C04 A cópia é da família | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-010.test.ts` | Local (Vitest) | E1 | passou |
| C04 A cópia é da família | web | N/A | N/A — a cópia é do serviço; o web edita a receita da família como qualquer outra (RF-ALI-RECEITA-004) | — | — | — |
| C05 Receita do app fora do cardápio | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-010.test.ts` | Local (Vitest) | E1 | passou |
| C05 Receita do app fora do cardápio | web | N/A | N/A — quem escolhe as receitas do cardápio é o gerador do serviço; o web só mostra o que ele devolve | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `221421785` | Local (Vitest) | passou | branch claude/project-thread-2eoqjc (PR das receitas do app na família, serviço e web); anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |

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
