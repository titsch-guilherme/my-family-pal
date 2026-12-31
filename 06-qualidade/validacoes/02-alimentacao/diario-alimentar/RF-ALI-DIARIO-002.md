---
id: VAL-RF-ALI-DIARIO-002
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario]
afeta: []
rf: RF-ALI-DIARIO-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-ALI-DIARIO-002 Navegar entre dias (passado e planejado no futuro)

Requisito: [RF-ALI-DIARIO-002](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-002--navegar-entre-dias) · capacidade `diario-alimentar` · matriz: [RF-ALI-DIARIO-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-DIARIO-002` | `e89cdd1cad1f0a8f` | — |
| Cenário | `Dia anterior pelas setas` | `b533693a430aeb43` | — |
| Cenário | `Escolher a data no calendário` | `d9f07c5c649c6622` | — |
| Cenário | `Dia futuro mostra o planejado` | `4eeba58468a9e017` | — |
| Cenário | `Planejado não conta como consumido` | `ed47ef33242abfd0` | — |
| Cenário | `Dia futuro sem cardápio` | `57d45a074726bd23` | — |
| RN | `RN-ALI-DIARIO-005` | `0cba670afed05480` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-DIARIO-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Dia anterior pelas setas | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-002.test.ts` | Local (Vitest) | E1 | passou |
| C01 Dia anterior pelas setas | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario002Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Dia anterior pelas setas | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario002Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C01 Dia anterior pelas setas | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-002.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Escolher a data no calendário | ali | — | N/A — cenário de tela, sem command nem consulta própria no serviço (DEC-117) | — | — | — |
| C02 Escolher a data no calendário | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario002Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Escolher a data no calendário | and | screenshot (Roborazzi) | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/capturas/FoodsScreenshotTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Escolher a data no calendário | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario002Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C02 Escolher a data no calendário | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-002.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Dia futuro mostra o planejado | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-002.test.ts` | Local (Vitest) | E1 | passou |
| C03 Dia futuro mostra o planejado | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario002Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C03 Dia futuro mostra o planejado | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario002Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C03 Dia futuro mostra o planejado | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-002.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Planejado não conta como consumido | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-002.test.ts` | Local (Vitest) | E1 | passou |
| C04 Planejado não conta como consumido | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario002Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C04 Planejado não conta como consumido | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario002Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C04 Planejado não conta como consumido | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-002.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Dia futuro sem cardápio | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-002.test.ts` | Local (Vitest) | E1 | passou |
| C05 Dia futuro sem cardápio | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario002Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C05 Dia futuro sem cardápio | and | screenshot (Roborazzi) | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/capturas/FoodsScreenshotTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C05 Dia futuro sem cardápio | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario002Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C05 Dia futuro sem cardápio | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-002.test.tsx` | Local (Vitest) | E2 | passou |
| C06 Deslizar para mudar o dia (decidido em 2026-12-16, DEC-526) | ali | — | N/A — cenário de tela, sem command nem consulta própria no serviço (DEC-117) | — | — | — |
| C06 Deslizar para mudar o dia (decidido em 2026-12-16, DEC-526) | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario002Test.kt` | Local (JVM, Gradle) | E4 | passou |
| C06 Deslizar para mudar o dia (decidido em 2026-12-16, DEC-526) | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario002Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C06 Deslizar para mudar o dia (decidido em 2026-12-16, DEC-526) | web | N/A | N/A — o gesto é só dos apps (tabela de casos de teste); no web, as setas e a data mudam o dia | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-23 | `f66b9ae04` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#402; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E4 | 2026-12-25 | `e8b8f550` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#739; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E5 | 2026-12-31 | `98ddc0b6c1` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 1062](https://github.com/titsch-guilherme/my-family-pal/pull/1062); Foods 321 em `aca6b3becc`, mesmo código do módulo, Core 206 e capturas do 02 163; o gesto passou para o Core (DIV-2445); jornadas contra dev 02/13 e 02/23, e 02/03 em `6f20f7f447`, de primeira |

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
