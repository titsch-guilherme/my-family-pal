---
id: VAL-RF-ALI-DIARIO-003
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario]
afeta: [, app-android]
rf: RF-ALI-DIARIO-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-ALI-DIARIO-003 Registrar um alimento numa refeição

Requisito: [RF-ALI-DIARIO-003](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-003--registrar-um-alimento-numa-refeição) · capacidade `diario-alimentar` · matriz: [RF-ALI-DIARIO-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-DIARIO-003` | `e805d44848547f17` | — |
| Cenário | `Registro com a medida do alimento` | `dc8291606ad232ac` | — |
| Cenário | `Trocar a medida` | `9e2e8932fff36ff0` | — |
| Cenário | `Escolher outra refeição` | `b467cc5d118e91b8` | — |
| Cenário | `Cadastrar a partir da busca` | `50581b7be2781057` | — |
| Cenário | `Quantidade inválida` | `f8c14fa9140a51e4` | — |
| Cenário | `Alimento com restrição do membro` | `f008bc0c84190ec5` | — |
| RN | `RN-ALI-DIARIO-001` | `43da9884d87b2d92` | — |
| RN | `RN-ALI-DIARIO-002` | `7211a3cb5d688ebe` | — |
| RN | `RN-ALI-DIARIO-006` | `ba91b933545abcdf` | — |
| RN | `RN-ALI-DIARIO-012` | `b17f066576f020b6` | — |
| RN | `RN-ALI-DIARIO-019` | `e8f741a586813586` | — |
| Contrato | `codigo/contratos/nutrition/events/DiaryEntriesLogged.v1.json` | `8438bf70eb8ab719` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-DIARIO-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Registro com a medida do alimento | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-003.test.ts` | Local (Vitest) | E1 | passou |
| C01 Registro com a medida do alimento | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario003Test.kt` | Local (JVM, Gradle, nuvem) | E16 | passou |
| C01 Registro com a medida do alimento | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario003Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C01 Registro com a medida do alimento | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-003.test.tsx` | Local (Vitest) | E9 | passou |
| C02 Trocar a medida | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-003.test.ts` | Local (Vitest) | E1 | passou |
| C02 Trocar a medida | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario003Test.kt` | Local (JVM, Gradle, nuvem) | E16 | passou |
| C02 Trocar a medida | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario003Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C02 Trocar a medida | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-003.test.tsx` | Local (Vitest) | E9 | passou |
| C03 Escolher outra refeição | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-003.test.ts` | Local (Vitest) | E1 | passou |
| C03 Escolher outra refeição | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario003Test.kt` | Local (JVM, Gradle, nuvem) | E16 | passou |
| C03 Escolher outra refeição | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario003Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C03 Escolher outra refeição | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-003.test.tsx` | Local (Vitest) | E9 | passou |
| C04 Cadastrar a partir da busca | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-003.test.ts` | Local (Vitest) | E1 | passou |
| C04 Cadastrar a partir da busca | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario003Test.kt` | Local (JVM, Gradle, nuvem) | E16 | passou |
| C04 Cadastrar a partir da busca | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario003Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C04 Cadastrar a partir da busca | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-003.test.tsx` | Local (Vitest) | E9 | passou |
| C05 Quantidade inválida | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-003.test.ts` | Local (Vitest) | E1 | passou |
| C05 Quantidade inválida | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario003Test.kt` | Local (JVM, Gradle, nuvem) | E16 | passou |
| C05 Quantidade inválida | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario003Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C05 Quantidade inválida | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-003.test.tsx` | Local (Vitest) | E9 | passou |
| C06 Alimento com restrição do membro | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-003.test.ts` | Local (Vitest) | E1 | passou |
| C06 Alimento com restrição do membro | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario003Test.kt` | Local (JVM, Gradle, nuvem) | E16 | passou |
| C06 Alimento com restrição do membro | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario003Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C06 Alimento com restrição do membro | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RestrictionBeforeLoggingTests.swift` | Local (swift test, macOS) | E7 | passou |
| C06 Alimento com restrição do membro | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-003.test.tsx` | Local (Vitest) | E9 | passou |
| C07 Alimento que não combina com a dieta | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RnAliDiario012VariosTest.kt` | Local (JVM, Gradle, nuvem) | E16 | passou |
| C07 Alimento que não combina com a dieta | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario003Tests.swift` | Local (swift test, macOS) | E13 | passou |
| C07 Alimento que não combina com a dieta | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-003.test.tsx` | Local (Vitest) | E9 | passou |
| C07 Alimento que não combina com a dieta | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/05-dieta-e-alergias.spec.mjs` | dev | E10 | passou |
| C07 Alimento que não combina com a dieta | ali | — | N/A — cenário só de tela: a tabela de casos do RF o dá aos três apps | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-25 | `886d278d` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#753; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E4 | 2026-12-25 | `c832f59f2` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#751; milhar no campo (DEC-2011) e o dia que não espera os favoritos; pacote `Foods` do app-ios 192 de 192 |
| E5 | 2026-12-25 | `e373f1814` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#751; com a main depois dos PRs 752 e 756; pacote `Foods` do app-ios 198 de 198 |
| E6 | 2026-12-28 | `af8cd7cae0` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#998; "Registrar" espera as restrições e os detalhes e lê de novo o que falhou, e a receita de "Recentes" avisa; pacote `Foods` do app-ios 321 de 321 |
| E7 | 2026-12-31 | `d4ebf4f71c` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1079; "Quanto?" avisa também da dieta (DIV-2472); pacote `Foods` do app-ios 340 de 340 |
| E8 | 2026-12-31 | `2d7034bc0f` | dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | PR titsch-guilherme/my-family-pal#1079: jornada 02/03 passou inteira; em `02e226940e`, ela tinha falhado por um passo do roteiro, que rolou a lista antes de a busca responder, e a 02/11 e a 02/14 passaram |
| E9 | 2026-12-31 | `8d71f5478f` | Local (Vitest e Chromium, nuvem) | passou | [PR 1096](https://github.com/titsch-guilherme/my-family-pal/pull/1096); web-app: foods 366, sem falha; a pergunta do aviso de dieta e o limite da quantidade (r37) |
| E10 | 2026-12-31 | `9e3fa1a7b3` | dev | passou | [PR 1116](https://github.com/titsch-guilherme/my-family-pal/pull/1116); site e API de dev (entrega `be40f0c5ab`): jornada web `05-dieta-e-alergias` passou inteira; o aviso de dieta pergunta e deixa registrar |
| E11 | 2026-12-31 | `3e432f0549` | Local (Gradle, JDK 25, nuvem) | passou | PR titsch-guilherme/my-family-pal#1114; suíte do Android inteira, sem falha; telas novas da r37 (ALI-P-68 a 74) no app Android |
| E12 | 2026-12-31 | `3e432f0549` | dev (Maestro, emulador Android) | passou | PR titsch-guilherme/my-family-pal#1114; jornadas 02/03 (MMB), 02/11 e 02/14 (Air) passaram inteiras |
| E13 | 2026-12-31 | `538c3a8b8b` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1127; aviso só de dieta com a pergunta e quantidade acima do limite; pacote `Foods` do app-ios 354 de 354 |
| E14 | 2026-12-31 | `483dabb68c` | dev (Maestro, simulador do iPhone) | passou | PR titsch-guilherme/my-family-pal#1127; jornadas 02/03, 02/11, 02/14 e 02/28 passaram inteiras na primeira vez, com o C07 na 02/28 |
| E15 | 2026-12-31 | `4b91879721` | dev (Maestro, emulador Android) | passou | PR titsch-guilherme/my-family-pal#1129; jornadas 02/03 e 02/38, com o aviso de dieta (C07), passaram inteiras, no lote com os PRs 1127 e 1128 |
| E16 | 2027-01-01 | `a64e3ccf25` | Local (JVM, Gradle, nuvem) | passou | PR do `RF-ALI-CARDAPIO-021` no Android: suíte do app em dev, prod e mock, Lint e `verifyArchitecture` sem falha; capturas das telas em 95% ou mais |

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

- 2026-12-25 (PR 753, DIV-1973): no Android, "Ver diário" podia abrir o Diário em outro dia, e o registro seguinte entrava nele. O C03 também tem `RfAliDiario003ReleituraTest.kt` (`feature/foods`) e `DiaryAcrossDaysMockedTest.kt` (`app`), rodados na E3.
