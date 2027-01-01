---
id: VAL-RF-ALI-DIARIO-012
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario]
afeta: []
rf: RF-ALI-DIARIO-012
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-ALI-DIARIO-012 Nutrientes do dia

Requisito: [RF-ALI-DIARIO-012](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-012--nutrientes-do-dia) · capacidade `diario-alimentar` · matriz: [RF-ALI-DIARIO-012](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-DIARIO-012` | `8c9ebf3d7f8152fd` | — |
| Cenário | `Nutrientes somados` | `ccc573b45a097193` | — |
| Cenário | `Nutriente com dado parcial` | `b4cc63e5358e7a8b` | — |
| RN | `RN-ALI-DIARIO-013` | `f97fabe4a6a8568c` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-DIARIO-012` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Nutrientes somados | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-012.test.ts` | Local (Vitest) | E1 | passou |
| C01 Nutrientes somados | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario012Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Nutrientes somados | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario012Tests.swift` | Local (swift test, macOS) | E3 | passou |
| C01 Nutrientes somados | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-012.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Nutriente com dado parcial | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-012.test.ts` | Local (Vitest) | E1 | passou |
| C02 Nutriente com dado parcial | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario012Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Nutriente com dado parcial | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario012Tests.swift` | Local (swift test, macOS) | E3 | passou |
| C02 Nutriente com dado parcial | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-012.test.tsx` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2027-01-01 | `74f82ab3f3` | Local (swift test, macOS) | passou | [PR 1210](https://github.com/titsch-guilherme/my-family-pal/pull/1210): pacotes `Foods` 397, `Menu` 228, `Recipes` 76 e `Core` 208 do app-ios, sem falha; capturas do módulo 02 refeitas |
| E4 | 2027-01-01 | `14022bf267` | dev (Maestro, simulador do iPhone) | passou | [PR 1210](https://github.com/titsch-guilherme/my-family-pal/pull/1210); jornadas 02/03 e 02/11, no lote com os outros dois PRs da alimentação no iPhone e o PR 1177; passaram inteiras na primeira vez |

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
