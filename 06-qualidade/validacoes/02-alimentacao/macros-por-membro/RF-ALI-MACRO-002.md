---
id: VAL-RF-ALI-MACRO-002
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario]
afeta: []
rf: RF-ALI-MACRO-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-ALI-MACRO-002 Definir a meta de macros de um dependente

Requisito: [RF-ALI-MACRO-002](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario/README.md#rf-ali-macro-002--definir-a-meta-de-macros-de-um-dependente) · capacidade `macros-por-membro` · matriz: [RF-ALI-MACRO-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-MACRO-002` | `01d2f4d1caea0c67` | — |
| Cenário | `Responsável define a meta` | `60d04d7e3026e89c` | — |
| Cenário | `Outro adulto da família` | `e9ea1ffbb912a272` | — |
| Cenário | `Dependente com conta vinculada` | `b7fee9e7dde8980b` | — |
| RN | `RN-ALI-MACRO-001` | `b0162e6faaf278dd` | — |
| RN | `RN-ALI-MACRO-002` | `fc63a96c93ce5d56` | — |
| RN | `RN-ALI-MACRO-003` | `99e072aa8f789c9b` | — |
| RN | `RN-ALI-MACRO-004` | `b4d3843b8172995b` | — |
| Contrato | `codigo/contratos/nutrition/commands/SetMemberMacroTargets.v1.json` | `b1c6ed0f0d3cc5ba` | — |
| Tela | `alimentacao/MetaNutricional` | `e807c5f860c0e0c5` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MacroSplit` | `86205948271f3231` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/03-meta-restricoes-e-catalogo` | `87786323bf578564` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-MACRO-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Responsável define a meta | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-macro-002.test.ts` | Local (Vitest) | E1 | passou |
| C01 Responsável define a meta | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro002Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Responsável define a meta | and | unidade (corpo do SetMemberMacroTargets contra o schema do contrato) | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/HttpFoodsGatewayTargetsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Responsável define a meta | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro002Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C01 Responsável define a meta | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Outro adulto da família | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-macro-002.test.ts` | Local (Vitest) | E1 | passou |
| C02 Outro adulto da família | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro002Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Outro adulto da família | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro002Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C02 Outro adulto da família | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Dependente com conta vinculada | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-macro-002.test.ts` | Local (Vitest) | E1 | passou |
| C03 Dependente com conta vinculada | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro002DependentTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C03 Dependente com conta vinculada | and | screenshot (Roborazzi, captura `meta-nutricional-dependente` do roteiro) | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/capturas/FoodsScreenshotTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C03 Dependente com conta vinculada | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro002Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C03 Dependente com conta vinculada | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Responsável define a meta | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/Div2123MemberListTests.swift` | Local (swift test, macOS) | E4 | passou |
| C02 Outro adulto da família | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/Div2123MemberListTests.swift` | Local (swift test, macOS) | E4 | passou |
| C01 Responsável define a meta | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/MemberLeftWithScreenOpenTest.kt` | Local (JVM, Gradle) | E5 | passou |
| C01 Responsável define a meta | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/MembersNotReadTest.kt` | Local (JVM, Gradle) | E5 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-24 | `afed4fe8` | Local (JVM, Gradle) | passou | branch `claude/meta-em-gramas-android-u09xzi` (meta em gramas com `mode`, achado 5 da revisão do PR 467); suíte `app-android/unit-jvm` e capturas da meta |
| E4 | 2026-12-26 | `7c3d82465` | Local (swift test, macOS) | passou | branch `local/alimentos-729`, PR a abrir; a lista de membros que não carrega (DIV-2123): Foods 239 |
| E5 | 2026-12-27 | `3eab62add` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#942; Android unit-jvm do 02: 3642 testes, nenhuma falha |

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
