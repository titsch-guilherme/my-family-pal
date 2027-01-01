---
id: VAL-RF-ALI-RESTRICAO-005
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/historias-de-usuario]
afeta: []
rf: RF-ALI-RESTRICAO-005
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-ALI-RESTRICAO-005 Avisos de restrição no alimento, na receita e no diário

Requisito: [RF-ALI-RESTRICAO-005](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/historias-de-usuario/README.md#rf-ali-restricao-005--avisos-de-restrição-no-alimento-na-receita-e-no-diário) · capacidade `preferencias-e-restricoes` · matriz: [RF-ALI-RESTRICAO-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-RESTRICAO-005` | `7c8223d094816b53` | — |
| Cenário | `Detalhe do alimento` | `866fbd3642d94858` | — |
| Cenário | `Receita` | `5e7e63b011515a90` | — |
| Cenário | `Alimento sem informação` | `8b9c9ae1e1b8219e` | — |
| RN | `RN-ALI-RESTRICAO-003` | `e32d3dc0a386967a` | — |
| RN | `RN-ALI-RESTRICAO-006` | `d853da11709ec804` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetDietaryRestrictions.v1.json` | `7f323bbd548ddbb0` | — |
| Tela | `alimentacao/AdicionarAlimento` | `c690642d80f89581` | — |
| Tela | `alimentacao/Diario` | `c656e297b6f462f2` | — |
| Tela | `alimentacao/Receitas` | `ad599d63540f9a21` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `EnergySummary` | `78a26a322201cfa5` | — |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | — |
| Componente | `Fab` | `721c3d9673ee8979` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MacroSplit` | `86205948271f3231` | — |
| Componente | `MealLog` | `576660c6f405db86` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `d93df14393e5f570` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/01-registrar-no-diario` | `13ded2057ccde397` | — |
| Fluxo | `alimentacao/02-planejar-a-semana` | `16f825fa588a75da` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-RESTRICAO-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Detalhe do alimento | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-restricao-005.test.ts` | Local (Vitest) | E4 | passou |
| C02 Receita | ali | — | N/A — o aviso é da tela, com os alérgenos do QRY-GetFood e as restrições do QRY-GetDietaryRestrictions (DEC-115) | — | — | — |
| C02 Receita | and | unidade | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliRestricao005Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Receita | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/05-dieta-e-alergias.yaml` | dev | E7 | passou |
| C02 Receita | ios | unidade | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAliRestricao005Tests.swift` | Local (swift test, macOS) | E1 | passou |
| C02 Receita | web | unidade | `codigo/apps/web-app/modules/recipes/tests/rf-ali-restricao-005.test.tsx` | Local (Vitest) | E5 | passou |
| C03 Alimento sem informação | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-restricao-005.test.ts` | Local (Vitest) | E4 | passou |
| C01 Detalhe do alimento | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliRestricao005FoodTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Detalhe do alimento | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/05-dieta-e-alergias.yaml` | dev | E7 | passou |
| C01 Detalhe do alimento | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliRestricao005FoodTests.swift` | Local (swift test, macOS) | E6 | passou |
| C01 Detalhe do alimento | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-restricao-005-alimento.test.tsx` | Local (Vitest) | E3 | passou |
| C03 Alimento sem informação | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliRestricao005FoodTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C03 Alimento sem informação | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/05-dieta-e-alergias.yaml` | dev | E7 | passou |
| C03 Alimento sem informação | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliRestricao005FoodTests.swift` | Local (swift test, macOS) | E6 | passou |
| C03 Alimento sem informação | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-restricao-005-alimento.test.tsx` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-13 | `d1d4c9c3` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E4 | 2026-12-24 | `d95dcedb1` | Local (Vitest) | passou | PR das receitas do app na família (branch `claude/project-thread-2eoqjc`): os dados do aviso, no query-side do `servico-alimentacao` |
| E5 | 2026-12-25 | `56efd1211` | Local (Vitest) | passou | PR do selo de alérgeno dentro do cartão (branch `claude/project-thread-x5gbw7`, DIV-2040); C02 no web, com o `nutrition-badges.test.ts` do shell |
| E6 | 2026-12-28 | `af8cd7cae0` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#998; a leitura das restrições em "Quanto?" mudou; pacote `Foods` do app-ios 321 de 321 |
| E7 | 2027-01-01 | `78a48a70e9` | dev | passou | PR titsch-guilherme/my-family-pal#1177; jornada 02/05 do Android no emulador, com o app de dev desse commit |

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
