---
id: VAL-RF-ALI-CARDAPIO-004
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario]
afeta: [, app-android]
rf: RF-ALI-CARDAPIO-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-ALI-CARDAPIO-004 Ajustar uma refeição

Requisito: [RF-ALI-CARDAPIO-004](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-004--ajustar-uma-refeição) · capacidade `cardapio-semanal` · matriz: [RF-ALI-CARDAPIO-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-CARDAPIO-004` | `f03d36fc7967b561` | — |
| Cenário | `Trocar a receita` | `e04cb96c00feefe2` | — |
| Cenário | `Ajustar porção manualmente` | `93411381724af695` | — |
| Cenário | `Receita de categoria incompatível` | `4aacca37539b30e9` | — |
| RN | `RN-ALI-CARDAPIO-003` | `5c931e970310a599` | — |
| RN | `RN-ALI-CARDAPIO-004` | `620dd7cd6ce6f044` | — |
| RN | `RN-ALI-CARDAPIO-009` | `be72b1021ef6c93d` | — |
| Contrato | `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` | `2f932aa7056e35ef` | — |
| Contrato | `codigo/contratos/nutrition/events/WeeklyMenuUpdated.v1.json` | `f5bce5987cfa1fcc` | — |
| Tela | `alimentacao/Cardapio` | `bf4d544a18ee9da0` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MealCard` | `9641d3c1801d0c47` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `d93df14393e5f570` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/02-planejar-a-semana` | `16f825fa588a75da` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-CARDAPIO-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Trocar a receita | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-004.test.ts` | Local (Vitest) | E1 | passou |
| C01 Trocar a receita | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio004Test.kt` | Local (JVM, Gradle, nuvem) | E5 | passou |
| C01 Trocar a receita | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio004Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C01 Trocar a receita | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-004.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Ajustar porção manualmente | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-004.test.ts` | Local (Vitest) | E1 | passou |
| C02 Ajustar porção manualmente | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio004Test.kt` | Local (JVM, Gradle, nuvem) | E5 | passou |
| C02 Ajustar porção manualmente | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio004Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C02 Ajustar porção manualmente | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-004.test.tsx` | Local (Vitest) | E3 | passou |
| C03 Receita de categoria incompatível | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-004.test.ts` | Local (Vitest) | E1 | passou |
| C03 Receita de categoria incompatível | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliCardapio021Test.kt` | Local (JVM, Gradle, nuvem) | E5 | passou |
| C03 Receita de categoria incompatível | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio004Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C03 Receita de categoria incompatível | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-cardapio-021.test.tsx` | Local (Vitest) | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-25 | `b6611159` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#634; módulo `menu` do web-app 101 de 101 |
| E4 | 2027-01-01 | `90ab1f90c` | Local (Vitest, nuvem) | passou | [PR 1133](https://github.com/titsch-guilherme/my-family-pal/pull/1133); web-app: foods 397 e menu 227, sem falha |
| E5 | 2027-01-01 | `a64e3ccf25` | Local (JVM, Gradle, nuvem) | passou | PR do `RF-ALI-CARDAPIO-021` no Android: suíte do app em dev, prod e mock, Lint e `verifyArchitecture` sem falha; capturas das telas em 95% ou mais |
| E6 | 2027-01-01 | `ef9789fa24` | Local (swift test, macOS) | passou | [PR 1158](https://github.com/titsch-guilherme/my-family-pal/pull/1158): suítes `Foods` 373, `Menu` 228, `Recipes` 76 e `Core` 208, sem falha |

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
