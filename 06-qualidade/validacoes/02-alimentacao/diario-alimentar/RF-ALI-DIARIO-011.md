---
id: VAL-RF-ALI-DIARIO-011
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario]
afeta: []
rf: RF-ALI-DIARIO-011
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-ALI-DIARIO-011 Diário de outro membro (adulto e dependente)

Requisito: [RF-ALI-DIARIO-011](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-011--diário-de-outro-membro-adulto-e-dependente) · capacidade `diario-alimentar` · matriz: [RF-ALI-DIARIO-011](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-DIARIO-011` | `508af9c60a0773c1` | — |
| Cenário | `Responsável registra para o dependente` | `6fd1c89ed709c5bc` | — |
| Cenário | `Adulto vê o diário de outro adulto` | `7eb8a7069bde2c72` | — |
| Cenário | `Dependente com conta vê só o próprio` | `31a74783b0c15da3` | — |
| Cenário | `Outro adulto da família` | `02b73c647b720968` | — |
| RN | `RN-ALI-DIARIO-008` | `69dc342ec75898be` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` | `e06243270f6424b9` | — |
| Tela | `alimentacao/Diario` | `c656e297b6f462f2` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EnergySummary` | `78a26a322201cfa5` | — |
| Componente | `Fab` | `721c3d9673ee8979` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MacroSplit` | `86205948271f3231` | — |
| Componente | `MealLog` | `576660c6f405db86` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `d93df14393e5f570` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/01-registrar-no-diario` | `13ded2057ccde397` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-DIARIO-011` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Responsável registra para o dependente | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-011.test.ts` | Local (Vitest) | E1 | passou |
| C01 Responsável registra para o dependente | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario011AddTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Responsável registra para o dependente | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario011AddTests.swift` | Local (swift test, macOS) | E2 | passou |
| C01 Responsável registra para o dependente | ios | unidade (quem registrou) | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/WhoLeftTheFamilyTests.swift` | Local (swift test, macOS) | E5 | passou |
| C01 Responsável registra para o dependente | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-011.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Adulto vê o diário de outro adulto | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-011.test.ts` | Local (Vitest) | E1 | passou |
| C02 Adulto vê o diário de outro adulto | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario011Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Adulto vê o diário de outro adulto | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario011Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C02 Adulto vê o diário de outro adulto | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-011.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Dependente com conta vê só o próprio | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-011.test.ts` | Local (Vitest) | E1 | passou |
| C03 Dependente com conta vê só o próprio | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario011DependentTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C03 Dependente com conta vê só o próprio | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario011Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C03 Dependente com conta vê só o próprio | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-011.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Outro adulto da família | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-011.test.ts` | Local (Vitest) | E1 | passou |
| C04 Outro adulto da família | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario011Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C04 Outro adulto da família | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario011Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C04 Outro adulto da família | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-011.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Responsável registra para o dependente | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/Div2123MemberListTests.swift` | Local (swift test, macOS) | E3 | passou |
| C03 Dependente com conta vê só o próprio | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/Div2123MemberListTests.swift` | Local (swift test, macOS) | E3 | passou |
| C04 Outro adulto da família | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/Div2123MemberListTests.swift` | Local (swift test, macOS) | E3 | passou |
| C01 Responsável registra para o dependente | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/MemberLeftWithScreenOpenTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C01 Responsável registra para o dependente | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/MembersNotReadTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C01 Responsável registra para o dependente | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario011Test.kt` | Local (JVM, Gradle) | E4 | passou |
| C04 Outro adulto da família | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/WhoLeftTheFamilyTest.kt` | Local (JVM, Gradle) | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-26 | `7c3d82465` | Local (swift test, macOS) | passou | branch `local/alimentos-729`, PR a abrir; a lista de membros que não carrega (DIV-2123): Foods 239 |
| E4 | 2026-12-27 | `3eab62add` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#942; Android unit-jvm do 02: 3642 testes, nenhuma falha |
| E5 | 2026-12-26 | `2a8a8feae` | Local (swift test, macOS) | passou | branch `local/saida-da-conta`, PR a abrir; o diário diz quem registrou (DIV-1996); Foods 206 testes |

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
