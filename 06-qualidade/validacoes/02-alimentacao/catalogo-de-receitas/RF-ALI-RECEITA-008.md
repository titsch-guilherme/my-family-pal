---
id: VAL-RF-ALI-RECEITA-008
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario]
afeta: []
rf: RF-ALI-RECEITA-008
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-ALI-RECEITA-008 Ingrediente numa medida do alimento

Requisito: [RF-ALI-RECEITA-008](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario/README.md#rf-ali-receita-008--ingrediente-numa-medida-do-alimento) · capacidade `catalogo-de-receitas` · matriz: [RF-ALI-RECEITA-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-RECEITA-008` | `a0436c7b4d211df6` | — |
| Cenário | `Ingrediente em colher de sopa` | `a33c6370b5d27266` | — |
| Cenário | `Medida que o alimento não tem` | `3999895a13a331c2` | — |
| Contrato | `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` | `14214927ee611ab4` | — |
| Contrato | `codigo/contratos/nutrition/commands/UpdateRecipe.v1.json` | `95ef1fbc9d1dfc1a` | — |
| Tela | `alimentacao/Receitas` | `ad599d63540f9a21` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Fab` | `721c3d9673ee8979` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MacroSplit` | `86205948271f3231` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | — |
| Componente | `Sheet` | `d93df14393e5f570` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/02-planejar-a-semana` | `16f825fa588a75da` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-RECEITA-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ingrediente em colher de sopa | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-008.test.ts` | Local (Vitest) | E1 | passou |
| C01 Ingrediente em colher de sopa | and | unidade | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliReceita008Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Ingrediente em colher de sopa | ios | unidade | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAliReceita008Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C01 Ingrediente em colher de sopa | web | unidade | `codigo/apps/web-app/modules/recipes/tests/rf-ali-receita-008.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Medida que o alimento não tem | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-008.test.ts` | Local (Vitest) | E1 | passou |
| C02 Medida que o alimento não tem | and | unidade | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliReceita008Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Medida que o alimento não tem | ios | unidade | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAliReceita008Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C02 Medida que o alimento não tem | web | unidade | `codigo/apps/web-app/modules/recipes/tests/rf-ali-receita-008.test.tsx` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-25 | `c832f59f2` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#751; a quantidade entra no campo sem separador de milhar (DEC-2011); pacote `Recipes` do app-ios 62 de 62 |
| E4 | 2026-12-25 | `e373f1814` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#751; com a main depois dos PRs 752 e 756; captura `receitas-ingrediente-medidas`; pacote `Recipes` do app-ios 62 de 62 |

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
