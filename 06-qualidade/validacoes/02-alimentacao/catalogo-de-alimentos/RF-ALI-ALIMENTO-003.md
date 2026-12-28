---
id: VAL-RF-ALI-ALIMENTO-003
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario]
afeta: []
rf: RF-ALI-ALIMENTO-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-ALI-ALIMENTO-003 Ver detalhes do alimento

Requisito: [RF-ALI-ALIMENTO-003](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-003--ver-detalhes-do-alimento) · capacidade `catalogo-de-alimentos` · matriz: [RF-ALI-ALIMENTO-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-ALIMENTO-003` | `619724d904d7bdf8` | — |
| Cenário | `Detalhes` | `33d0ee7938d27e83` | — |
| Cenário | `Dependente com conta vinculada` | `64a8bb9dadb60071` | — |
| RN | `RN-ALI-ALIMENTO-004` | `58034c7999f5e246` | — |
| RN | `RN-ALI-ALIMENTO-011` | `a3c7eb168b5735e0` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-ALIMENTO-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Detalhes | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-003.test.ts` | Local (Vitest) | E1 | passou |
| C01 Detalhes | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento003Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Detalhes | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento003Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C01 Detalhes | ios | unidade (quem saiu da família) | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/WhoLeftTheFamilyTests.swift` | Local (swift test, macOS) | E4 | passou |
| C01 Detalhes | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-003.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Dependente com conta vinculada | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-003.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dependente com conta vinculada | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento003Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Dependente com conta vinculada | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento003Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C02 Dependente com conta vinculada | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-003.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Detalhes | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/WhoLeftTheFamilyTest.kt` | Local (JVM, Gradle) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `eba8eb4e` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-27 | `3eab62add` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#942; Android unit-jvm do 02: 3642 testes, nenhuma falha |
| E4 | 2026-12-26 | `166246efa` | Local (swift test, macOS) | passou | branch `local/saida-da-conta`, PR a abrir; quem saiu da família não aparece pelo id no iPhone (DIV-2121); Foods 204 testes |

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
