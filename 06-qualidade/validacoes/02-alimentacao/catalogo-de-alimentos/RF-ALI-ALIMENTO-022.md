---
id: VAL-RF-ALI-ALIMENTO-022
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario]
afeta: [codigo/apps/web-app, codigo/apps/app-android, codigo/apps/app-ios]
rf: RF-ALI-ALIMENTO-022
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-ALI-ALIMENTO-022 Escolher o ingrediente do alimento composto pelo código de barras

Requisito: [RF-ALI-ALIMENTO-022](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-022--escolher-o-ingrediente-do-alimento-composto-pelo-código-de-barras) · capacidade `catalogo-de-alimentos` · matriz: [RF-ALI-ALIMENTO-022](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-ALI-ALIMENTO-022` | `0f05fe0cddca2596` | E1 | — |
| Cenário | `Produto encontrado pela câmera` | `8de263bf89df2eac` | E1 | — |
| Cenário | `Código digitado` | `98188a8bafa3b748` | E1 | — |
| Cenário | `Código não encontrado` | `18f8ae37c74ab255` | E1 | — |
| Cenário | `Desistir do código` | `baef6af74f3d6f6a` | E1 | — |
| RN | `RN-ALI-ALIMENTO-024` | `f55152dc5df4f9b9` | E6, E7 | ios |
| Contrato | `codigo/contratos/nutrition/queries/GetFood.v1.json` | `26b293bf63b451fd` | E1 | — |
| Contrato | `codigo/contratos/nutrition/queries/LookupFoodByBarcode.v1.json` | `986eab8274f2b607` | E1 | — |
| Tela | `alimentacao/Alimentos` | `c19856513fe42a7e` | E1 | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E1 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 | — |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 | — |
| Componente | `Button` | `14619664fcc3d575` | E1 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E1 | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | E1 | — |
| Componente | `Fab` | `721c3d9673ee8979` | E1 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E1 | — |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | E1 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E1 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 | — |
| Componente | `MacroSplit` | `86205948271f3231` | E1 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | E1 | — |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` | E1 | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E1 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | E1 | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-ALIMENTO-022` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Produto encontrado pela câmera | web | N/A | N/A — o web não tem câmera: o código é digitado (ADR-0048, DEC-741), provado no C02 | — | — | — |
| C01 Produto encontrado pela câmera | and | mockado | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento022Test.kt` | Local (JVM, Gradle) | E7 | passou |
| C01 Produto encontrado pela câmera | ios | mockado | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento022Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C02 Código digitado | web | mockado | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-022.test.tsx` | Local (Vitest) | E6 | passou |
| C02 Código digitado | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/26-ingrediente-pelo-codigo-de-barras.spec.mjs` | dev | E3 | passou |
| C02 Código digitado | and | mockado | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento022Test.kt` | Local (JVM, Gradle) | E7 | passou |
| C02 Código digitado | ios | mockado | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento022Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C03 Código não encontrado | web | mockado | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-022.test.tsx` | Local (Vitest) | E6 | passou |
| C03 Código não encontrado | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/26-ingrediente-pelo-codigo-de-barras.spec.mjs` | dev | E3 | passou |
| C03 Código não encontrado | and | mockado | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento022Test.kt` | Local (JVM, Gradle) | E7 | passou |
| C03 Código não encontrado | and | mockado | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/IngredientBarcodeMockedTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C03 Código não encontrado | ios | mockado | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento022Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C04 Desistir do código | web | mockado | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-022.test.tsx` | Local (Vitest) | E6 | passou |
| C04 Desistir do código | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/26-ingrediente-pelo-codigo-de-barras.spec.mjs` | dev | E3 | passou |
| C04 Desistir do código | and | mockado | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento022Test.kt` | Local (JVM, Gradle) | E7 | passou |
| C04 Desistir do código | ios | mockado | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento022Tests.swift` | Local (swift test, macOS) | E5 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-26 | `0a44956de` | Local (Vitest) | passou | PR do web do RF-ALI-RECEITA-013 e do RF-ALI-ALIMENTO-022 (branch `claude/project-thread-hh46n3`); módulos `foods` (296 testes) e `recipes` (77) do web-app; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-26 | `03a755026` | Local (JVM, Gradle) | passou | PR do Android do RF-ALI-RECEITA-013 e do RF-ALI-ALIMENTO-022 (branch `claude/project-thread-hh46n3`); suítes de `core:navigation`, `feature:foods`, `feature:recipes` e `app` (mock e dev); a câmera é simulada nos testes |
| E3 | 2026-12-27 | `da3d306bf` | dev (Playwright, web-app publicado) | passou | Jornada web `26-ingrediente-pelo-codigo-de-barras`, da nuvem contra dev: C02, C03 e C04 |
| E4 | 2026-12-27 | `2eac6e441` | Local (swift test, macOS) | passou | PR do iPhone do RF-ALI-RECEITA-013 e do RF-ALI-ALIMENTO-022; suítes Core (132), Foods (271) e Recipes (68), num Mac; a câmera é simulada nos testes |
| E5 | 2026-12-27 | `485f4f6ca` | Local (swift test, macOS) | passou | suítes do iPhone na MMB: Core (159), Foods (271), Recipes (69), Menu (105) e 128 capturas, sem falha; a câmera é simulada nos testes; PR titsch-guilherme/my-family-pal#915 |
| E6 | 2026-12-31 | `8d71f5478f` | Local (Vitest e Chromium, nuvem) | passou | [PR 1096](https://github.com/titsch-guilherme/my-family-pal/pull/1096); web-app: foods 366, sem falha; o cadastro aberto pelo código não oferece "Pelos ingredientes" (r37) |
| E7 | 2026-12-31 | `3e432f0549` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#1114; suíte do Android inteira, na nuvem, sem falha; "Pelos ingredientes" sai do cadastro aberto pelo código de barras também a partir da receita (ALI-P-73) |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-26 | validação inicial | C01, C02, C03, C04 | — | E1 |
| V2 | 2026-12-26 | Tela `alimentacao/Alimentos` 1b4e5ba6→c1985651 | — | C01: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C02: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C03: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C04: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF | E1 |
| V3 | 2026-12-31 | só web: RN `RN-ALI-ALIMENTO-024` 888cfff0→f55152dc | C01 | C02: os testes do web rodaram de novo na E6, e a jornada contra dev só abre o cadastro pelo código com "Por porção do rótulo", sem tocar na opção que saiu; C03: os testes do web rodaram de novo na E6, e a jornada contra dev só abre o cadastro pelo código com "Por porção do rótulo", sem tocar na opção que saiu; C04: os testes do web rodaram de novo na E6, e a jornada contra dev só abre o cadastro pelo código com "Por porção do rótulo", sem tocar na opção que saiu | E6 |
| V4 | 2026-12-31 | só and: RN `RN-ALI-ALIMENTO-024` 888cfff0→f55152dc | C01, C02, C03, C04 | — | E7 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
