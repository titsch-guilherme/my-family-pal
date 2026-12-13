---
id: VAL-RF-ALI-RECEITA-003
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario]
afeta: []
rf: RF-ALI-RECEITA-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-ALI-RECEITA-003 Criar receita

Requisito: [RF-ALI-RECEITA-003](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario/README.md#rf-ali-receita-003--criar-receita) · capacidade `catalogo-de-receitas` · matriz: [RF-ALI-RECEITA-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-RECEITA-003` | `c52332939ffab091` | — |
| Cenário | `Receita válida` | `a2dcd4bcbff9d69b` | — |
| Cenário | `Sem ingredientes` | `b8e35690b4a6ef75` | — |
| Cenário | `Sem refeição marcada` | `ff5dffd2d4c96ee6` | — |
| Cenário | `Receita em mais de uma refeição` | `a412deabea9e4d8c` | — |
| Cenário | `Ingrediente inexistente` | `6d5b8bf50703233c` | — |
| Cenário | `Sem permissão` | `8ce672241283a452` | — |
| RN | `RN-ALI-RECEITA-001` | `8cb1187259ac99f1` | — |
| RN | `RN-ALI-RECEITA-002` | `1736e8a53488fd98` | — |
| RN | `RN-ALI-RECEITA-003` | `bc6f9f5ccc756bae` | — |
| RN | `RN-ALI-RECEITA-007` | `4517d3a412af9bbc` | — |
| Contrato | `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` | `14214927ee611ab4` | — |
| Contrato | `codigo/contratos/nutrition/events/RecipeCreated.v1.json` | `bc8c2e71650df47b` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-RECEITA-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Receita válida | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-003.test.ts` | Local (Vitest) | E1 | passou |
| C01 Receita válida | and | unidade | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliReceita003Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Receita válida | ios | unidade | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAliReceita003Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C01 Receita válida | web | unidade | `codigo/apps/web-app/modules/recipes/tests/rf-ali-receita-003.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Sem ingredientes | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-003.test.ts` | Local (Vitest) | E1 | passou |
| C02 Sem ingredientes | and | unidade | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliReceita003Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Sem ingredientes | ios | unidade | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAliReceita003Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C02 Sem ingredientes | web | unidade | `codigo/apps/web-app/modules/recipes/tests/rf-ali-receita-003.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Sem refeição marcada | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-003.test.ts` | Local (Vitest) | E1 | passou |
| C03 Sem refeição marcada | and | unidade | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliReceita003Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C03 Sem refeição marcada | ios | unidade | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAliReceita003Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C03 Sem refeição marcada | web | unidade | `codigo/apps/web-app/modules/recipes/tests/rf-ali-receita-003.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Receita em mais de uma refeição | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-003.test.ts` | Local (Vitest) | E1 | passou |
| C04 Receita em mais de uma refeição | and | — | N/A — regra do serviço, testada no servico-alimentacao (DEC-117) | — | — | — |
| C04 Receita em mais de uma refeição | ios | — | N/A — regra do serviço, testada no servico-alimentacao (DEC-117) | — | — | — |
| C04 Receita em mais de uma refeição | web | — | N/A — regra do serviço, testada no servico-alimentacao (DEC-117) | — | — | — |
| C05 Ingrediente inexistente | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-003.test.ts` | Local (Vitest) | E1 | passou |
| C05 Ingrediente inexistente | and | unidade | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliReceita003Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C05 Ingrediente inexistente | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E1 | passou |
| C05 Ingrediente inexistente | web | unidade | `codigo/apps/web-app/modules/recipes/tests/rf-ali-receita-003.test.tsx` | Local (Vitest) | E1 | passou |
| C06 Sem permissão | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-003.test.ts` | Local (Vitest) | E1 | passou |
| C06 Sem permissão | and | unidade | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliReceita003Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C06 Sem permissão | ios | unidade | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAliReceita003Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C06 Sem permissão | web | unidade | `codigo/apps/web-app/modules/recipes/tests/rf-ali-receita-003.test.tsx` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |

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
