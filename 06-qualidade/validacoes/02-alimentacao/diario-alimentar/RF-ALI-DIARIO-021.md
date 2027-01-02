---
id: VAL-RF-ALI-DIARIO-021
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario]
afeta: [web-app, app-android, app-ios]
rf: RF-ALI-DIARIO-021
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-ALI-DIARIO-021 Registrar mesmo saindo da tela

Requisito: [RF-ALI-DIARIO-021](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-021--registrar-mesmo-saindo-da-tela) · capacidade `diario-alimentar` · matriz: [RF-ALI-DIARIO-021](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-DIARIO-021` | `5ed719ab28477934` | E1 |
| Cenário | `Sair enquanto o app ainda lê` | `0a4fed4a52d48867` | E1 |
| Cenário | `Sair, e o item tem restrição` | `df1c3ee022e96e46` | E1 |
| Cenário | `Sair, e não dá para gravar` | `b710b1447bbad3ab` | E1 |
| Cenário | `Sair com vários itens escolhidos` | `ef070a366ea08344` | E1 |
| Cenário | `Sair de "Comi o planejado"` | `be048c78239573c8` | E6 |
| Contrato | `codigo/contratos/nutrition/commands/LogFood.v1.json` | `ddd1516de917d442` | E1 |
| Tela | `alimentacao/AdicionarAlimento` | `d2b144de48dae01b` | E6 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E1 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E1 |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | E1 |
| Componente | `Field` | `d52ff7b13a7cc200` | E1 |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | E1 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 |
| Componente | `MacroSplit` | `86205948271f3231` | E1 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | E1 |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` | E1 |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 |
| Componente | `Slider` | `6680928fe2752492` | E1 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E1 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |
| Fluxo | `alimentacao/01-registrar-no-diario` | `ba3dc3de008adc85` | E5 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-DIARIO-021` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Sair enquanto o app ainda lê | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-021.test.tsx` | Local (Vitest) | E5 | passou |
| C02 Sair, e o item tem restrição | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-021.test.tsx` | Local (Vitest) | E5 | passou |
| C03 Sair, e não dá para gravar | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-021.test.tsx` | Local (Vitest) | E5 | passou |
| C04 Sair com vários itens escolhidos | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-021.test.tsx` | Local (Vitest) | E5 | passou |
| C01 Sair enquanto o app ainda lê | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario021Test.kt` | Local (JVM, Gradle, nuvem) | E6 | passou |
| C02 Sair, e o item tem restrição | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario021Test.kt` | Local (JVM, Gradle, nuvem) | E6 | passou |
| C03 Sair, e não dá para gravar | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario021Test.kt` | Local (JVM, Gradle, nuvem) | E6 | passou |
| C04 Sair com vários itens escolhidos | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario021Test.kt` | Local (JVM, Gradle, nuvem) | E6 | passou |
| C05 Sair de "Comi o planejado" | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-021.test.tsx` | Local (Vitest) | E5 | passou |
| C01 Sair enquanto o app ainda lê | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario021Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C02 Sair, e o item tem restrição | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario021Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C03 Sair, e não dá para gravar | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario021Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C04 Sair com vários itens escolhidos | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario021Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C05 Sair de "Comi o planejado" | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario021Test.kt` | Local (JVM, Gradle, nuvem) | E6 | passou |
| C05 Sair de "Comi o planejado" | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario021Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C05 Sair de "Comi o planejado" | ios | mockado (XCUITest, adaptadores em memória) | `codigo/apps/app-ios/MyFamilyPalMockUITests/KeyboardAndSheetUITests.swift` | Local (simulador do iPhone) | E8 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2027-01-01 | `0994f4d90` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#1141: suíte `web-app/foods`, 407 de 407, com `rf-ali-diario-021` |
| E2 | 2027-01-01 | `bfeea7cc5` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#1141: suíte `web-app/foods`, 413 de 413, depois da primeira revisão |
| E3 | 2027-01-01 | `40898e5aa4` | Local (JVM, Gradle, nuvem) | passou | PR do `RF-ALI-DIARIO-021` no Android: suíte do app em dev, prod e mock, Lint e `verifyArchitecture` sem falha |
| E4 | 2027-01-01 | `70ee075b4f` | Local (JVM, Gradle, nuvem) | passou | [PR 1177](https://github.com/titsch-guilherme/my-family-pal/pull/1177): junção final, com os casos do app em segundo plano, pausado e girado; suíte completa do app Android: 5.369 testes, nenhuma falha |
| E5 | 2027-01-01 | `b6c75b37fa` | Local (Vitest, nuvem) | passou | [PR 1214](https://github.com/titsch-guilherme/my-family-pal/pull/1214), rodada r43: suítes `web-app/foods` 436, `web-app/menu` 256 e `web-app/recipes` 84, sem falha; capturas das telas mudadas refeitas |
| E6 | 2027-01-01 | `89fa57ef74` | Local (JVM, Gradle, nuvem) | passou | PR 1225; suíte do 02 inteira, 5.438 testes, 0 falhas |
| E7 | 2027-01-01 | `74f82ab3f3` | Local (swift test, macOS) | passou | [PR 1210](https://github.com/titsch-guilherme/my-family-pal/pull/1210); anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E8 | 2027-01-02 | `745510e747` | Local (swift test, macOS); simulador do iPhone | passou | [PR 1283](https://github.com/titsch-guilherme/my-family-pal/pull/1283): pacotes `Foods` 424, `Menu` 249, `Recipes` 76 e `Core` 224 do app-ios, sem falha; capturas do módulo 02 refeitas e comparadas. Teste de interface `endsInAnotherSection` no simulador: fechar a folha durante a conferência, trocar de seção e ver um aviso por vez |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2027-01-01 | validação inicial | C01, C02, C03, C04 | — | E1 |
| V2 | 2027-01-01 | Tela `alimentacao/AdicionarAlimento` novo; Componente `ActionDock` novo; Componente `Banner` novo; Componente `Button` novo; Componente `Chip` novo; Componente `EmptyState` novo; Componente `EnergySummaryCompact` novo; Componente `Field` novo; Componente `FoodItem` novo; Componente `IconButton` novo; Componente `ListItem` novo; Componente `MacroSplit` novo; Componente `NavigationRail` novo; Componente `NutritionFacts` novo; Componente `ScannerFrame` novo; Componente `Sheet` novo; Componente `Slider` novo; Componente `Snackbar` novo; Componente `TopBar` novo | C01, C02, C03, C04 | — | E1 |
| V3 | 2027-01-01 | só and: Tela `alimentacao/AdicionarAlimento` 19c101e0→cd615884; Fluxo `alimentacao/01-registrar-no-diario` novo | C01, C02, C03, C04 | — | E4 |
| V4 | 2027-01-01 | só web: Cenário `Sair de "Comi o planejado"` novo; Tela `alimentacao/AdicionarAlimento` cd615884→d2b144de; Fluxo `alimentacao/01-registrar-no-diario` falta em web | C01, C02, C03, C04, C05 | — | E5 |
| V5 | 2027-01-01 | só and: Cenário `Sair de "Comi o planejado"` falta em and; Tela `alimentacao/AdicionarAlimento` falta em and | C01, C02, C03, C04, C05 | — | E6 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
