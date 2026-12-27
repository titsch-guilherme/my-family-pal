---
id: VAL-RF-ALI-ALIMENTO-002
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario]
afeta: []
rf: RF-ALI-ALIMENTO-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-27
---

# Validação — RF-ALI-ALIMENTO-002 Buscar alimento por código de barras

Requisito: [RF-ALI-ALIMENTO-002](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-002--buscar-alimento-por-código-de-barras) · capacidade `catalogo-de-alimentos` · matriz: [RF-ALI-ALIMENTO-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-ALIMENTO-002` | `353e8daf0e55e2da` | — |
| Cenário | `Produto encontrado pela câmera` | `82494969c1b8851f` | — |
| Cenário | `Código digitado` | `06af8b3c8bbe8c03` | — |
| Cenário | `Acesso à câmera negado` | `78826813aea19329` | — |
| Cenário | `Código inválido` | `5068e1b24567a326` | — |
| RN | `RN-ALI-ALIMENTO-006` | `a1cfa03a409bf44f` | — |
| RN | `RN-ALI-ALIMENTO-008` | `947745bb1e41f6d5` | — |
| RN | `RN-ALI-ALIMENTO-012` | `e28eee5fdee080a2` | — |
| Contrato | `codigo/contratos/nutrition/queries/LookupFoodByBarcode.v1.json` | `92e08ab374cf4bc5` | — |
| Tela | `alimentacao/AdicionarAlimento` | `c690642d80f89581` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MacroSplit` | `86205948271f3231` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | — |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` | — |
| Componente | `Sheet` | `d93df14393e5f570` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/01-registrar-no-diario` | `13ded2057ccde397` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-ALIMENTO-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Produto encontrado pela câmera | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-002.test.ts` | Local (Vitest) | E1 | passou |
| C01 Produto encontrado pela câmera | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento002Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C01 Produto encontrado pela câmera | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento002Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C01 Produto encontrado pela câmera | web | — | N/A — o web não lê pela câmera (ADR-0048): "Código de barras" abre "Digitar o código", coberto pelos outros casos (DEC-741) | — | — | — |
| C01 Produto encontrado pela câmera | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/LateBarcodeAnswerTests.swift` | Local (swift test, macOS) | E7 | passou |
| C02 Código digitado | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-002.test.ts` | Local (Vitest) | E1 | passou |
| C02 Código digitado | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento002Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C02 Código digitado | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento002Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C03 Acesso à câmera negado | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-002.test.ts` | Local (Vitest) | E1 | passou |
| C03 Acesso à câmera negado | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento002Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C03 Acesso à câmera negado | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento002Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C03 Acesso à câmera negado | web | — | N/A — o web não lê pela câmera (ADR-0048): "Código de barras" abre "Digitar o código", coberto pelos outros casos (DEC-741) | — | — | — |
| C04 Código inválido | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-002.test.ts` | Local (Vitest) | E1 | passou |
| C04 Código inválido | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento002Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C04 Código inválido | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento002Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C02 Código digitado | web | mockado | `codigo/apps/web-app/modules/foods/tests/rf-ali-codigo-de-barras.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Código digitado | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/LateBarcodeAnswerTests.swift` | Local (swift test, macOS) | E7 | passou |
| C04 Código inválido | web | mockado | `codigo/apps/web-app/modules/foods/tests/rf-ali-codigo-de-barras.test.tsx` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-18 | `7f3eb4881` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#320; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E4 | 2026-12-26 | `1f65f17f7` | Local (JVM, Gradle) | passou | DIV-2222: resposta que chega depois de "Voltar" é ignorada; PR do Android da DIV-2222; suítes de `feature:foods` e do app mock, na nuvem (branch `claude/project-thread-hh46n3`) |
| E5 | 2026-12-26 | `b2502e634` | Local (JVM, Gradle) | passou | DIV-2222, correção da revisão do PR titsch-guilherme/my-family-pal#898: a câmera que lê o código de novo não reabre "Quanto?"; suíte JVM do Android inteira, na nuvem |
| E6 | 2026-12-27 | `2eac6e441` | Local (swift test, macOS) | passou | DIV-2222 no iPhone, nos dois leitores: resposta que chega depois de "Voltar" é ignorada, e o código lido de novo durante a busca não é buscado outra vez; PR do iPhone do RF-ALI-RECEITA-013; suítes Core (132), Foods (271) e Recipes (68), num Mac; a câmera é simulada nos testes |
| E7 | 2026-12-27 | `485f4f6ca` | Local (swift test, macOS) | passou | suítes do iPhone na MMB: Core (159), Foods (271), Recipes (69), Menu (105) e 128 capturas, sem falha; a câmera é simulada nos testes; PR titsch-guilherme/my-family-pal#915; a jornada 02/11 passou contra dev no simulador, no mesmo SHA, na segunda tentativa |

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
