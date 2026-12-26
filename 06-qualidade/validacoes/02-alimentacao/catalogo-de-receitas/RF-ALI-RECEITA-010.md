---
id: VAL-RF-ALI-RECEITA-010
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario]
afeta: []
rf: RF-ALI-RECEITA-010
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-26
---

# Validação — RF-ALI-RECEITA-010 Ver as receitas do app e adicionar à família

Requisito: [RF-ALI-RECEITA-010](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario/README.md#rf-ali-receita-010--ver-as-receitas-do-app-e-adicionar-à-família) · capacidade `catalogo-de-receitas` · matriz: [RF-ALI-RECEITA-010](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-RECEITA-010` | `4aa29e1acf96e391` | E2 |
| Cenário | `Ver as receitas do app` | `9a030bff55bfeb80` | E2 |
| Cenário | `Ver uma receita do app` | `a1cd7f2bd0c0ae30` | E2 |
| Cenário | `Adicionar à família` | `21632c0b7f0a094b` | E2 |
| Cenário | `A cópia é da família` | `edfd64c009225c48` | E2 |
| Cenário | `Receita do app fora do cardápio` | `b50dfcffba2dd837` | E2 |
| RN | `RN-ALI-RECEITA-011` | `e891117b37373a08` | E2 |
| RN | `RN-ALI-RECEITA-012` | `80836bf87e9d21a7` | E2 |
| Contrato | `codigo/contratos/nutrition/commands/AddRecipeToFamily.v1.json` | `e3c6e789a718ab26` | E2 |
| Contrato | `codigo/contratos/nutrition/queries/GetBaseRecipe.v1.json` | `7f48d623f5a95c13` | E2 |
| Contrato | `codigo/contratos/nutrition/events/RecipeCreated.v1.json` | `23987f975eb68651` | E2 |
| Contrato | `codigo/contratos/nutrition/queries/SearchBaseRecipes.v1.json` | `706531866e2fc4ae` | E2 |
| Tela | `alimentacao/Receitas` | `6a711ca85ccc4005` | E7 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `45548f5420e11dbb` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E2 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `Fab` | `721c3d9673ee8979` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `MacroSplit` | `86205948271f3231` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E2 |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | E2 |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` | E7 |
| Componente | `Sheet` | `3bc0c698c67722db` | E2 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E2 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-RECEITA-010` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ver as receitas do app | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-receita-010.test.ts` | Local (Vitest) | E3 | passou |
| C01 Ver as receitas do app | web | unidade | `codigo/apps/web-app/modules/recipes/tests/rf-ali-receita-010.test.tsx` | Local (Vitest) | E4 | passou |
| C01 Ver as receitas do app | web | E2E (Playwright) | `codigo/e2e-web/journeys/02-alimentacao/17-receitas-do-app.spec.mjs` | dev | E5 | passou |
| C01 Ver as receitas do app | ios | unidade | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAliReceita010Tests.swift` | Local (macOS, Swift Testing) | E7 | passou |
| C02 Ver uma receita do app | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-receita-010.test.ts` | Local (Vitest) | E3 | passou |
| C02 Ver uma receita do app | web | unidade | `codigo/apps/web-app/modules/recipes/tests/rf-ali-receita-010.test.tsx` | Local (Vitest) | E4 | passou |
| C02 Ver uma receita do app | web | E2E (Playwright) | `codigo/e2e-web/journeys/02-alimentacao/17-receitas-do-app.spec.mjs` | dev | E5 | passou |
| C02 Ver uma receita do app | ios | unidade | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAliReceita010Tests.swift` | Local (macOS, Swift Testing) | E7 | passou |
| C03 Adicionar à família | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-010.test.ts` | Local (Vitest) | E3 | passou |
| C03 Adicionar à família | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-receita-010.test.ts` | Local (Vitest) | E3 | passou |
| C03 Adicionar à família | web | unidade | `codigo/apps/web-app/modules/recipes/tests/rf-ali-receita-010.test.tsx` | Local (Vitest) | E4 | passou |
| C03 Adicionar à família | web | E2E (Playwright) | `codigo/e2e-web/journeys/02-alimentacao/17-receitas-do-app.spec.mjs` | dev | E5 | passou |
| C03 Adicionar à família | ios | unidade | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAliReceita010Tests.swift` | Local (macOS, Swift Testing) | E7 | passou |
| C04 A cópia é da família | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-010.test.ts` | Local (Vitest) | E3 | passou |
| C04 A cópia é da família | web | N/A | N/A — a cópia é do serviço; o web edita a receita da família como qualquer outra (RF-ALI-RECEITA-004) | — | — | — |
| C04 A cópia é da família | ios | unidade | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAliReceita010Tests.swift` | Local (macOS, Swift Testing) | E7 | passou |
| C05 Receita do app fora do cardápio | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-010.test.ts` | Local (Vitest) | E3 | passou |
| C05 Receita do app fora do cardápio | web | N/A | N/A — quem escolhe as receitas do cardápio é o gerador do serviço; o web só mostra o que ele devolve | — | — | — |
| C01 Ver as receitas do app | and | unidade | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/HttpRecipesGatewayAppTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C02 Ver uma receita do app | and | unidade | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/HttpRecipesGatewayAppTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C03 Adicionar à família | and | unidade | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/HttpRecipesGatewayAppTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C04 A cópia é da família | and | N/A | N/A — a cópia é do serviço; o app edita a receita da família como qualquer outra (RF-ALI-RECEITA-004) | — | — | — |
| C05 Receita do app fora do cardápio | and | N/A | N/A — quem escolhe as receitas do cardápio é o gerador do serviço; o app só mostra o que ele devolve | — | — | — |
| C05 Receita do app fora do cardápio | ios | N/A | N/A — quem escolhe as receitas do cardápio é o gerador do serviço; o iPhone só mostra o que ele devolve | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `221421785` | Local (Vitest) | passou | branch claude/project-thread-2eoqjc (PR das receitas do app na família, serviço e web); anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-24 | `fdf3af0a9` | Local (Vitest) | passou | PR das receitas do app na família (branch `claude/project-thread-2eoqjc`), com a main dos PRs 315 e 580 e os alimentos do dia a dia; command-side, query-side, módulo `recipes` do web-app e capturas do web refeitas |
| E3 | 2026-12-25 | `2f656f1b2` | Local (Vitest) | passou | PR das receitas do app na família (branch `claude/project-thread-2eoqjc`), com a main do PR 655; command-side (367) e query-side (327) do `servico-alimentacao`, módulo `recipes` do web-app (56) e capturas do web refeitas |
| E4 | 2026-12-25 | `e48c8e269` | Local (Vitest) | passou | PR da lista completa de receitas (branch `claude/project-thread-5rczgk`): módulo `recipes` do web-app (58), com o teste da lista que lê todas as páginas |
| E5 | 2026-12-25 | `01963b600` | dev (Playwright, Chromium) | passou | mesmo PR: jornada `17-receitas-do-app` contra dev, com o PR 686 publicado; cobre C01 a C03 |
| E6 | 2026-12-25 | `dbf4f2310` | Local (JVM, Gradle) | passou | branch claude/project-thread-qha5fg (PR do RF-ALI-RECEITA-010 no Android); anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E7 | 2026-12-25 | `715fce194` | Local (macOS, Swift Testing; simulador iPhone, iOS 27.2) | passou | PR das receitas do app no iPhone (branch `claude/project-thread-ys3azg`); pacote `Recipes` do app-ios (60 testes e 14 de captura) e as 16 capturas de `receitas-do-app` e `receitas-do-app-detalhe` a 95% ou mais do protótipo |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-24 | validação inicial | C01, C02, C03, C04, C05 | — | E2 |
| V2 | 2026-12-26 | Tela `alimentacao/Receitas` e99fd27a→4c4ede84; Componente `ScannerFrame` novo | — | C01: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C02: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C03: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C04: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C05: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF | E7 |
| V3 | 2026-12-26 | Tela `alimentacao/Receitas` 4c4ede84→6a711ca8 | — | C01: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C02: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C03: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C04: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C05: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF | E7 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
