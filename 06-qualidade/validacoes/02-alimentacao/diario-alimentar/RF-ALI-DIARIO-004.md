---
id: VAL-RF-ALI-DIARIO-004
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario]
afeta: []
rf: RF-ALI-DIARIO-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-27
---

# Validação — RF-ALI-DIARIO-004 Registrar pelo leitor de código de barras

Requisito: [RF-ALI-DIARIO-004](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-004--registrar-pelo-leitor-de-código-de-barras) · capacidade `diario-alimentar` · matriz: [RF-ALI-DIARIO-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-DIARIO-004` | `2688a89095b4f7c3` | — |
| Cenário | `Produto encontrado` | `e829c6a727694cac` | — |
| Cenário | `Pouca luz` | `50ff1f605af924bd` | — |
| Cenário | `Digitar o código` | `07241286dadcf001` | — |
| Cenário | `Produto não encontrado` | `8d18023ffb02a813` | — |
| Cenário | `Dependente com conta` | `a27ba0fb73edd3fa` | — |
| RN | `RN-ALI-DIARIO-006` | `ba91b933545abcdf` | — |
| Contrato | `codigo/contratos/nutrition/commands/LogFood.v1.json` | `f8bab0cf0a46df0a` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-DIARIO-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Produto encontrado | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario004Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Produto encontrado | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario004Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C02 Pouca luz | ali | — | N/A — cenário de tela, sem command nem consulta própria no serviço (DEC-117) | — | — | — |
| C02 Pouca luz | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario004Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Pouca luz | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario004Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C02 Pouca luz | web | — | N/A — o web não lê pela câmera (ADR-0048): "Código de barras" abre "Digitar o código", coberto pelos outros casos (DEC-741) | — | — | — |
| C03 Digitar o código | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario004Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Digitar o código | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario004Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C04 Produto não encontrado | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario004Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C04 Produto não encontrado | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario004Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C05 Dependente com conta | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario004Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C05 Dependente com conta | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario004Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C01 Produto encontrado | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-004.test.ts` | Local (Vitest) | E2 | passou |
| C01 Produto encontrado | web | — | N/A — o web não lê pela câmera (ADR-0048): "Código de barras" abre "Digitar o código", coberto pelos outros casos (DEC-741) | — | — | — |
| C03 Digitar o código | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-004.test.ts` | Local (Vitest) | E2 | passou |
| C04 Produto não encontrado | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-004.test.ts` | Local (Vitest) | E2 | passou |
| C05 Dependente com conta | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-004.test.ts` | Local (Vitest) | E2 | passou |
| C03 Digitar o código | web | mockado | `codigo/apps/web-app/modules/foods/tests/rf-ali-codigo-de-barras.test.tsx` | Local (Vitest) | E3 | passou |
| C04 Produto não encontrado | web | mockado | `codigo/apps/web-app/modules/foods/tests/rf-ali-codigo-de-barras.test.tsx` | Local (Vitest) | E3 | passou |
| C05 Dependente com conta | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-codigo-de-barras.test.tsx` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `d1d4c9c3` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-18 | `7f3eb4881` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#320; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E4 | 2026-12-27 | `485f4f6ca` | Local (swift test, macOS) | passou | suítes do iPhone na MMB: Core (159), Foods (271), Recipes (69), Menu (105) e 128 capturas, sem falha; a câmera é simulada nos testes; PR titsch-guilherme/my-family-pal#915; a lanterna, depois de oferecida no escuro, continua na tela, como no Android; as jornadas 02/11 e 02/16 passaram contra dev no simulador, no mesmo SHA |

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
