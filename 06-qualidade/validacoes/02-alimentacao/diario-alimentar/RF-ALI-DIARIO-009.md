---
id: VAL-RF-ALI-DIARIO-009
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario]
afeta: []
rf: RF-ALI-DIARIO-009
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-ALI-DIARIO-009 Favoritos e recentes

Requisito: [RF-ALI-DIARIO-009](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-009--favoritos-e-recentes) · capacidade `diario-alimentar` · matriz: [RF-ALI-DIARIO-009](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-DIARIO-009` | `a6fc06c5510a81ee` | — |
| Cenário | `Marcar favorito` | `7a590d35e0428146` | — |
| Cenário | `Recentes` | `d9117f7737976bd5` | — |
| Cenário | `Favoritos são de cada membro` | `de9b5c9829672129` | — |
| RN | `RN-ALI-DIARIO-009` | `6d6432ca2b473800` | — |
| Contrato | `codigo/contratos/nutrition/events/FavoriteItemSet.v1.json` | `28cb4bc81ca75576` | — |
| Contrato | `codigo/contratos/nutrition/queries/ListRecentAndFavoriteItems.v1.json` | `d3b8888e6294401e` | — |
| Contrato | `codigo/contratos/nutrition/commands/SetFavoriteItem.v1.json` | `cc22a05affe52693` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-DIARIO-009` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Marcar favorito | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-009.test.ts` | Local (Vitest) | E1 | passou |
| C01 Marcar favorito | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario009Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Marcar favorito | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario009Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C01 Marcar favorito | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-009.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Recentes | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-009.test.ts` | Local (Vitest) | E1 | passou |
| C02 Recentes | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario009Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Recentes | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario009Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C02 Recentes | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-009.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Favoritos são de cada membro | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-009.test.ts` | Local (Vitest) | E1 | passou |
| C03 Favoritos são de cada membro | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario009Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C03 Favoritos são de cada membro | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario009Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C03 Favoritos são de cada membro | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-009.test.tsx` | Local (Vitest) | E2 | passou |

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
