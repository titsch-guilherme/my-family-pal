---
id: VAL-RF-ALI-CARDAPIO-014
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
rf: RF-ALI-CARDAPIO-014
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-ALI-CARDAPIO-014 Ajustar os ingredientes flexíveis à meta de cada membro

Requisito: [RF-ALI-CARDAPIO-014](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-014--ajustar-os-ingredientes-flexíveis-à-meta-de-cada-membro) · capacidade `cardapio-semanal` · matriz: [RF-ALI-CARDAPIO-014](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-CARDAPIO-014` | `7d31615169a6e1f7` | E15 |
| Cenário | `Ajuste distribuído no dia` | `2e5079303dabbcf8` | E15 |
| Cenário | `Dia que já atende a meta` | `3c389724fb74a8f8` | E2 |
| Cenário | `Só o que precisa muda` | `91245b77673cc1bb` | E2 |
| Cenário | `Diminuir quando passa da meta` | `cb29c016e6613709` | E2 |
| Cenário | `Limite do ajuste` | `69f6e193c4f801d1` | E15 |
| Cenário | `Membro sem meta` | `b2b7f9573bad480a` | E2 |
| Cenário | `Ver as próprias quantidades` | `e90ed37e87b858f8` | E15 |
| Cenário | `Ver as quantidades de todos e o total a preparar` | `dd6c63ca2495c03d` | E15 |
| Cenário | `Mudar uma quantidade à mão` | `e3dc3635a74d4b67` | E15 |
| Cenário | `Registrar o que estava no cardápio` | `63aab19ec7ec7157` | E15 |
| Cenário | `Receita sem ingrediente flexível` | `d77a63a4052d3528` | E2 |
| RN | `RN-ALI-CARDAPIO-017` | `af3c88d65526a713` | E15 |
| RN | `RN-ALI-CARDAPIO-018` | `721f23686c2651bc` | E2 |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `de0288b96110a449` | E22 |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `a891ebebae4b38fd` | E22 |
| Contrato | `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` | `98b39ccb41f85706` | E22 |
| Contrato | `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` | `1b02b9ed82c13ac2` | E22 |
| Tela | `alimentacao/Cardapio` | `7519d96c2a45cc80` | E24 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E2 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `BannerStack` | `9d22d682b2284825` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `45548f5420e11dbb` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E2 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | E15 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `MealCard` | `9641d3c1801d0c47` | E2 |
| Componente | `ModuleScene` | `77aaa83ea60dc251` | E15 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E2 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E2 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 |
| Componente | `SetupGuide` | `90d8ae17502a4a3c` | E2 |
| Componente | `Sheet` | `3bc0c698c67722db` | E2 |
| Componente | `Slider` | `6680928fe2752492` | E15 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E2 |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E15 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |
| Fluxo | `alimentacao/02-planejar-a-semana` | `fee2a7d9a80f6abf` | E22 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-CARDAPIO-014` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ajuste distribuído no dia | ios | N/A | N/A — regra do serviço, provada em `ali`; no iPhone, a tela com as quantidades é provada no C07 e no C08 | — | — | — |
| C01 Ajuste distribuído no dia | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/18-ingrediente-flexivel.spec.mjs` | dev | E17 | passou |
| C02 Dia que já atende a meta | ios | N/A | N/A — conta do serviço, provada em `ali`; a tela só mostra o resultado | — | — | — |
| C02 Dia que já atende a meta | web | N/A | N/A — conta do serviço, provada em `ali`; a tela só mostra o resultado | — | — | — |
| C03 Só o que precisa muda | ios | N/A | N/A — conta do serviço, provada em `ali`; a tela só mostra o resultado | — | — | — |
| C03 Só o que precisa muda | web | N/A | N/A — conta do serviço, provada em `ali`; a tela só mostra o resultado | — | — | — |
| C04 Diminuir quando passa da meta | ios | N/A | N/A — conta do serviço, provada em `ali`; a tela só mostra o resultado | — | — | — |
| C04 Diminuir quando passa da meta | web | N/A | N/A — conta do serviço, provada em `ali`; a tela só mostra o resultado | — | — | — |
| C05 Limite do ajuste | ios | N/A | N/A — conta do serviço, provada em `ali`; a tela só mostra o resultado | — | — | — |
| C05 Limite do ajuste | web | N/A | N/A — conta do serviço, provada em `ali`; a tela só mostra o resultado | — | — | — |
| C06 Membro sem meta | ios | N/A | N/A — conta do serviço, provada em `ali`; a tela só mostra o resultado | — | — | — |
| C06 Membro sem meta | web | N/A | N/A — conta do serviço, provada em `ali`; a tela só mostra o resultado | — | — | — |
| C07 Ver as próprias quantidades | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio014Tests.swift` | Local (swift test, macOS) | E22 | passou |
| C07 Ver as próprias quantidades | web | mockado | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-014.test.tsx` | Local (Vitest) | E21 | passou |
| C08 Ver as quantidades de todos e o total a preparar | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio014Tests.swift` | Local (swift test, macOS) | E22 | passou |
| C08 Ver as quantidades de todos e o total a preparar | web | mockado | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-014.test.tsx` | Local (Vitest) | E21 | passou |
| C09 Mudar uma quantidade à mão | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio014Tests.swift` | Local (swift test, macOS) | E22 | passou |
| C09 Mudar uma quantidade à mão | web | mockado | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-014.test.tsx` | Local (Vitest) | E21 | passou |
| C10 Registrar o que estava no cardápio | ios | N/A | N/A — regra do serviço, provada em `ali`; no iPhone entra na jornada Maestro 02/19, do ingrediente flexível | — | — | — |
| C10 Registrar o que estava no cardápio | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/18-ingrediente-flexivel.spec.mjs` | dev | E17 | passou |
| C11 Receita sem ingrediente flexível | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio014Tests.swift` | Local (swift test, macOS) | E22 | passou |
| C01 Ajuste distribuído no dia | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev (Maestro, simulador) | E23 | passou |
| C07 Ver as próprias quantidades | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev (Maestro, simulador) | E23 | passou |
| C08 Ver as quantidades de todos e o total a preparar | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev (Maestro, simulador) | E23 | passou |
| C09 Mudar uma quantidade à mão | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev (Maestro, simulador) | E23 | passou |
| C10 Registrar o que estava no cardápio | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev (Maestro, simulador) | E23 | passou |
| C11 Receita sem ingrediente flexível | web | mockado | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-014.test.tsx` | Local (Vitest) | E21 | passou |
| C01 Ajuste distribuído no dia | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` | Local (Vitest) | E18 | passou |
| C02 Dia que já atende a meta | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` | Local (Vitest) | E18 | passou |
| C03 Só o que precisa muda | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` | Local (Vitest) | E18 | passou |
| C04 Diminuir quando passa da meta | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` | Local (Vitest) | E18 | passou |
| C05 Limite do ajuste | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` | Local (Vitest) | E18 | passou |
| C06 Membro sem meta | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` | Local (Vitest) | E18 | passou |
| C07 Ver as próprias quantidades | ali | N/A | N/A — a quantidade do membro sai em `QRY-GetWeeklyMenu` (C08); mostrar no cartão é das telas | — | — | — |
| C08 Ver as quantidades de todos e o total a preparar | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-014.test.ts` | Local (Vitest) | E18 | passou |
| C09 Mudar uma quantidade à mão | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` | Local (Vitest) | E18 | passou |
| C10 Registrar o que estava no cardápio | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` | Local (Vitest) | E18 | passou |
| C11 Receita sem ingrediente flexível | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` | Local (Vitest) | E18 | passou |
| C01 Ajuste distribuído no dia | and | N/A | N/A — regra do serviço, provada em `ali`; no aplicativo entra na jornada Maestro 02/19, do ingrediente flexível | — | — | — |
| C01 Ajuste distribuído no dia | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev | E25 | passou |
| C02 Dia que já atende a meta | and | N/A | N/A — conta do serviço, provada em `ali`; a tela só mostra o resultado | — | — | — |
| C03 Só o que precisa muda | and | N/A | N/A — conta do serviço, provada em `ali`; a tela só mostra o resultado | — | — | — |
| C04 Diminuir quando passa da meta | and | N/A | N/A — conta do serviço, provada em `ali`; a tela só mostra o resultado | — | — | — |
| C05 Limite do ajuste | and | N/A | N/A — conta do serviço, provada em `ali`; a tela só mostra o resultado | — | — | — |
| C06 Membro sem meta | and | N/A | N/A — conta do serviço, provada em `ali`; a tela só mostra o resultado | — | — | — |
| C07 Ver as próprias quantidades | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio014Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C07 Ver as próprias quantidades | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev | E25 | passou |
| C08 Ver as quantidades de todos e o total a preparar | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio014Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C08 Ver as quantidades de todos e o total a preparar | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev | E25 | passou |
| C09 Mudar uma quantidade à mão | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio014Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C09 Mudar uma quantidade à mão | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev | E25 | passou |
| C10 Registrar o que estava no cardápio | and | N/A | N/A — regra do serviço, provada em `ali`; no aplicativo entra na jornada Maestro 02/19, do ingrediente flexível | — | — | — |
| C10 Registrar o que estava no cardápio | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev | E25 | passou |
| C11 Receita sem ingrediente flexível | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio014Test.kt` | Local (JVM, Gradle) | E24 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-25 | `afc2cfe12` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#675; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-25 | `bb2af63ee` | Local (Vitest) | passou | PR do web do cardápio (branch `claude/project-thread-wd46ha`): command-side e query-side do `servico-alimentacao`, módulos do web-app e `ui-web`; capturas do web em 95% ou mais |
| E3 | 2026-12-25 | `3e07b4dfe` | dev (Playwright, web-app publicado) | passou | Jornada web `18-ingrediente-flexivel`: C01, C07, C08, C09 e C10, contra o web e o serviço de dev |
| E4 | 2026-12-25 | `5a4a81466` | Local (JVM, Gradle) | passou | PR do Android do cardápio (branch `claude/project-thread-wd46ha`): suíte `unit-jvm` do app Android; capturas do Cardápio no Android em 95% ou mais |
| E5 | 2026-12-25 | `5366f0d51` | Local (JVM, Gradle) | passou | O mesmo PR, com a main dos PRs 735, 737 e 738 e o limite de 10.000 g conferido depois da conversão das onças: suíte `unit-jvm` inteira e capturas do Cardápio refeitas |
| E6 | 2026-12-25 | `7b431539b` | Local (Vitest) | passou | PR do aviso de meta mudada e do selo "Meta atendida" (branch `claude/project-thread-wd46ha`): command-side e query-side do `servico-alimentacao`, módulos do web-app e `ui-web` |
| E7 | 2026-12-25 | `7b431539b` | Local (JVM, Gradle) | passou | PR do aviso de meta mudada e do selo "Meta atendida" (branch `claude/project-thread-wd46ha`): suíte `unit-jvm` inteira do app Android |
| E8 | 2026-12-25 | `60b4d4cd` | dev (Playwright, web-app publicado) | passou | Jornada web `18-ingrediente-flexivel`, com "1.500" na quantidade da pessoa: o total a preparar soma 1.500 g (DEC-2011); suíte E2E do módulo, 25 de 25 |
| E9 | 2026-12-27 | `3eab62add` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#942; Android unit-jvm do 02: 3642 testes, nenhuma falha |
| E10 | 2026-12-26 | `c99950604` | Local (swift test, macOS) | passou | PR do cardápio no iPhone (branch `local/cardapio-729`, a abrir), sobre a main `59538cff1` e o PR dos alimentos: pacote `Menu` 115 de 115. C07, C08, C09 e C11 em `RfAliCardapio014Tests`; as três capturas `-flexivel` ficam para a janela do simulador |
| E11 | 2026-12-28 | `9a91fa2a6` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#966; o ingrediente flexível muda no lugar da porção, até o triplo (r34): command-side 481 e query-side 357 |
| E12 | 2026-12-28 | `732b0a66f4` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#983; ajuste pela barra, com o total a preparar e o dia de cada pessoa: módulo `menu` do web-app 197 de 197; capturas do Cardápio no web refeitas |
| E13 | 2026-12-28 | `568a69ec92` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#976, com a main do PR 983 (até 60 avisos e `empty-meal` nos contratos): suíte do módulo 02 inteira no Android, 3.911 testes; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E14 | 2026-12-28 | `568a69ec92` | Local (Vitest, nuvem) | passou | revisão do PR titsch-guilherme/my-family-pal#976, com os contratos do PR 983: `servico-alimentacao` com 497 testes no command-side e 361 no query-side; módulo `menu` do web-app 197 de 197 |
| E15 | 2026-12-30 | `0b30561cac` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1029; pacote `Menu` 190 de 190, com a tela nova de ajustar refeição. C07, C08, C09 e C11 em `RfAliCardapio014Tests`; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E16 | 2026-12-30 | `61d04aecf7` | dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | PR titsch-guilherme/my-family-pal#1029: jornada 02/19 passou; o app é o de `61d04aecf7`; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E17 | 2027-01-01 | `90ab1f90c` | Local (Vitest, nuvem) | passou | [PR 1133](https://github.com/titsch-guilherme/my-family-pal/pull/1133); web-app: foods 397, menu 227, recipes 84, teclado 70, sem falha; capturas da busca e do cardápio acima de 95% |
| E18 | 2027-01-01 | `e6bb55d73` | Local (Vitest, nuvem) | passou | [PR 1133](https://github.com/titsch-guilherme/my-family-pal/pull/1133), correções da revisão (DIV-2701): `servico-alimentacao` command-side 533 e query-side 368; web-app foods 399 e menu 232, sem falha |
| E19 | 2027-01-01 | `70ee075b4f` | Local (JVM, Gradle, nuvem) | passou | [PR 1177](https://github.com/titsch-guilherme/my-family-pal/pull/1177): DIV-2677, DIV-2678 e DIV-2679 no Android; suíte completa do app Android: 5.369 testes, nenhuma falha |
| E20 | 2027-01-01 | `78a48a70e9` | dev | passou | PR titsch-guilherme/my-family-pal#1177; jornada 02/19 do Android no emulador, com o app de dev desse commit |
| E21 | 2027-01-01 | `b6c75b37fa` | Local (Vitest, nuvem) | passou | [PR 1214](https://github.com/titsch-guilherme/my-family-pal/pull/1214), rodada r43: suítes `web-app/foods` 436, `web-app/menu` 256 e `web-app/recipes` 84, sem falha; capturas das telas mudadas refeitas |
| E22 | 2027-01-01 | `a561d53e58` | Local (swift test, macOS) | passou | [PR 1250](https://github.com/titsch-guilherme/my-family-pal/pull/1250): DIV-2679 no iPhone; pacotes `Menu` 238, `Foods` 397, `Recipes` 76 e `Core` 208 do app-ios, sem falha; capturas do módulo 02 refeitas |
| E23 | 2027-01-01 | `14022bf267` | dev (Maestro, simulador do iPhone) | passou | [PR 1250](https://github.com/titsch-guilherme/my-family-pal/pull/1250); jornada 02/19, no lote com os outros dois PRs da alimentação no iPhone e o PR 1177; passou inteira na primeira vez |
| E24 | 2027-01-02 | `38299e1795` | Local (JVM, Gradle, nuvem) | passou | [PR 1306](https://github.com/titsch-guilherme/my-family-pal/pull/1306): suíte do app Android inteira, 5.598 testes, sem falha; capturas do Android refeitas no mesmo commit |
| E25 | 2027-01-02 | `b4d9427843` | dev (Maestro, emulador) | passou | [PR 1306](https://github.com/titsch-guilherme/my-family-pal/pull/1306): jornada Android 02/19 com o roteiro corrigido, no app instalado de `0f0f6114e7`, igual nos módulos da alimentação |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-25 | validação inicial | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E2 |
| V2 | 2026-12-25 | Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` cf00d232→d973f4ea; Tela `alimentacao/Cardapio` c3860d37→e7483a7e | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E6 |
| V3 | 2026-12-26 | Tela `alimentacao/Cardapio` e7483a7e→9e32d06f | — | C01: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C02: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C03: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C04: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C05: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C06: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C07: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C08: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C09: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C10: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C11: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF | E8 |
| V4 | 2026-12-28 | só ali: RF `RF-ALI-CARDAPIO-014` 2bbd50fa→7d316151; Cenário `Ajuste distribuído no dia` 54d676b5→2e507930; Cenário `Limite do ajuste` b4406d2f→69f6e193; Cenário `Ver as próprias quantidades` 139143ee→e90ed37e; Cenário `Ver as quantidades de todos e o total a preparar` 8d04b016→dd6c63ca; Cenário `Mudar uma quantidade à mão` 63e16b61→e3dc3635; Cenário `Registrar o que estava no cardápio` 31f3ff8a→63aab19e; RN `RN-ALI-CARDAPIO-017` 3ef32615→af3c88d6; Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` 3a8813e2→9fdac01a; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` d973f4ea→e57a82df; Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` 48ccb430→415ce96b; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` 1bfd1439→3e17a70a; Tela `alimentacao/Cardapio` 9e32d06f→ba6f6f10; Componente `EnergySummaryCompact` novo; Componente `ModuleScene` novo; Componente `Slider` novo; Componente `StepProgress` novo; Fluxo `alimentacao/02-planejar-a-semana` novo | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E11 |
| V5 | 2026-12-28 | só web: RF `RF-ALI-CARDAPIO-014` falta em and, ios, web; Cenário `Ajuste distribuído no dia` falta em and, ios, web; Cenário `Limite do ajuste` falta em and, ios, web; Cenário `Ver as próprias quantidades` falta em and, ios, web; Cenário `Ver as quantidades de todos e o total a preparar` falta em and, ios, web; Cenário `Mudar uma quantidade à mão` falta em and, ios, web; Cenário `Registrar o que estava no cardápio` falta em and, ios, web; RN `RN-ALI-CARDAPIO-017` falta em and, ios, web; Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em and, ios, web; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em and, ios, web; Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` falta em and, ios, web; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em and, ios, web; Tela `alimentacao/Cardapio` ba6f6f10→75abd7f9; Componente `EnergySummaryCompact` falta em and, ios, web; Componente `ModuleScene` falta em and, ios, web; Componente `Slider` falta em and, ios, web; Componente `StepProgress` falta em and, ios, web; Fluxo `alimentacao/02-planejar-a-semana` falta em and, ios, web | C02, C03, C04, C05, C06, C07, C08, C09, C11 | C01: a distribuição é do serviço, provada em ali na E11, e a tela que a mostra foi reexecutada no C07 e no C08. A jornada web 02/18 roda de novo contra dev depois do merge; C10: o registro com as quantidades do cardápio é do serviço, provado em ali na E11. A jornada web 02/18 roda de novo contra dev depois do merge | E12 |
| V6 | 2026-12-28 | só and: RF `RF-ALI-CARDAPIO-014` falta em and, ios; Cenário `Ajuste distribuído no dia` falta em and, ios; Cenário `Limite do ajuste` falta em and, ios; Cenário `Ver as próprias quantidades` falta em and, ios; Cenário `Ver as quantidades de todos e o total a preparar` falta em and, ios; Cenário `Mudar uma quantidade à mão` falta em and, ios; Cenário `Registrar o que estava no cardápio` falta em and, ios; RN `RN-ALI-CARDAPIO-017` falta em and, ios; Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` 9fdac01a→dcec9ebe; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` e57a82df→92f8b102; Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` falta em and, ios; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em and, ios; Tela `alimentacao/Cardapio` falta em and, ios; Componente `EnergySummaryCompact` falta em and, ios; Componente `ModuleScene` falta em and, ios; Componente `Slider` falta em and, ios; Componente `StepProgress` falta em and, ios; Fluxo `alimentacao/02-planejar-a-semana` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E13 |
| V7 | 2026-12-28 | só ali: RF `RF-ALI-CARDAPIO-014` falta em ios; Cenário `Ajuste distribuído no dia` falta em ios; Cenário `Limite do ajuste` falta em ios; Cenário `Ver as próprias quantidades` falta em ios; Cenário `Ver as quantidades de todos e o total a preparar` falta em ios; Cenário `Mudar uma quantidade à mão` falta em ios; Cenário `Registrar o que estava no cardápio` falta em ios; RN `RN-ALI-CARDAPIO-017` falta em ios; Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em ali, ios, web; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em ali, ios, web; Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` falta em ios; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em ios; Tela `alimentacao/Cardapio` falta em ios; Componente `EnergySummaryCompact` falta em ios; Componente `ModuleScene` falta em ios; Componente `Slider` falta em ios; Componente `StepProgress` falta em ios; Fluxo `alimentacao/02-planejar-a-semana` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E14 |
| V8 | 2026-12-28 | só web: RF `RF-ALI-CARDAPIO-014` falta em ios; Cenário `Ajuste distribuído no dia` falta em ios; Cenário `Limite do ajuste` falta em ios; Cenário `Ver as próprias quantidades` falta em ios; Cenário `Ver as quantidades de todos e o total a preparar` falta em ios; Cenário `Mudar uma quantidade à mão` falta em ios; Cenário `Registrar o que estava no cardápio` falta em ios; RN `RN-ALI-CARDAPIO-017` falta em ios; Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em ios, web; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em ios, web; Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` falta em ios; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em ios; Tela `alimentacao/Cardapio` falta em ios; Componente `EnergySummaryCompact` falta em ios; Componente `ModuleScene` falta em ios; Componente `Slider` falta em ios; Componente `StepProgress` falta em ios; Fluxo `alimentacao/02-planejar-a-semana` falta em ios | C02, C03, C04, C05, C06, C07, C08, C09, C11 | C01: os contratos só ganharam o limite de 60 avisos e o código `empty-meal`, e a prova deste caso no web é a jornada 02/18, que não rodou de novo; C10: os contratos só ganharam o limite de 60 avisos e o código `empty-meal`, e a prova deste caso no web é a jornada 02/18, que não rodou de novo | E14 |
| V9 | 2026-12-30 | só ios: RF `RF-ALI-CARDAPIO-014` falta em ios; Cenário `Ajuste distribuído no dia` falta em ios; Cenário `Limite do ajuste` falta em ios; Cenário `Ver as próprias quantidades` falta em ios; Cenário `Ver as quantidades de todos e o total a preparar` falta em ios; Cenário `Mudar uma quantidade à mão` falta em ios; Cenário `Registrar o que estava no cardápio` falta em ios; RN `RN-ALI-CARDAPIO-017` falta em ios; Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em ios; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em ios; Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` falta em ios; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em ios; Tela `alimentacao/Cardapio` falta em ios; Componente `EnergySummaryCompact` falta em ios; Componente `ModuleScene` falta em ios; Componente `Slider` falta em ios; Componente `StepProgress` falta em ios; Fluxo `alimentacao/02-planejar-a-semana` falta em ios | C07, C08, C09, C11 | C01: N/A no iPhone, a regra é do serviço (provada em `ali`); C02: N/A no iPhone, a regra é do serviço (provada em `ali`); C03: N/A no iPhone, a regra é do serviço (provada em `ali`); C04: N/A no iPhone, a regra é do serviço (provada em `ali`); C05: N/A no iPhone, a regra é do serviço (provada em `ali`); C06: N/A no iPhone, a regra é do serviço (provada em `ali`); C10: N/A no iPhone, a regra é do serviço (provada em `ali`) | E15 |
| V10 | 2027-01-01 | só web: Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` dcec9ebe→de0288b9; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` 92f8b102→a891ebeb; Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` 415ce96b→98b39ccb; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` 3e17a70a→1b02b9ed; Tela `alimentacao/Cardapio` 75abd7f9→6a365010; Fluxo `alimentacao/02-planejar-a-semana` aada71a3→fee2a7d9 | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E17 |
| V11 | 2027-01-01 | só ali: Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em ali, and, ios; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em ali, and, ios; Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` falta em ali, and, ios; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em ali, and, ios; Tela `alimentacao/Cardapio` falta em and, ios; Fluxo `alimentacao/02-planejar-a-semana` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E18 |
| V12 | 2027-01-01 | só and: Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em and, ios; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em and, ios; Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` falta em and, ios; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em and, ios; Tela `alimentacao/Cardapio` 6a365010→33c0b402; Fluxo `alimentacao/02-planejar-a-semana` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E19 |
| V13 | 2027-01-01 | só web: Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em ios; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em ios; Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` falta em ios; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em ios; Tela `alimentacao/Cardapio` 33c0b402→7519d96c; Fluxo `alimentacao/02-planejar-a-semana` falta em ios | C07, C08, C09, C11 | C01: no web a tela mostra o que o serviço devolve, e este PR não muda o serviço nem esse passo; C02: no web a tela mostra o que o serviço devolve, e este PR não muda o serviço nem esse passo; C03: no web a tela mostra o que o serviço devolve, e este PR não muda o serviço nem esse passo; C04: no web a tela mostra o que o serviço devolve, e este PR não muda o serviço nem esse passo; C05: no web a tela mostra o que o serviço devolve, e este PR não muda o serviço nem esse passo; C06: no web a tela mostra o que o serviço devolve, e este PR não muda o serviço nem esse passo; C10: no web a tela mostra o que o serviço devolve, e este PR não muda o serviço nem esse passo | E21 |
| V14 | 2027-01-01 | só ios: Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em ios; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em ios; Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` falta em ios; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em ios; Tela `alimentacao/Cardapio` falta em and, ios; Fluxo `alimentacao/02-planejar-a-semana` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E22 |
| V15 | 2027-01-02 | só and: Tela `alimentacao/Cardapio` falta em and | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E24 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
