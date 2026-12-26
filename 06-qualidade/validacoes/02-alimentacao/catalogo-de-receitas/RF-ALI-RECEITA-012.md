---
id: VAL-RF-ALI-RECEITA-012
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
rf: RF-ALI-RECEITA-012
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-26
---

# Validação — RF-ALI-RECEITA-012 Marcar um ingrediente como flexível

Requisito: [RF-ALI-RECEITA-012](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario/README.md#rf-ali-receita-012--marcar-um-ingrediente-como-flexível) · capacidade `catalogo-de-receitas` · matriz: [RF-ALI-RECEITA-012](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-RECEITA-012` | `d94b218f68a736c5` | E2 |
| Cenário | `Marcar como flexível` | `e049ec95520278d3` | E2 |
| Cenário | `Ingrediente novo vem fixo` | `019ca2c2a01f33e7` | E2 |
| Cenário | `Desmarcar` | `18f63891eec0327a` | E2 |
| Cenário | `Ingrediente sem calorias` | `83522f2686693d70` | E2 |
| Cenário | `Cardápio que já existe` | `46a54d760aafa427` | E2 |
| Cenário | `Receita trazida do app` | `1373e54f1e5eb92a` | E2 |
| RN | `RN-ALI-RECEITA-014` | `816f619703486d0f` | E2 |
| Contrato | `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` | `2e1fd4831be42988` | E2 |
| Contrato | `codigo/contratos/nutrition/queries/GetRecipe.v1.json` | `e66916f4f79d851e` | E2 |
| Contrato | `codigo/contratos/nutrition/commands/UpdateRecipe.v1.json` | `7d2140c22bb5038a` | E2 |
| Tela | `alimentacao/Receitas` | `6a711ca85ccc4005` | E5 |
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
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` | E5 |
| Componente | `Sheet` | `3bc0c698c67722db` | E2 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E2 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-RECEITA-012` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Marcar como flexível | and | unidade | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliReceita012Test.kt` | Local (JVM, Gradle) | E4 | passou |
| C01 Marcar como flexível | ios | unidade | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAliReceita012Tests.swift` | Local (simulador iPhone, Swift Testing) | E5 | passou |
| C01 Marcar como flexível | web | mockado | `codigo/apps/web-app/modules/recipes/tests/rf-ali-receita-012.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Ingrediente novo vem fixo | and | unidade | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliReceita012Test.kt` | Local (JVM, Gradle) | E4 | passou |
| C02 Ingrediente novo vem fixo | ios | unidade | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAliReceita012Tests.swift` | Local (simulador iPhone, Swift Testing) | E5 | passou |
| C02 Ingrediente novo vem fixo | web | mockado | `codigo/apps/web-app/modules/recipes/tests/rf-ali-receita-012.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Desmarcar | and | unidade | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliReceita012Test.kt` | Local (JVM, Gradle) | E4 | passou |
| C03 Desmarcar | ios | unidade | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAliReceita012Tests.swift` | Local (simulador iPhone, Swift Testing) | E5 | passou |
| C03 Desmarcar | web | mockado | `codigo/apps/web-app/modules/recipes/tests/rf-ali-receita-012.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Ingrediente sem calorias | and | unidade | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliReceita012Test.kt` | Local (JVM, Gradle) | E4 | passou |
| C04 Ingrediente sem calorias | ios | unidade | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAliReceita012Tests.swift` | Local (simulador iPhone, Swift Testing) | E5 | passou |
| C04 Ingrediente sem calorias | web | mockado | `codigo/apps/web-app/modules/recipes/tests/rf-ali-receita-012.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Cardápio que já existe | and | N/A | N/A — regra do serviço, provada em `ali`; no aplicativo entra na jornada Maestro do ingrediente flexível | — | — | — |
| C05 Cardápio que já existe | ios | N/A | N/A — regra do serviço, provada em `ali`; no iPhone entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C05 Cardápio que já existe | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/18-ingrediente-flexivel.spec.mjs` | dev | E3 | passou |
| C06 Receita trazida do app | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-012.test.ts` | Local (Vitest) | E2 | passou |
| C06 Receita trazida do app | and | N/A | N/A — regra do serviço, provada em `ali`; no aplicativo entra na jornada Maestro das receitas do app | — | — | — |
| C06 Receita trazida do app | ios | unidade | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAliReceita012Tests.swift` | Local (simulador iPhone, Swift Testing) | E5 | passou |
| C06 Receita trazida do app | web | N/A | N/A — regra do serviço, provada em `ali`; no web entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C01 Marcar como flexível | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-012.test.ts` | Local (Vitest) | E2 | passou |
| C02 Ingrediente novo vem fixo | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-012.test.ts` | Local (Vitest) | E2 | passou |
| C03 Desmarcar | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-012.test.ts` | Local (Vitest) | E2 | passou |
| C04 Ingrediente sem calorias | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-012.test.ts` | Local (Vitest) | E2 | passou |
| C05 Cardápio que já existe | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-012.test.ts` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `255f2bf6a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#614; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-25 | `c92897a44` | Local (Vitest) | passou | PR do web das receitas (branch `claude/project-thread-lr1tbl`): command-side (409) e query-side (333) do `servico-alimentacao`, módulo `recipes` (61) do web-app, `api-agente` (611); capturas do web refeitas |
| E3 | 2026-12-25 | `3e07b4dfe` | dev (Playwright, web-app publicado) | passou | Jornada web `18-ingrediente-flexivel`: C01 a C05, contra o web e o serviço de dev |
| E4 | 2026-12-25 | `2be259434` | Local (JVM, Gradle) | passou | PR do Android (branch `claude/project-thread-wd46ha`): suíte `app-android/unit-jvm` inteira (2.590) e as 78 capturas das telas de Receitas |
| E5 | 2026-12-25 | `715fce194` | Local (simulador iPhone, iOS 27.2, Swift Testing) | passou | PR das receitas no iPhone (branch `claude/project-thread-ys3azg`); pacote `Recipes` do app-ios (60 testes e 14 de captura) e as capturas de `receitas-ingrediente`, `receitas-ingrediente-flexivel` e `receitas-detalhe-flexivel` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-25 | validação inicial | C01, C02, C03, C04, C05, C06 | — | E2 |
| V2 | 2026-12-26 | Tela `alimentacao/Receitas` e99fd27a→4c4ede84; Componente `ScannerFrame` novo | — | C01: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C02: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C03: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C04: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C05: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C06: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF | E5 |
| V3 | 2026-12-26 | Tela `alimentacao/Receitas` 4c4ede84→6a711ca8 | — | C01: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C02: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C03: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C04: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C05: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C06: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF | E5 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
