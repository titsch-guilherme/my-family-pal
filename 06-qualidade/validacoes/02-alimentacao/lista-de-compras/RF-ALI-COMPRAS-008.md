---
id: VAL-RF-ALI-COMPRAS-008
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario]
afeta: [web-app]
rf: RF-ALI-COMPRAS-008
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-ALI-COMPRAS-008 Abrir a lista de qualquer seção da Alimentação

Requisito: [RF-ALI-COMPRAS-008](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario/README.md#rf-ali-compras-008--abrir-a-lista-de-qualquer-seção-da-alimentação) · capacidade `lista-de-compras` · matriz: [RF-ALI-COMPRAS-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-COMPRAS-008` | `0a97786360c29fcd` | E1 |
| Cenário | `Ícone nas quatro seções` | `999262b0c571b0fe` | E1 |
| Cenário | `Abrir a lista pelo Diário` | `f3dac5ce1f24d92b` | E1 |
| Cenário | `Voltar para a seção de origem` | `88cc5a8482eb4383` | E1 |
| Cenário | `Tela interna não mostra o ícone` | `9fb046cfc008bc1a` | E1 |
| RN | `RN-ALI-COMPRAS-017` | `95efd74e06e5a164` | E1 |
| Contrato | `codigo/contratos/nutrition/queries/GetShoppingList.v1.json` | `319a093f23fa5c47` | E1 |
| Tela | `alimentacao/Alimentos` | `c19856513fe42a7e` | E1 |
| Tela | `alimentacao/Cardapio` | `75abd7f9d9b44667` | E5 |
| Tela | `alimentacao/Diario` | `aebc955c4f175a2c` | E5 |
| Tela | `alimentacao/ListaDeCompras` | `1b6838ef344da547` | E1 |
| Tela | `alimentacao/Receitas` | `6a711ca85ccc4005` | E1 |
| Componente | `Accordion` | `ceea928c8d42482f` | E1 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E1 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `BannerStack` | `9d22d682b2284825` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `Card` | `45548f5420e11dbb` | E1 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E1 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E1 |
| Componente | `EnergySummary` | `78a26a322201cfa5` | E1 |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | E5 |
| Componente | `Fab` | `721c3d9673ee8979` | E1 |
| Componente | `Field` | `d52ff7b13a7cc200` | E1 |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | E1 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 |
| Componente | `MacroSplit` | `86205948271f3231` | E1 |
| Componente | `MealCard` | `9641d3c1801d0c47` | E1 |
| Componente | `MealLog` | `79c4e265749b3e59` | E5 |
| Componente | `ModuleScene` | `77aaa83ea60dc251` | E5 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | E1 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E1 |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` | E1 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E1 |
| Componente | `SetupGuide` | `90d8ae17502a4a3c` | E1 |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 |
| Componente | `Skeleton` | `8c231d77db883013` | E1 |
| Componente | `Slider` | `6680928fe2752492` | E5 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E1 |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E5 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-COMPRAS-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ícone nas quatro seções | web | mockado | `codigo/apps/web-app/modules/foods/tests/rf-ali-compras-008.test.tsx` | Local (Vitest) | E4 | passou |
| C01 Ícone nas quatro seções | web | mockado | `codigo/apps/web-app/modules/recipes/tests/rf-ali-compras-008.test.tsx` | Local (Vitest) | E4 | passou |
| C01 Ícone nas quatro seções | web | mockado | `codigo/apps/web-app/modules/menu/tests/rf-ali-compras-008.test.tsx` | Local (Vitest) | E4 | passou |
| C01 Ícone nas quatro seções | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C02 Abrir a lista pelo Diário | web | mockado | `codigo/apps/web-app/modules/foods/tests/rf-ali-compras-008.test.tsx` | Local (Vitest) | E4 | passou |
| C02 Abrir a lista pelo Diário | web | mockado | `codigo/apps/web-app/modules/menu/tests/rf-ali-compras-008.test.tsx` | Local (Vitest) | E4 | passou |
| C03 Voltar para a seção de origem | web | mockado | `codigo/apps/web-app/modules/menu/tests/rf-ali-compras-008.test.tsx` | Local (Vitest) | E4 | passou |
| C04 Tela interna não mostra o ícone | web | mockado | `codigo/apps/web-app/modules/foods/tests/rf-ali-compras-008.test.tsx` | Local (Vitest) | E4 | passou |
| C04 Tela interna não mostra o ícone | web | mockado | `codigo/apps/web-app/modules/recipes/tests/rf-ali-compras-008.test.tsx` | Local (Vitest) | E4 | passou |
| C01 Ícone nas quatro seções | and | mockado | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliCompras008Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C01 Ícone nas quatro seções | and | mockado | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliCompras008Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C01 Ícone nas quatro seções | and | mockado | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCompras008Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C01 Ícone nas quatro seções | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json` | Local (JVM, Gradle) | E2 | passou |
| C01 Ícone nas quatro seções | and | E2E (Maestro caixa preta contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/20-lista-de-compras.yaml` | dev | E7 | passou |
| C02 Abrir a lista pelo Diário | and | mockado | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliCompras008Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C02 Abrir a lista pelo Diário | and | mockado | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCompras008Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C02 Abrir a lista pelo Diário | and | E2E (Maestro caixa preta contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/20-lista-de-compras.yaml` | dev | E7 | passou |
| C03 Voltar para a seção de origem | and | mockado | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCompras008Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C03 Voltar para a seção de origem | and | E2E (Maestro caixa preta contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/20-lista-de-compras.yaml` | dev | E7 | passou |
| C04 Tela interna não mostra o ícone | and | mockado | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliCompras008Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C04 Tela interna não mostra o ícone | and | mockado | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliCompras008Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C01 Ícone nas quatro seções | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/14-lista-de-compras.spec.mjs` | dev | E3 | passou |
| C02 Abrir a lista pelo Diário | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/14-lista-de-compras.spec.mjs` | dev | E3 | passou |
| C03 Voltar para a seção de origem | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/14-lista-de-compras.spec.mjs` | dev | E3 | passou |
| C01 Ícone nas quatro seções | ios | mockado | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliCompras008Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C01 Ícone nas quatro seções | ios | mockado | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAliCompras008Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C01 Ícone nas quatro seções | ios | mockado | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCompras008Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C01 Ícone nas quatro seções | ios | screenshot (simulador) | `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json` | Local (simulador iPhone 18 Pro Max, iOS 27.2) | E6 | passou |
| C01 Ícone nas quatro seções | ios | E2E (Maestro caixa preta contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/20-lista-de-compras.yaml` | dev | E8 | passou |
| C02 Abrir a lista pelo Diário | ios | mockado | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliCompras008Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C02 Abrir a lista pelo Diário | ios | E2E (Maestro caixa preta contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/20-lista-de-compras.yaml` | dev | E8 | passou |
| C03 Voltar para a seção de origem | ios | mockado | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliCompras008Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C03 Voltar para a seção de origem | ios | mockado | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAliCompras008Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C03 Voltar para a seção de origem | ios | mockado | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCompras008Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C03 Voltar para a seção de origem | ios | E2E (Maestro caixa preta contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/20-lista-de-compras.yaml` | dev | E8 | passou |
| C04 Tela interna não mostra o ícone | ios | mockado | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliCompras008Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C04 Tela interna não mostra o ícone | ios | mockado | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAliCompras008Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C04 Tela interna não mostra o ícone | ios | mockado | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCompras008Tests.swift` | Local (swift test, macOS) | E6 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-26 | `df32c9c32` | Local (Vitest, Chromium) | passou | PR da branch `claude/project-thread-628hi2`; web-app: `foods` 301 de 301, `recipes` 80 de 80, `menu` 132 de 132 e `web-navigation` 84 de 84; capturas de Diário, Cardápio, Receitas e Alimentos em 4 tamanhos, de 98,1% a 99,8% |
| E2 | 2026-12-26 | `27349f5e3` | Local (JVM, Gradle) | passou | PR da branch `claude/project-thread-628hi2`; suíte `unit-jvm` do 02 com 3092 testes; 88 capturas das telas tocadas, todas com 95% ou mais |
| E3 | 2026-12-26 | `e33e6d462` | dev | passou | PR da branch `claude/project-thread-628hi2`; site de dev na entrega `504600570`: suíte web do 02, 26 de 26, com a jornada `14-lista-de-compras` |
| E4 | 2026-12-30 | `889289dc3e` | Local (Vitest, nuvem) | passou | [PR 1051](https://github.com/titsch-guilherme/my-family-pal/pull/1051): servico-alimentacao command-side 499 e query-side 365; web-app foods 356, menu 205, recipes 82 e shell 223, sem falha |
| E5 | 2026-12-30 | `53e05ba78d` | Local (JVM, Gradle, nuvem) | passou | [PR 1047](https://github.com/titsch-guilherme/my-family-pal/pull/1047): suíte do módulo 02 no Android, 4.286 testes sem falha |
| E6 | 2026-12-31 | `c19f0baef3` | Local (swift test, macOS; simulador) | passou | [PR 1063](https://github.com/titsch-guilherme/my-family-pal/pull/1063): app-ios, lista de compras nas quatro seções: Foods 325, Menu 201, Recipes 76, Core 206 e capturas 163; 1.216 imagens comparadas com o protótipo, sem imagem nova abaixo de 95%; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E7 | 2026-12-31 | `fc45efabcd` | dev | passou | [PR 1063](https://github.com/titsch-guilherme/my-family-pal/pull/1063): app-android, jornada `02/20-lista-de-compras` no emulador, contra dev |
| E8 | 2026-12-31 | `5aaf049e83` | dev | passou | [PR 1063](https://github.com/titsch-guilherme/my-family-pal/pull/1063): app-ios, jornada `02/20-lista-de-compras` no simulador, contra dev |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-26 | validação inicial | C01, C02, C03, C04 | — | E1 |
| V2 | 2026-12-31 | só web: Tela `alimentacao/Cardapio` 9e32d06f→75abd7f9; Tela `alimentacao/Diario` bb82bdd4→aebc955c; Componente `EnergySummaryCompact` novo; Componente `MealLog` 576660c6→79c4e265; Componente `ModuleScene` novo; Componente `Slider` novo; Componente `StepProgress` novo | C04 | C01: o cenário não mudou com os protótipos novos do cardápio passo a passo e do diário, e os testes de tela e de unidade passaram na E4, a jornada ou a captura citada é a de antes; C02: o cenário não mudou com os protótipos novos do cardápio passo a passo e do diário, e os testes de tela e de unidade passaram na E4, a jornada ou a captura citada é a de antes; C03: o cenário não mudou com os protótipos novos do cardápio passo a passo e do diário, e os testes de tela e de unidade passaram na E4, a jornada ou a captura citada é a de antes | E4 |
| V3 | 2026-12-31 | só and: Tela `alimentacao/Cardapio` falta em and; Tela `alimentacao/Diario` falta em and; Componente `EnergySummaryCompact` falta em and; Componente `MealLog` falta em and; Componente `ModuleScene` falta em and; Componente `Slider` falta em and; Componente `StepProgress` falta em and | C02, C03, C04 | C01: o cenário não mudou com os protótipos novos do cardápio passo a passo e do diário, e os testes de tela e de unidade passaram na E5, a jornada ou a captura citada é a de antes | E5 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

A jornada `02/20-lista-de-compras` prova C01, C02 e C03 no Android e no iPhone. O C04 não tem jornada: fica nos testes de tela.
