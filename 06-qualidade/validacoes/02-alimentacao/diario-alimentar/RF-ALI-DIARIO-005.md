---
id: VAL-RF-ALI-DIARIO-005
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario]
afeta: []
rf: RF-ALI-DIARIO-005
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-ALI-DIARIO-005 Registrar uma receita da família

Requisito: [RF-ALI-DIARIO-005](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-005--registrar-uma-receita-da-família) · capacidade `diario-alimentar` · matriz: [RF-ALI-DIARIO-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-DIARIO-005` | `f91508849f0f6312` | — |
| Cenário | `Registrar porções de uma receita` | `3f9f0b3fd69aa74c` | — |
| Cenário | `Receita na lista de busca, com adição rápida` | `c62dfd82be7daf59` | — |
| Cenário | `A receita muda depois` | `99dbc71ee5d2895b` | — |
| RN | `RN-ALI-DIARIO-001` | `43da9884d87b2d92` | — |
| RN | `RN-ALI-DIARIO-006` | `ba91b933545abcdf` | — |
| Contrato | `codigo/contratos/nutrition/commands/LogFood.v1.json` | `f8bab0cf0a46df0a` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-DIARIO-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Registrar porções de uma receita | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario005Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Registrar porções de uma receita | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario005Tests.swift` | Local (swift test, macOS) | E1 | passou |
| C01 Registrar porções de uma receita | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-005.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Receita na lista de busca, com adição rápida | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario005Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Receita na lista de busca, com adição rápida | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario005Tests.swift` | Local (swift test, macOS) | E1 | passou |
| C02 Receita na lista de busca, com adição rápida | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-005.test.tsx` | Local (Vitest) | E1 | passou |
| C03 A receita muda depois | and | — | N/A — regra do serviço, testada no servico-alimentacao (DEC-117) | — | — | — |
| C03 A receita muda depois | ios | — | N/A — regra do serviço, testada no servico-alimentacao (DEC-117) | — | — | — |
| C03 A receita muda depois | web | — | N/A — regra do serviço, testada no servico-alimentacao (DEC-117) | — | — | — |
| C01 Registrar porções de uma receita | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-005.test.ts` | Local (Vitest) | E2 | passou |
| C02 Receita na lista de busca, com adição rápida | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-005.test.ts` | Local (Vitest) | E2 | passou |
| C03 A receita muda depois | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-005.test.ts` | Local (Vitest) | E2 | passou |
| C01 Registrar porções de uma receita | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/MembersNotReadTest.kt` | Local (JVM, Gradle) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `d1d4c9c3` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-27 | `3eab62add` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#942; Android unit-jvm do 02: 3642 testes, nenhuma falha |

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
