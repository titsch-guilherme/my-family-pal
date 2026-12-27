---
id: VAL-RF-ALI-ALIMENTO-011
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario]
afeta: []
rf: RF-ALI-ALIMENTO-011
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-ALI-ALIMENTO-011 Alimento líquido em mililitros

Requisito: [RF-ALI-ALIMENTO-011](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-011--alimento-líquido-em-mililitros) · capacidade `catalogo-de-alimentos` · matriz: [RF-ALI-ALIMENTO-011](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-ALIMENTO-011` | `78351b9c17693b35` | — |
| Cenário | `Cadastrar em mL` | `eb12429fc8ca08e8` | — |
| Cenário | `Unidade imperial` | `f80883f0a885bbdb` | — |
| RN | `RN-ALI-ALIMENTO-013` | `02675badadaf9368` | — |
| Contrato | `codigo/contratos/nutrition/commands/CreateFood.v1.json` | `afa92dcbd8d74f05` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetFood.v1.json` | `b3d20e8dd70fddfa` | — |
| Tela | `alimentacao/AdicionarAlimento` | `c690642d80f89581` | — |
| Tela | `alimentacao/Alimentos` | `f586c877ac73d879` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | — |
| Componente | `Fab` | `721c3d9673ee8979` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MacroSplit` | `86205948271f3231` | — |
| Componente | `NavigationRail` | `1ef68b25fb714a8e` | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | — |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `893ee580fec3df97` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/01-registrar-no-diario` | `13ded2057ccde397` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-ALIMENTO-011` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Cadastrar em mL | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-011.test.ts` | Local (Vitest) | E1 | passou |
| C01 Cadastrar em mL | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento011Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Cadastrar em mL | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento011Tests.swift` | Local (swift test, macOS) | E13 | passou |
| C01 Cadastrar em mL | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-011.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Unidade imperial | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-011.test.ts` | Local (Vitest) | E1 | passou |
| C02 Unidade imperial | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento011UnidadesTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C02 Unidade imperial | and | unidade | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliAlimento011UnidadesTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C02 Unidade imperial | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliAlimento011MenuTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C02 Unidade imperial | and | screenshot (Roborazzi) | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/capturas/FoodsScreenshotTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C02 Unidade imperial | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento011UnidadesTests.swift` | Local (swift test, macOS) | E11 | passou |
| C02 Unidade imperial | ios | screenshot (iOS) | `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json` | Local (simulador iOS) | E11 | passou |
| C02 Unidade imperial | web | componente | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-011-unidades.test.tsx` | Local (Vitest) | E10 | passou |
| C02 Unidade imperial | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json` | Local (Chromium) | E5 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `eba8eb4e` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-20 | `ccbd4807` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#395; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E4 | 2026-12-25 | `43b99060` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#735; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E5 | 2026-12-25 | `9d090a20` | Local (Vitest e capturas do web, nuvem) | passou | PR titsch-guilherme/my-family-pal#742; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E6 | 2026-12-25 | `cf77dff3` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#747; campos que começam vazios (DIV-1958): foods 237, recipes 65, menu 112, teclado 16 |
| E7 | 2026-12-25 | `719c798e` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#747, correção da revisão: só o número digitado na unidade que mudou é limpo; foods 239, recipes 65, menu 112, teclado 16 |
| E8 | 2026-12-25 | `ac00bd08` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#755; Receitas, Cardápio e campos que começam vazios (DIV-1958); suíte do Android com 2.852 testes |
| E9 | 2026-12-25 | `fc03f00e` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#759; o limite de 10.000 vale para a quantidade guardada; foods 242, recipes 66, menu 112, teclado 16 |
| E10 | 2026-12-25 | `fa7af781` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#759, correção da revisão: a quantidade entra no campo sem separador de milhar; foods 242, recipes 67, menu 112, teclado 16 |
| E11 | 2026-12-25 | `241e7523f` | Local (swift test e simulador iOS) | passou | PR por tela do iPhone depois do PR titsch-guilherme/my-family-pal#402: oz e fl oz no iPhone (DIV-336, código do PR 402), foods 185 e captura `adicionar-alimento-liquido-imperial`; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E12 | 2026-12-25 | `c832f59f2` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#751; o limite de 10.000 vale para a quantidade guardada; pacote `Foods` do app-ios 192 de 192 |
| E13 | 2026-12-25 | `e373f1814` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#751; com a main depois dos PRs 752 e 756; pacote `Foods` do app-ios 198 de 198 |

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
