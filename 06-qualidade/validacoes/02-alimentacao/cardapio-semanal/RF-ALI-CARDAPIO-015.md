---
id: VAL-RF-ALI-CARDAPIO-015
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario]
afeta: []
rf: RF-ALI-CARDAPIO-015
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-ALI-CARDAPIO-015 Ajustar a refeição pela barra e ver o impacto no dia de cada pessoa

Requisito: [RF-ALI-CARDAPIO-015](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-015--ajustar-a-refeição-pela-barra-e-ver-o-impacto-no-dia-de-cada-pessoa) · capacidade `cardapio-semanal` · matriz: [RF-ALI-CARDAPIO-015](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-CARDAPIO-015` | `ad8de7f3b331c8f1` | E1 |
| Cenário | `Ver o impacto enquanto arrasta` | `72ccb669251629c4` | E1 |
| Cenário | `Trocar de pessoa sem perder o ajuste` | `e7aebd8a97472e73` | E1 |
| Cenário | `Ajustar a porção pela barra` | `1defe3e014eecbd7` | E1 |
| Cenário | `Digitar o valor` | `e863f09c82367925` | E1 |
| Cenário | `Pessoa sem meta` | `431df984bd98a91c` | E1 |
| Cenário | `Voltar ao calculado` | `edcb5e03c1e0dcb6` | E1 |
| Cenário | `Barra com leitor de tela e teclado` | `3632caa899ee19c7` | E1 |
| RN | `RN-ALI-CARDAPIO-020` | `6ef5ab6979abbdfb` | E15 |
| RN | `RN-ALI-CARDAPIO-026` | `32114a4051ae4fb9` | E23 |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `a891ebebae4b38fd` | E15 |
| Contrato | `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` | `1b02b9ed82c13ac2` | E15 |
| Tela | `alimentacao/Cardapio` | `7519d96c2a45cc80` | E23 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E1 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `BannerStack` | `9d22d682b2284825` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `Card` | `45548f5420e11dbb` | E1 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E1 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E1 |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | E1 |
| Componente | `Field` | `d52ff7b13a7cc200` | E1 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 |
| Componente | `MealCard` | `9641d3c1801d0c47` | E1 |
| Componente | `ModuleScene` | `77aaa83ea60dc251` | E1 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E1 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E1 |
| Componente | `SetupGuide` | `90d8ae17502a4a3c` | E1 |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 |
| Componente | `Slider` | `6680928fe2752492` | E1 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E1 |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E1 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |
| Fluxo | `alimentacao/02-planejar-a-semana` | `fee2a7d9a80f6abf` | E15 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-CARDAPIO-015` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ver o impacto enquanto arrasta | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-015.test.ts` | Local (Vitest) | E22 | passou |
| C02 Trocar de pessoa sem perder o ajuste | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-015.test.ts` | Local (Vitest) | E22 | passou |
| C03 Ajustar a porção pela barra | ali | N/A | N/A — mover a barra é da tela; a quantidade que ela envia está no C02 | — | — | — |
| C04 Digitar o valor | ali | N/A | N/A — digitar o valor é da tela | — | — | — |
| C05 Pessoa sem meta | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-015.test.ts` | Local (Vitest) | E22 | passou |
| C06 Voltar ao calculado | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-015.test.ts` | Local (Vitest) | E22 | passou |
| C07 Barra com leitor de tela e teclado | ali | N/A | N/A — teclado e leitor de tela são do cliente | — | — | — |
| C01 Ver o impacto enquanto arrasta | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-015.test.tsx` | Local (Vitest) | E18 | passou |
| C02 Trocar de pessoa sem perder o ajuste | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-015.test.tsx` | Local (Vitest) | E18 | passou |
| C03 Ajustar a porção pela barra | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-015.test.tsx` | Local (Vitest) | E18 | passou |
| C04 Digitar o valor | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-015.test.tsx` | Local (Vitest) | E18 | passou |
| C05 Pessoa sem meta | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-015.test.tsx` | Local (Vitest) | E18 | passou |
| C06 Voltar ao calculado | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-015.test.tsx` | Local (Vitest) | E18 | passou |
| C07 Barra com leitor de tela e teclado | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-015.test.tsx` | Local (Vitest) | E18 | passou |
| C01 Ver o impacto enquanto arrasta | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/28-montar-o-cardapio-passo-a-passo.spec.mjs` | dev | E19 | passou |
| C02 Trocar de pessoa sem perder o ajuste | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/28-montar-o-cardapio-passo-a-passo.spec.mjs` | dev | E19 | passou |
| C03 Ajustar a porção pela barra | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/28-montar-o-cardapio-passo-a-passo.spec.mjs` | dev | E19 | passou |
| C04 Digitar o valor | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/28-montar-o-cardapio-passo-a-passo.spec.mjs` | dev | E19 | passou |
| C05 Pessoa sem meta | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/28-montar-o-cardapio-passo-a-passo.spec.mjs` | dev | E19 | passou |
| C06 Voltar ao calculado | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/28-montar-o-cardapio-passo-a-passo.spec.mjs` | dev | E19 | passou |
| C01 Ver o impacto enquanto arrasta | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio015Test.kt` | Local (JVM, Gradle, nuvem) | E23 | passou |
| C01 Ver o impacto enquanto arrasta | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev | E24 | passou |
| C02 Trocar de pessoa sem perder o ajuste | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio015Test.kt` | Local (JVM, Gradle, nuvem) | E23 | passou |
| C02 Trocar de pessoa sem perder o ajuste | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev | E24 | passou |
| C03 Ajustar a porção pela barra | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio015Test.kt` | Local (JVM, Gradle, nuvem) | E23 | passou |
| C03 Ajustar a porção pela barra | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev | E24 | passou |
| C04 Digitar o valor | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio015Test.kt` | Local (JVM, Gradle, nuvem) | E23 | passou |
| C04 Digitar o valor | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev | E24 | passou |
| C05 Pessoa sem meta | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio015Test.kt` | Local (JVM, Gradle, nuvem) | E23 | passou |
| C05 Pessoa sem meta | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev | E24 | passou |
| C06 Voltar ao calculado | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio015Test.kt` | Local (JVM, Gradle, nuvem) | E23 | passou |
| C06 Voltar ao calculado | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev | E24 | passou |
| C07 Barra com leitor de tela e teclado | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio015Test.kt` | Local (JVM, Gradle, nuvem) | E23 | passou |
| C01 Ver o impacto enquanto arrasta | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio015Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C02 Trocar de pessoa sem perder o ajuste | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio015Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C03 Ajustar a porção pela barra | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio015Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C04 Digitar o valor | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio015Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C05 Pessoa sem meta | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio015Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C06 Voltar ao calculado | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio015Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C07 Barra com leitor de tela e teclado | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio015Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C01 Ver o impacto enquanto arrasta | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev (Maestro, simulador) | E21 | passou |
| C02 Trocar de pessoa sem perder o ajuste | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev (Maestro, simulador) | E21 | passou |
| C03 Ajustar a porção pela barra | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev (Maestro, simulador) | E21 | passou |
| C04 Digitar o valor | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev (Maestro, simulador) | E21 | passou |
| C05 Pessoa sem meta | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev (Maestro, simulador) | E21 | passou |
| C06 Voltar ao calculado | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev (Maestro, simulador) | E21 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-28 | `9a91fa2a6` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#966; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-28 | `732b0a66f4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#983; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-28 | `568a69ec92` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#976, com a main do PR 983 (até 60 avisos e `empty-meal` nos contratos): suíte do módulo 02 inteira no Android, 3.911 testes; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E4 | 2026-12-30 | `9215b126ca` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1029; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E5 | 2026-12-30 | `61d04aecf7` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1029, com a main em 27cfa6fa4f: pacote Menu inteiro, 198 testes; C03 (barra da porção), C04, C05 e C07 passam a provar o cenário do número deles; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E6 | 2026-12-30 | `61d04aecf7` | dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | PR titsch-guilherme/my-family-pal#1029: jornada 02/19 passou; o app é o de `61d04aecf7`; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E7 | 2026-12-31 | `d4ebf4f71c` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1079; "Ajustar refeição" abre sem a lista de membros (DIV-2583), em `MembersUnreadTests`; pacote `Menu` do app-ios 205 de 205 |
| E8 | 2026-12-31 | `02e226940e` | dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | PR titsch-guilherme/my-family-pal#1079: jornada 02/19 passou inteira |
| E9 | 2026-12-31 | `339b12f8cc` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1101; com o teclado aberto e pouca altura, o cartão do dia rola com a página e o campo fica à vista (DIV-2613), conferido também no iPad mini deitado; pacote `Menu` do app-ios 210 de 210 |
| E10 | 2026-12-31 | `339b12f8cc` | dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | PR titsch-guilherme/my-family-pal#1101; jornada 02/19 passou inteira |
| E11 | 2026-12-31 | `59f41d00d` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#1125 |
| E12 | 2027-01-01 | `90ab1f90c` | Local (Vitest, nuvem) | passou | [PR 1133](https://github.com/titsch-guilherme/my-family-pal/pull/1133); web-app: foods 397, menu 227, recipes 84, teclado 70, sem falha; capturas da busca e do cardápio acima de 95% |
| E13 | 2027-01-01 | `5f9bcc08e2` | Local (Vitest, nuvem) | passou | [PR 1171](https://github.com/titsch-guilherme/my-family-pal/pull/1171): DIV-2677, DIV-2678 e DIV-2679 no web; suítes `web-app/menu` 249, `web-app/foods` 428 e `web-app/teclado` 70, sem falha |
| E14 | 2027-01-01 | `a64e3ccf25` | Local (JVM, Gradle, nuvem) | passou | [PR 1169](https://github.com/titsch-guilherme/my-family-pal/pull/1169): suíte do app em dev, prod e mock, Lint e `verifyArchitecture` sem falha; capturas das telas em 95% ou mais |
| E15 | 2027-01-01 | `ef9789fa24` | Local (swift test, macOS) e dev (Maestro, simulador do iPhone) | passou | [PR 1158](https://github.com/titsch-guilherme/my-family-pal/pull/1158): suítes `Foods` 373, `Menu` 228, `Recipes` 76 e `Core` 208, sem falha; jornada 02/19 em `7d844683b2`, com o mesmo código do cardápio |
| E16 | 2027-01-01 | `70ee075b4f` | Local (JVM, Gradle, nuvem) | passou | [PR 1177](https://github.com/titsch-guilherme/my-family-pal/pull/1177): DIV-2677, DIV-2678 e DIV-2679 no Android; suíte completa do app Android: 5.369 testes, nenhuma falha |
| E17 | 2027-01-01 | `78a48a70e9` | dev | passou | PR titsch-guilherme/my-family-pal#1177; jornada 02/19 do Android no emulador, com o app de dev desse commit |
| E18 | 2027-01-01 | `b6c75b37fa` | Local (Vitest, nuvem) | passou | [PR 1214](https://github.com/titsch-guilherme/my-family-pal/pull/1214), rodada r43: suítes `web-app/foods` 436, `web-app/menu` 256 e `web-app/recipes` 84, sem falha; capturas das telas mudadas refeitas |
| E19 | 2027-01-01 | `25a9976743` | dev (Playwright, web-app publicado de `25a9976743`) | passou | [PR 1183](https://github.com/titsch-guilherme/my-family-pal/pull/1183): jornada web 28, às 12:34 UTC, com os PRs 1171 e 1179 publicados; registrada no PR 1214 |
| E20 | 2027-01-01 | `a561d53e58` | Local (swift test, macOS) | passou | [PR 1250](https://github.com/titsch-guilherme/my-family-pal/pull/1250): DIV-2677 no iPhone; a parte (h) da `RN-ALI-CARDAPIO-026`, do limite da semana, não é deste RF: é do `RF-ALI-CARDAPIO-021` C14 e C15; pacotes `Menu` 238, `Foods` 397, `Recipes` 76 e `Core` 208 do app-ios, sem falha; capturas do módulo 02 refeitas |
| E21 | 2027-01-01 | `14022bf267` | dev (Maestro, simulador do iPhone) | passou | [PR 1250](https://github.com/titsch-guilherme/my-family-pal/pull/1250); jornada 02/19, no lote com os outros dois PRs da alimentação no iPhone e o PR 1177; passou inteira na primeira vez |
| E22 | 2027-01-02 | `c6fc9b8591` | Local (Vitest, nuvem) | passou | [PR 1275](https://github.com/titsch-guilherme/my-family-pal/pull/1275): servico-alimentacao command-side 560 e query-side 370, sem falha |
| E23 | 2027-01-02 | `38299e1795` | Local (JVM, Gradle, nuvem) | passou | [PR 1306](https://github.com/titsch-guilherme/my-family-pal/pull/1306): suíte do app Android inteira, 5.598 testes, sem falha; capturas do Android refeitas no mesmo commit |
| E24 | 2027-01-02 | `b4d9427843` | dev (Maestro, emulador) | passou | [PR 1306](https://github.com/titsch-guilherme/my-family-pal/pull/1306): jornada Android 02/19 com o roteiro corrigido, no app instalado de `0f0f6114e7`, igual nos módulos da alimentação |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-28 | validação inicial | C01, C02, C03, C04, C05, C06, C07 | — | E1 |
| V2 | 2026-12-28 | só web: Tela `alimentacao/Cardapio` ba6f6f10→75abd7f9 | C01, C02, C03, C04, C05, C06, C07 | — | E2 |
| V3 | 2026-12-28 | Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` e57a82df→92f8b102 | C01, C02, C03, C04, C05, C06, C07 | — | E2 |
| V4 | 2026-12-31 | só ios: Tela `alimentacao/Cardapio` 75abd7f9→24b56826 | C01, C02, C03, C04, C05, C06, C07 | — | E9 |
| V5 | 2026-12-31 | só ali: RN `RN-ALI-CARDAPIO-020` 9e68c45d→6ef5ab69; RN `RN-ALI-CARDAPIO-026` novo; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` 92f8b102→a891ebeb; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` 3e17a70a→1b02b9ed; Tela `alimentacao/Cardapio` 24b56826→6a365010; Fluxo `alimentacao/02-planejar-a-semana` aada71a3→fee2a7d9 | C01, C02, C03, C04, C05, C06, C07 | — | E11 |
| V6 | 2027-01-01 | só web: RN `RN-ALI-CARDAPIO-020` falta em and, ios, web; RN `RN-ALI-CARDAPIO-026` falta em and, ios, web; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em and, ios, web; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em and, ios, web; Tela `alimentacao/Cardapio` falta em and, ios, web; Fluxo `alimentacao/02-planejar-a-semana` falta em and, ios, web | C01, C02, C03, C04, C05, C06, C07 | — | E12 |
| V7 | 2027-01-01 | só web: RN `RN-ALI-CARDAPIO-020` falta em and, ios; RN `RN-ALI-CARDAPIO-026` falta em and, ios; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em and, ios; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em and, ios; Tela `alimentacao/Cardapio` 6a365010→33c0b402; Fluxo `alimentacao/02-planejar-a-semana` falta em and, ios | C01, C02, C03, C04, C05, C06, C07 | — | E13 |
| V8 | 2027-01-01 | só and: RN `RN-ALI-CARDAPIO-020` falta em and, ios; RN `RN-ALI-CARDAPIO-026` falta em and, ios; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em and, ios; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em and, ios; Tela `alimentacao/Cardapio` falta em and, ios; Fluxo `alimentacao/02-planejar-a-semana` falta em and, ios | C01, C02, C03, C04, C05, C06, C07 | — | E14 |
| V9 | 2027-01-01 | só ios: RN `RN-ALI-CARDAPIO-020` falta em ios; RN `RN-ALI-CARDAPIO-026` falta em ios; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em ios; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em ios; Tela `alimentacao/Cardapio` falta em ios; Fluxo `alimentacao/02-planejar-a-semana` falta em ios | C01, C02, C03, C04, C05, C06, C07 | — | E15 |
| V10 | 2027-01-01 | só web: RN `RN-ALI-CARDAPIO-026` 37bb0734→32114a40; Tela `alimentacao/Cardapio` 33c0b402→7519d96c | C01, C02, C03, C04, C05, C06, C07 | — | E18 |
| V11 | 2027-01-01 | só ios: RN `RN-ALI-CARDAPIO-026` falta em ali, and, ios; Tela `alimentacao/Cardapio` falta em and, ios | C01, C02, C03, C04, C05, C06, C07 | — | E20 |
| V12 | 2027-01-02 | só ali: RN `RN-ALI-CARDAPIO-026` falta em ali, and; Tela `alimentacao/Cardapio` falta em and | C01, C02, C03, C04, C05, C06, C07 | — | E22 |
| V13 | 2027-01-02 | só and: RN `RN-ALI-CARDAPIO-026` falta em and; Tela `alimentacao/Cardapio` falta em and | C01, C02, C03, C04, C05, C06, C07 | — | E23 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
