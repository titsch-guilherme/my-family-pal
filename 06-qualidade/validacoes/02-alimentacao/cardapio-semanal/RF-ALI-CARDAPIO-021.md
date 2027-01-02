---
id: VAL-RF-ALI-CARDAPIO-021
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario]
afeta: [servico-alimentacao]
rf: RF-ALI-CARDAPIO-021
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-ALI-CARDAPIO-021 Montar uma refeição com vários alimentos

Requisito: [RF-ALI-CARDAPIO-021](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-021--montar-uma-refeição-com-vários-alimentos) · capacidade `cardapio-semanal` · matriz: [RF-ALI-CARDAPIO-021](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-CARDAPIO-021` | `f9e123177322380a` | E23 |
| Cenário | `Compor o almoço com alimentos da busca` | `dec1e4d8123643d3` | E1 |
| Cenário | `Porção de partida` | `914c8b4e3ae34fbc` | E1 |
| Cenário | `Quantidades de cada pessoa` | `3afdb016671235bd` | E1 |
| Cenário | `Mudar um item só para uma pessoa` | `0504e395bb8155e8` | E1 |
| Cenário | `Ver a refeição na semana` | `aa687180ce800c48` | E1 |
| Cenário | `Adicionar e tirar um item` | `44c47ddbacea3ee3` | E1 |
| Cenário | `Aviso de restrição para quem come` | `19a3ce092ffcf108` | E1 |
| Cenário | `Cobertura do dia com vários itens` | `3f4edf0deee02b6c` | E1 |
| Cenário | `Registrar o planejado com vários itens` | `149939705f0a0c40` | E1 |
| Cenário | `Lista de compras com alimentos avulsos` | `1705fa49536965df` | E1 |
| Cenário | `Limite de itens` | `8fd03a821a5a8adb` | E1 |
| Cenário | `Alimento sem refeição marcada` | `21d72cdb90ee70fa` | E1 |
| Cenário | `Cardápio criado antes` | `cc036d374ab9e70f` | E1 |
| Cenário | `Semana com 150 itens` | `0910f118c8b7146e` | E23 |
| Cenário | `Cardápio grande demais` | `72c46c17de130b39` | E23 |
| RN | `RN-ALI-CARDAPIO-026` | `32114a4051ae4fb9` | E23 |
| RN | `RN-ALI-CARDAPIO-027` | `1a061057385c7e5b` | E1 |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `de0288b96110a449` | E1 |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `a891ebebae4b38fd` | E1 |
| Contrato | `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` | `98b39ccb41f85706` | E1 |
| Contrato | `codigo/contratos/nutrition/queries/PreviewMenuDay.v1.json` | `0ab27ad19fd07b60` | E4 |
| Contrato | `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` | `1b02b9ed82c13ac2` | E1 |
| Tela | `alimentacao/AdicionarAlimento` | `d2b144de48dae01b` | E21 |
| Tela | `alimentacao/Cardapio` | `7519d96c2a45cc80` | E21 |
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
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | E1 |
| Componente | `Field` | `d52ff7b13a7cc200` | E1 |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | E1 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 |
| Componente | `MacroSplit` | `86205948271f3231` | E1 |
| Componente | `MealCard` | `9641d3c1801d0c47` | E1 |
| Componente | `ModuleScene` | `77aaa83ea60dc251` | E1 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | E1 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E1 |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` | E1 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E1 |
| Componente | `SetupGuide` | `90d8ae17502a4a3c` | E1 |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 |
| Componente | `Slider` | `6680928fe2752492` | E1 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E1 |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E1 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |
| Fluxo | `alimentacao/02-planejar-a-semana` | `fee2a7d9a80f6abf` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-CARDAPIO-021` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Compor o almoço com alimentos da busca | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` | Local (Vitest) | E23 | passou |
| C02 Porção de partida | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` | Local (Vitest) | E23 | passou |
| C03 Quantidades de cada pessoa | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` | Local (Vitest) | E23 | passou |
| C04 Mudar um item só para uma pessoa | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` | Local (Vitest) | E23 | passou |
| C05 Ver a refeição na semana | ali | N/A | N/A — o cartão da semana é da tela; o nome do prato e as quantidades que ele mostra são provados em C01 e C03 | — | — | — |
| C06 Adicionar e tirar um item | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` | Local (Vitest) | E23 | passou |
| C07 Aviso de restrição para quem come | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` | Local (Vitest) | E23 | passou |
| C08 Cobertura do dia com vários itens | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` | Local (Vitest) | E23 | passou |
| C09 Registrar o planejado com vários itens | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` | Local (Vitest) | E23 | passou |
| C10 Lista de compras com alimentos avulsos | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` | Local (Vitest) | E23 | passou |
| C11 Limite de itens | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` | Local (Vitest) | E23 | passou |
| C12 Alimento sem refeição marcada | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` | Local (Vitest) | E23 | passou |
| C13 Cardápio criado antes | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` | Local (Vitest) | E23 | passou |
| C01 Compor o almoço com alimentos da busca | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-cardapio-021.test.tsx` | Local (Vitest) | E17 | passou |
| C02 Porção de partida | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-cardapio-021.test.tsx` | Local (Vitest) | E17 | passou |
| C03 Quantidades de cada pessoa | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-cardapio-021.test.tsx` | Local (Vitest) | E17 | passou |
| C04 Mudar um item só para uma pessoa | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-cardapio-021.test.tsx` | Local (Vitest) | E17 | passou |
| C05 Ver a refeição na semana | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-021.test.tsx` | Local (Vitest) | E17 | passou |
| C06 Adicionar e tirar um item | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-cardapio-021.test.tsx` | Local (Vitest) | E17 | passou |
| C07 Aviso de restrição para quem come | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-cardapio-021.test.tsx` | Local (Vitest) | E17 | passou |
| C08 Cobertura do dia com vários itens | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-021.test.tsx` | Local (Vitest) | E17 | passou |
| C09 Registrar o planejado com vários itens | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-cardapio-021.test.tsx` | Local (Vitest) | E17 | passou |
| C11 Limite de itens | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-cardapio-021.test.tsx` | Local (Vitest) | E17 | passou |
| C12 Alimento sem refeição marcada | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-cardapio-021.test.tsx` | Local (Vitest) | E17 | passou |
| C13 Cardápio criado antes | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-021.test.tsx` | Local (Vitest) | E17 | passou |
| C01 Compor o almoço com alimentos da busca | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/30-refeicao-com-varios-alimentos.spec.mjs` | dev | E10 | passou |
| C02 Porção de partida | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/30-refeicao-com-varios-alimentos.spec.mjs` | dev | E10 | passou |
| C03 Quantidades de cada pessoa | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/30-refeicao-com-varios-alimentos.spec.mjs` | dev | E10 | passou |
| C04 Mudar um item só para uma pessoa | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/30-refeicao-com-varios-alimentos.spec.mjs` | dev | E10 | passou |
| C05 Ver a refeição na semana | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/30-refeicao-com-varios-alimentos.spec.mjs` | dev | E10 | passou |
| C06 Adicionar e tirar um item | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/30-refeicao-com-varios-alimentos.spec.mjs` | dev | E10 | passou |
| C07 Aviso de restrição para quem come | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/30-refeicao-com-varios-alimentos.spec.mjs` | dev | E10 | passou |
| C09 Registrar o planejado com vários itens | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/30-refeicao-com-varios-alimentos.spec.mjs` | dev | E10 | passou |
| C10 Lista de compras com alimentos avulsos | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/30-refeicao-com-varios-alimentos.spec.mjs` | dev | E10 | passou |
| C12 Alimento sem refeição marcada | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/30-refeicao-com-varios-alimentos.spec.mjs` | dev | E10 | passou |
| C01 Compor o almoço com alimentos da busca | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio021Test.kt` | Local (JVM, Gradle, nuvem) | E18 | passou |
| C02 Porção de partida | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliCardapio021Test.kt` | Local (JVM, Gradle, nuvem) | E18 | passou |
| C03 Quantidades de cada pessoa | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio021Test.kt` | Local (JVM, Gradle, nuvem) | E18 | passou |
| C04 Mudar um item só para uma pessoa | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio021Test.kt` | Local (JVM, Gradle, nuvem) | E18 | passou |
| C05 Ver a refeição na semana | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio021Test.kt` | Local (JVM, Gradle, nuvem) | E18 | passou |
| C06 Adicionar e tirar um item | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio021Test.kt` | Local (JVM, Gradle, nuvem) | E18 | passou |
| C07 Aviso de restrição para quem come | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio021Test.kt` | Local (JVM, Gradle, nuvem) | E18 | passou |
| C08 Cobertura do dia com vários itens | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio021Test.kt` | Local (JVM, Gradle, nuvem) | E18 | passou |
| C09 Registrar o planejado com vários itens | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliCardapio021Test.kt` | Local (JVM, Gradle, nuvem) | E18 | passou |
| C11 Limite de itens | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio021Test.kt` | Local (JVM, Gradle, nuvem) | E18 | passou |
| C12 Alimento sem refeição marcada | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliCardapio021Test.kt` | Local (JVM, Gradle, nuvem) | E18 | passou |
| C13 Cardápio criado antes | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio021Test.kt` | Local (JVM, Gradle, nuvem) | E18 | passou |
| C10 Lista de compras com alimentos avulsos | and | N/A | N/A — a soma é do serviço; a lista do Android mostra o que ele responde e não mudou | — | — | — |
| C01 Compor o almoço com alimentos da busca | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json` | Local (JVM, Gradle, nuvem) | E19 | passou |
| C02 Porção de partida | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json` | Local (JVM, Gradle, nuvem) | E19 | passou |
| C03 Quantidades de cada pessoa | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json` | Local (JVM, Gradle, nuvem) | E19 | passou |
| C04 Mudar um item só para uma pessoa | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json` | Local (JVM, Gradle, nuvem) | E19 | passou |
| C05 Ver a refeição na semana | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json` | Local (JVM, Gradle, nuvem) | E19 | passou |
| C07 Aviso de restrição para quem come | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json` | Local (JVM, Gradle, nuvem) | E19 | passou |
| C01 Compor o almoço com alimentos da busca | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/39-refeicao-com-varios-alimentos.yaml` | dev | E20 | passou |
| C02 Porção de partida | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/39-refeicao-com-varios-alimentos.yaml` | dev | E20 | passou |
| C03 Quantidades de cada pessoa | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/39-refeicao-com-varios-alimentos.yaml` | dev | E20 | passou |
| C04 Mudar um item só para uma pessoa | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/39-refeicao-com-varios-alimentos.yaml` | dev | E20 | passou |
| C05 Ver a refeição na semana | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/39-refeicao-com-varios-alimentos.yaml` | dev | E20 | passou |
| C06 Adicionar e tirar um item | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/39-refeicao-com-varios-alimentos.yaml` | dev | E20 | passou |
| C07 Aviso de restrição para quem come | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/39-refeicao-com-varios-alimentos.yaml` | dev | E20 | passou |
| C09 Registrar o planejado com vários itens | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/39-refeicao-com-varios-alimentos.yaml` | dev | E20 | passou |
| C10 Lista de compras com alimentos avulsos | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/39-refeicao-com-varios-alimentos.yaml` | dev | E20 | passou |
| C12 Alimento sem refeição marcada | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/39-refeicao-com-varios-alimentos.yaml` | dev | E20 | passou |
| C01 Compor o almoço com alimentos da busca | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliCardapio021Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C02 Porção de partida | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliCardapio021Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C03 Quantidades de cada pessoa | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio021Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C04 Mudar um item só para uma pessoa | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio021Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C05 Ver a refeição na semana | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio021Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C06 Adicionar e tirar um item | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliCardapio021Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C07 Aviso de restrição para quem come | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliCardapio021Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C08 Cobertura do dia com vários itens | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio021Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C09 Registrar o planejado com vários itens | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliCardapio021Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C11 Limite de itens | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliCardapio021Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C12 Alimento sem refeição marcada | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliCardapio021Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C13 Cardápio criado antes | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio021Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C10 Lista de compras com alimentos avulsos | ios | N/A | N/A — a soma é do serviço; a lista do iPhone mostra o que ele responde e não mudou | — | — | — |
| C01 Compor o almoço com alimentos da busca | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/39-refeicao-com-varios-alimentos.yaml` | dev | E25 | passou |
| C02 Porção de partida | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/39-refeicao-com-varios-alimentos.yaml` | dev | E25 | passou |
| C03 Quantidades de cada pessoa | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/39-refeicao-com-varios-alimentos.yaml` | dev | E25 | passou |
| C04 Mudar um item só para uma pessoa | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/39-refeicao-com-varios-alimentos.yaml` | dev | E25 | passou |
| C05 Ver a refeição na semana | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/39-refeicao-com-varios-alimentos.yaml` | dev | E25 | passou |
| C06 Adicionar e tirar um item | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/39-refeicao-com-varios-alimentos.yaml` | dev | E25 | passou |
| C07 Aviso de restrição para quem come | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/39-refeicao-com-varios-alimentos.yaml` | dev | E25 | passou |
| C09 Registrar o planejado com vários itens | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/39-refeicao-com-varios-alimentos.yaml` | dev | E25 | passou |
| C10 Lista de compras com alimentos avulsos | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/39-refeicao-com-varios-alimentos.yaml` | dev | E25 | passou |
| C12 Alimento sem refeição marcada | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/39-refeicao-com-varios-alimentos.yaml` | dev | E25 | passou |
| C14 Semana com 150 itens | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` | Local (Vitest) | E23 | passou |
| C14 Semana com 150 itens | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-021.test.tsx` | Local (Vitest) | E17 | passou |
| C14 Semana com 150 itens | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio021Test.kt` | Local (JVM, Gradle, nuvem) | E18 | passou |
| C15 Cardápio grande demais | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` | Local (Vitest) | E23 | passou |
| C15 Cardápio grande demais | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-021.test.tsx` | Local (Vitest) | E17 | passou |
| C15 Cardápio grande demais | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio021Test.kt` | Local (JVM, Gradle, nuvem) | E18 | passou |
| C14 Semana com 150 itens | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio021Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C15 Cardápio grande demais | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio021Tests.swift` | Local (swift test, macOS) | E24 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-31 | `59f41d00d` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1125; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2027-01-01 | `90ab1f90c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1133; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2027-01-01 | `604148bb9` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1133; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E4 | 2027-01-01 | `e6bb55d73` | Local (Vitest, nuvem) | passou | [PR 1133](https://github.com/titsch-guilherme/my-family-pal/pull/1133), correções da revisão (DIV-2701): `servico-alimentacao` command-side 533 e query-side 368; web-app foods 399 e menu 232, sem falha |
| E5 | 2027-01-01 | `7eaff4326` | dev (Playwright, web-app publicado de `044a74925`) | passou | [PR 1140](https://github.com/titsch-guilherme/my-family-pal/pull/1140): jornada web `30-refeicao-com-varios-alimentos`, 2 de 2. Na suíte completa anterior, no `79ede395d`, ela falhou por erro do roteiro (30 de 31; DEC-2702) |
| E6 | 2027-01-01 | `34b6f8ea5e` | Local (Vitest, nuvem) | passou | [PR 1148](https://github.com/titsch-guilherme/my-family-pal/pull/1148): suítes `web-app/foods` 420 e `web-app/menu` 239, sem falha, com os testes da RF-021 |
| E7 | 2027-01-01 | `781e09227` | dev (Playwright, web-app publicado de `c232c11a3`) | passou | [PR 1148](https://github.com/titsch-guilherme/my-family-pal/pull/1148): suíte E2E completa do 02, 31 de 31, com a jornada `30-refeicao-com-varios-alimentos` (encerra a DEC-2702) |
| E8 | 2027-01-01 | `5f9bcc08e2` | Local (Vitest, nuvem) | passou | [PR 1171](https://github.com/titsch-guilherme/my-family-pal/pull/1171): DIV-2677, DIV-2678 e DIV-2679 no web; suítes `web-app/menu` 249, `web-app/foods` 428 e `web-app/teclado` 70, sem falha |
| E9 | 2027-01-01 | `403fa965b4` | dev (Playwright, web-app publicado de `c60f6137cb`) | passou | [PR 1171](https://github.com/titsch-guilherme/my-family-pal/pull/1171): jornadas web 03, 04, 06, 22 e `30-refeicao-com-varios-alimentos`, 5 de 5, às 09:31 UTC. O publicado ainda não tinha as correções do PR 1171, que a E8 prova |
| E10 | 2027-01-01 | `25a9976743` | dev (Playwright, web-app publicado de `25a9976743`) | passou | [PR 1183](https://github.com/titsch-guilherme/my-family-pal/pull/1183): jornada web `30-refeicao-com-varios-alimentos`, às 12:31 UTC, com os PRs 1171 e 1179 publicados |
| E11 | 2027-01-01 | `a64e3ccf25` | Local (JVM, Gradle, nuvem) | passou | [PR 1169](https://github.com/titsch-guilherme/my-family-pal/pull/1169): suíte do app em dev, prod e mock, Lint e `verifyArchitecture` sem falha; capturas das telas em 95% ou mais |
| E12 | 2027-01-01 | `3e29a75425` | dev (Maestro, emulador Android) | passou | [PR 1169](https://github.com/titsch-guilherme/my-family-pal/pull/1169): jornada 02/39 do Android, às 15:10 UTC. O roteiro mudou depois só nos passos do iPhone |
| E13 | 2027-01-01 | `ef9789fa24` | Local (swift test, macOS) | passou | [PR 1158](https://github.com/titsch-guilherme/my-family-pal/pull/1158): suítes `Foods` 373, `Menu` 228, `Recipes` 76, `Core` 208, `Goals` 213 e `Workouts` 645, sem falha, na junção com o PR 1169 |
| E14 | 2027-01-01 | `78c3a6fa37` | dev (Maestro, simulador do iPhone, iOS 27.2) | passou | [PR 1158](https://github.com/titsch-guilherme/my-family-pal/pull/1158): jornada 02/39 do iPhone, às 15:31 UTC, com o mesmo código do app e o mesmo roteiro deste PR |
| E15 | 2027-01-01 | `70ee075b4f` | Local (JVM, Gradle, nuvem) | passou | [PR 1177](https://github.com/titsch-guilherme/my-family-pal/pull/1177): DIV-2677, DIV-2678 e DIV-2679 no Android; suíte completa do app Android: 5.369 testes, nenhuma falha |
| E16 | 2027-01-01 | `bb0939dfd8` | dev | passou | PR titsch-guilherme/my-family-pal#1177; jornada 02/39 do Android no emulador, com o app de dev desse commit |
| E17 | 2027-01-01 | `b6c75b37fa` | Local (Vitest, nuvem) | passou | [PR 1214](https://github.com/titsch-guilherme/my-family-pal/pull/1214), rodada r43: suítes `web-app/foods` 436, `web-app/menu` 256 e `web-app/recipes` 84, sem falha; capturas das telas mudadas refeitas |
| E18 | 2027-01-01 | `89fa57ef74` | Local (JVM, Gradle, nuvem) | passou | PR 1225; suíte do 02 inteira, 5.438 testes, 0 falhas |
| E19 | 2027-01-01 | `fd3deb00dd` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#1225; as 132 capturas das telas mudadas refeitas no Android e comparadas com o protótipo da r43, todas com 95% ou mais |
| E20 | 2027-01-01 | `89fa57ef74` | dev | passou | PR titsch-guilherme/my-family-pal#1225; jornada 02/39 do Android no emulador, com o app de dev desse commit |
| E21 | 2027-01-01 | `a561d53e58` | Local (swift test, macOS) | passou | [PR 1250](https://github.com/titsch-guilherme/my-family-pal/pull/1250): DIV-2677, DIV-2678 e DIV-2679 no iPhone; C14 e C15 não entram aqui; pacotes `Menu` 238, `Foods` 397, `Recipes` 76 e `Core` 208 do app-ios, sem falha; capturas do módulo 02 refeitas |
| E22 | 2027-01-01 | `14022bf267` | dev (Maestro, simulador do iPhone) | passou | [PR 1250](https://github.com/titsch-guilherme/my-family-pal/pull/1250); jornada 02/39, no lote com os outros dois PRs da alimentação no iPhone e o PR 1177; passou inteira na primeira vez |
| E23 | 2027-01-02 | `c6fc9b8591` | Local (Vitest, nuvem) | passou | [PR 1275](https://github.com/titsch-guilherme/my-family-pal/pull/1275): servico-alimentacao command-side 560 e query-side 370, sem falha |
| E24 | 2027-01-02 | `2bfa022f1b` | Local (swift test, macOS) | passou | [PR 1283](https://github.com/titsch-guilherme/my-family-pal/pull/1283): pacotes `Foods` 424, `Menu` 249, `Recipes` 76 e `Core` 224 do app-ios, sem falha; capturas do módulo 02 refeitas e comparadas |
| E25 | 2027-01-02 | `a54be7fdf0` | dev (Maestro, simulador do iPhone) | passou | [PR 1283](https://github.com/titsch-guilherme/my-family-pal/pull/1283); jornada 02/39, com o mesmo código do app; passou na primeira tentativa |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-31 | validação inicial | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E1 |
| V2 | 2027-01-01 | só ali, web: Contrato `codigo/contratos/nutrition/queries/PreviewMenuDay.v1.json` 16a54eb1→0ab27ad1 | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E4 |
| V3 | 2027-01-01 | só web: Tela `alimentacao/AdicionarAlimento` 5b8e8dd6→19c101e0 | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E6 |
| V4 | 2027-01-01 | só web: Tela `alimentacao/AdicionarAlimento` 19c101e0→cd615884; Tela `alimentacao/Cardapio` 6a365010→33c0b402 | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E8 |
| V5 | 2027-01-01 | só web: RF `RF-ALI-CARDAPIO-021` 93be24d0→f9e12317; Cenário `Semana com 150 itens` novo; Cenário `Cardápio grande demais` novo; RN `RN-ALI-CARDAPIO-026` 37bb0734→32114a40; Tela `alimentacao/AdicionarAlimento` cd615884→d2b144de; Tela `alimentacao/Cardapio` 33c0b402→7519d96c | C08, C11, C13, C14, C15 | C01: teste unitário refeito nesta execução e jornada E2E de dev ainda válida, porque a r43 não muda este passo (só os textos do limite da semana e o desenho da pergunta de restrição na busca); C02: teste unitário refeito nesta execução e jornada E2E de dev ainda válida, porque a r43 não muda este passo (só os textos do limite da semana e o desenho da pergunta de restrição na busca); C03: teste unitário refeito nesta execução e jornada E2E de dev ainda válida, porque a r43 não muda este passo (só os textos do limite da semana e o desenho da pergunta de restrição na busca); C04: teste unitário refeito nesta execução e jornada E2E de dev ainda válida, porque a r43 não muda este passo (só os textos do limite da semana e o desenho da pergunta de restrição na busca); C05: teste unitário refeito nesta execução e jornada E2E de dev ainda válida, porque a r43 não muda este passo (só os textos do limite da semana e o desenho da pergunta de restrição na busca); C06: teste unitário refeito nesta execução e jornada E2E de dev ainda válida, porque a r43 não muda este passo (só os textos do limite da semana e o desenho da pergunta de restrição na busca); C07: teste unitário refeito nesta execução e jornada E2E de dev ainda válida, porque a r43 não muda este passo (só os textos do limite da semana e o desenho da pergunta de restrição na busca); C09: teste unitário refeito nesta execução e jornada E2E de dev ainda válida, porque a r43 não muda este passo (só os textos do limite da semana e o desenho da pergunta de restrição na busca); C10: no web a tela mostra o que o serviço devolve, e este PR não muda o serviço nem esse passo; C12: teste unitário refeito nesta execução e jornada E2E de dev ainda válida, porque a r43 não muda este passo (só os textos do limite da semana e o desenho da pergunta de restrição na busca) | E17 |
| V6 | 2027-01-01 | só and: RF `RF-ALI-CARDAPIO-021` falta em ali, and, ios; Cenário `Semana com 150 itens` falta em ali, and, ios; Cenário `Cardápio grande demais` falta em ali, and, ios; RN `RN-ALI-CARDAPIO-026` falta em ali, and, ios; Tela `alimentacao/AdicionarAlimento` falta em and, ios; Tela `alimentacao/Cardapio` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C11, C12, C13, C14, C15 | C10: a soma é do serviço e este PR não muda a lista de compras no Android | E18 |
| V7 | 2027-01-01 | só ios: RF `RF-ALI-CARDAPIO-021` falta em ali, ios; Cenário `Semana com 150 itens` falta em ali, ios; Cenário `Cardápio grande demais` falta em ali, ios; RN `RN-ALI-CARDAPIO-026` falta em ali, ios; Tela `alimentacao/AdicionarAlimento` falta em ios; Tela `alimentacao/Cardapio` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C11, C12, C13 | C10: a soma é do serviço e a lista de compras do iPhone não muda neste PR; C14: NÃO validado no iPhone, adiado pela DEC-2605 até o PR da r43, que traz o teste e revalida; C15: NÃO validado no iPhone, adiado pela DEC-2605 até o PR da r43, que traz o teste e revalida | E21 |
| V8 | 2027-01-02 | só ali: RF `RF-ALI-CARDAPIO-021` falta em ali; Cenário `Semana com 150 itens` falta em ali; Cenário `Cardápio grande demais` falta em ali; RN `RN-ALI-CARDAPIO-026` falta em ali | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13, C14, C15 | — | E23 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
