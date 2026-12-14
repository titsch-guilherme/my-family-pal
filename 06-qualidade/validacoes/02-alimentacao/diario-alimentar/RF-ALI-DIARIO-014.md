---
id: VAL-RF-ALI-DIARIO-014
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario]
afeta: []
rf: RF-ALI-DIARIO-014
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-ALI-DIARIO-014 Resumo do dia: consumido, restante e por macro

Requisito: [RF-ALI-DIARIO-014](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-014--resumo-do-dia-consumido-restante-e-por-macro) · capacidade `diario-alimentar` · matriz: [RF-ALI-DIARIO-014](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-DIARIO-014` | `26c73ee6f4f0236d` | — |
| Cenário | `Resumo com meta` | `64e87330fff388cb` | — |
| Cenário | `Ajustar a meta pelo resumo` | `149227836ec2dfc0` | — |
| Cenário | `Acima da meta` | `75578dff610d3109` | — |
| Cenário | `Sem meta` | `b520b8dd9feed070` | — |
| Cenário | `Resumo compacto ao adicionar` | `bcc5b7961d7bc1da` | — |
| RN | `RN-ALI-DIARIO-015` | `b8319e449e1ccee2` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-DIARIO-014` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Resumo com meta | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-014.test.ts` | Local (Vitest) | E1 | passou |
| C01 Resumo com meta | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario014Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Resumo com meta | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario014Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C01 Resumo com meta | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-014.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Ajustar a meta pelo resumo | ali | — | N/A — cenário de tela, sem command nem consulta própria no serviço (DEC-117) | — | — | — |
| C02 Ajustar a meta pelo resumo | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario014Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Ajustar a meta pelo resumo | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario014Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C02 Ajustar a meta pelo resumo | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-014.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Acima da meta | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-014.test.ts` | Local (Vitest) | E1 | passou |
| C03 Acima da meta | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario014Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C03 Acima da meta | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario014Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C03 Acima da meta | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-014.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Sem meta | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-014.test.ts` | Local (Vitest) | E1 | passou |
| C04 Sem meta | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario014Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C04 Sem meta | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario014Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C04 Sem meta | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-014.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Resumo compacto ao adicionar | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-014.test.ts` | Local (Vitest) | E1 | passou |
| C05 Resumo compacto ao adicionar | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario014AddTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C05 Resumo compacto ao adicionar | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario014AddTests.swift` | Local (swift test, macOS) | E2 | passou |
| C05 Resumo compacto ao adicionar | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-014.test.tsx` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |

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
