---
id: VAL-RF-ALI-ALIMENTO-019
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario]
afeta: [, app-android]
rf: RF-ALI-ALIMENTO-019
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-ALI-ALIMENTO-019 Refeições em que o alimento entra no cardápio

Requisito: [RF-ALI-ALIMENTO-019](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-019--refeições-em-que-o-alimento-entra-no-cardápio) · capacidade `catalogo-de-alimentos` · matriz: [RF-ALI-ALIMENTO-019](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-ALI-ALIMENTO-019` | `7a39304f3999c02c` | E1 | — |
| Cenário | `Marcar as refeições de um alimento da família` | `775885051b3d0ba2` | E1 | — |
| Cenário | `Marcar um alimento do catálogo base` | `d5f1fddf65fbbe87` | E1 | — |
| Cenário | `O cardápio usa o alimento nas refeições marcadas` | `77713d42fcb41164` | E1 | — |
| Cenário | `Alimento sem refeição marcada` | `146cd15397e2252b` | E1 | — |
| Cenário | `Alimento com restrição de um membro` | `cc4871622a09ce8a` | E1 | — |
| RN | `RN-ALI-ALIMENTO-021` | `5b55b0e7b5ca13dd` | E28 | ios |
| Contrato | `codigo/contratos/nutrition/events/FoodMenuMealsSet.v1.json` | `4cf71f34ab8b6466` | E1 | — |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `de0288b96110a449` | E28 | ios |
| Contrato | `codigo/contratos/nutrition/queries/GetFood.v1.json` | `26b293bf63b451fd` | E20 | — |
| Contrato | `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` | `296a8c240494d03e` | E28 | ios |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `a891ebebae4b38fd` | E28 | ios |
| Contrato | `codigo/contratos/nutrition/commands/SetFoodMenuMeals.v1.json` | `12a70637b792fabd` | E1 | — |
| Tela | `alimentacao/Alimentos` | `0b85665f226ece6a` | E28 | ios, web |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E1 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 | — |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 | — |
| Componente | `Button` | `14619664fcc3d575` | E1 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E1 | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | E1 | — |
| Componente | `Fab` | `721c3d9673ee8979` | E1 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E1 | — |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | E1 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E1 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 | — |
| Componente | `MacroSplit` | `86205948271f3231` | E1 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | E1 | — |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` | E20 | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E1 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | E3 | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 | — |
| Fluxo | `alimentacao/03-meta-restricoes-e-catalogo` | `09d021757fa3bab1` | E28 | ios, web |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-ALIMENTO-019` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Marcar as refeições de um alimento da família | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-019.test.ts` | Local (Vitest) | E26 | passou |
| C01 Marcar as refeições de um alimento da família | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-019.test.ts` | Local (Vitest) | E26 | passou |
| C01 Marcar as refeições de um alimento da família | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-019.test.tsx` | Local (Vitest) | E27 | passou |
| C02 Marcar um alimento do catálogo base | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-019.test.ts` | Local (Vitest) | E26 | passou |
| C02 Marcar um alimento do catálogo base | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-019.test.ts` | Local (Vitest) | E26 | passou |
| C02 Marcar um alimento do catálogo base | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-019.test.tsx` | Local (Vitest) | E27 | passou |
| C03 O cardápio usa o alimento nas refeições marcadas | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-019.test.ts` | Local (Vitest) | E26 | passou |
| C03 O cardápio usa o alimento nas refeições marcadas | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-019.test.ts` | Local (Vitest) | E26 | passou |
| C03 O cardápio usa o alimento nas refeições marcadas | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-alimento-019.test.tsx` | Local (Vitest) | E27 | passou |
| C03 O cardápio usa o alimento nas refeições marcadas | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-019.test.tsx` | Local (Vitest) | E27 | passou |
| C04 Alimento sem refeição marcada | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-019.test.ts` | Local (Vitest) | E26 | passou |
| C04 Alimento sem refeição marcada | web | N/A | N/A — quem decide o que entra no cardápio é o gerador do serviço; o web só mostra o cardápio pronto | — | — | — |
| C05 Alimento com restrição de um membro | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-019.test.ts` | Local (Vitest) | E26 | passou |
| C05 Alimento com restrição de um membro | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-alimento-019.test.tsx` | Local (Vitest) | E27 | passou |
| C04 Alimento sem refeição marcada | and | N/A | N/A — quem decide o que entra no cardápio é o gerador do serviço; o Android só mostra o cardápio pronto | — | — | — |
| C05 Alimento com restrição de um membro | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliAlimento019MenuTest.kt` | Local (JVM, Gradle, nuvem) | E28 | passou |
| C01 Marcar as refeições de um alimento da família | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento019Test.kt` | Local (JVM, Gradle, nuvem) | E28 | passou |
| C02 Marcar um alimento do catálogo base | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento019Test.kt` | Local (JVM, Gradle, nuvem) | E28 | passou |
| C03 O cardápio usa o alimento nas refeições marcadas | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliAlimento019MenuTest.kt` | Local (JVM, Gradle, nuvem) | E28 | passou |
| C03 O cardápio usa o alimento nas refeições marcadas | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento019Test.kt` | Local (JVM, Gradle, nuvem) | E28 | passou |
| C01 Marcar as refeições de um alimento da família | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento019Tests.swift` | Local (swift test, macOS) | E25 | passou |
| C02 Marcar um alimento do catálogo base | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento019Tests.swift` | Local (swift test, macOS) | E25 | passou |
| C03 O cardápio usa o alimento nas refeições marcadas | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliAlimento019MenuTests.swift` | Local (swift test, macOS) | E25 | passou |
| C03 O cardápio usa o alimento nas refeições marcadas | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento019Tests.swift` | Local (swift test, macOS) | E25 | passou |
| C04 Alimento sem refeição marcada | ios | N/A | N/A — quem decide o que entra no cardápio é o gerador do serviço; o iPhone só mostra o cardápio pronto | — | — | — |
| C05 Alimento com restrição de um membro | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliAlimento019MenuTests.swift` | Local (swift test, macOS) | E25 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-23 | `833e08b9` | Local (Vitest) | passou | branch `claude/project-thread-l8lig3` (PR do serviço e do contrato); command-side e query-side do `servico-alimentacao` |
| E2 | 2026-12-23 | `7fdb5751` | Local (Vitest) | passou | branch `claude/project-thread-l8lig3` (PR do web); módulos `foods` e `menu` do web-app |
| E3 | 2026-12-23 | `ee503107` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#465, depois de trazer a main; módulos `foods` e `menu` do web-app e capturas do web refeitas |
| E4 | 2026-12-24 | `82f57fef` | Local (Vitest) | passou | revisão do PR titsch-guilherme/my-family-pal#474; command-side e query-side do `servico-alimentacao`, módulos `foods` e `menu` do web-app |
| E5 | 2026-12-24 | `9dbdab46` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#489: texto sem artigo (DEC-1187), capturas refeitas e jornada E2E web 02/12 contra dev (C01 a C03); módulos `foods` e `menu` do web-app |
| E6 | 2026-12-23 | `7b3eb92b` | Local (JVM, Gradle) | passou | branch `claude/no-cardapio-android-u09xzi` (PR do Android); módulos `feature:foods` e `feature:menu` |
| E7 | 2026-12-24 | `c5397588` | Local (JVM, Gradle) | passou | revisão do PR titsch-guilherme/my-family-pal#480, na nuvem; módulos `feature:foods` e `feature:menu`, junto com a main |
| E8 | 2026-12-24 | `d1408914` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#480, com a main do PR 489 e o texto sem artigo (DEC-1187); suíte JVM inteira do Android na nuvem, 2274 testes, e capturas refeitas |
| E9 | 2026-12-24 | `3b638c1f` | Local (Vitest) | passou | branch `claude/project-thread-2eoqjc` (PR do alimento composto): o `QRY-GetFood` ganhou a composição; command-side e query-side do `servico-alimentacao`, módulos `foods` e `menu` do web-app, capturas do web refeitas |
| E10 | 2026-12-24 | `cd9fb5cd2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#580, com a main do PR 315 (nomes no idioma do app, DEC-347); command-side e query-side do `servico-alimentacao`, módulos `foods` e `menu` do web-app, capturas do web refeitas |
| E11 | 2026-12-24 | `c63b1e682` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#610: nome no idioma do app no cardápio gerado (DEC-1565), com a main do PR 580 (alimento composto); command-side e query-side do `servico-alimentacao`, módulos `foods` e `menu` do web-app |
| E12 | 2026-12-24 | `6464213e` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#610, na nuvem, pela thread autora, antes de trazer a main do PR 580; os testes do RF nos módulos `feature:foods` e `feature:menu`. O contrato só ganhou um campo opcional, que o Android ainda não manda |
| E13 | 2026-12-24 | `03ee353cb` | Local (JVM, Gradle) | passou | PR do Android que manda `locale` em `CMD-GenerateWeeklyMenu` (DEC-1565), na nuvem; suíte JVM inteira do Android, 2316 testes, com `HttpMenuGatewayTest` novo, e capturas refeitas; no manifesto só mudaram o SHA e a data |
| E14 | 2026-12-25 | `5079ec81e` | Local (Vitest) | passou | revisão do PR titsch-guilherme/my-family-pal#636, na nuvem, junto com a main (PRs 639, 646 e 516): o `QRY-GetFood` ganhou `dataSource`; command-side e query-side do `servico-alimentacao`, módulos `foods` e `menu` do web-app |
| E15 | 2026-12-25 | `759a824f2` | Local (Vitest) | passou | PR dos alimentos do dia a dia (branch `claude/project-thread-2eoqjc`), com a main dos PRs 595, 610, 612 e 613; command-side e query-side do `servico-alimentacao`, módulos `foods` e `menu` do web-app, capturas do web refeitas |
| E16 | 2026-12-25 | `afc2cfe12` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#675: o `QRY-GetWeeklyMenu` ganhou as quantidades dos ingredientes flexíveis; command-side e query-side do `servico-alimentacao` |
| E17 | 2026-12-25 | `f19c411cf` | Local (Vitest) e dev | passou | PR das jornadas 01, 04, 20 e 22 (branch `claude/jornadas-dos-alimentos-02`): o `QRY-GetFood` ganhou o campo opcional `inFamily` (PR titsch-guilherme/my-family-pal#720); command-side (417) e query-side (344) do `servico-alimentacao`, `foods` (228) e `menu` (112) do web-app; suíte E2E web do 02 contra dev, 25 de 25, com a jornada 12 e 16, sobre o deploy-dev 51746306669 (`beb2e362b`) |
| E18 | 2026-12-25 | `ac00bd08` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#755, com a main do PR 754: o `QRY-GetWeeklyMenu` ganhou o aviso `targets-changed` na descrição; suíte do Android com 2.852 testes |
| E19 | 2026-12-25 | `5981b695` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#755, sobre o contrato do PR 754 (aviso `targets-changed`): `servico-alimentacao` com 423 testes no command-side e 345 no query-side; web, foods 242 e menu 123 |
| E20 | 2026-12-25 | `3ce1a9a66` | Local (Vitest) | passou | branch `claude/project-thread-u0ky2k` (PR das porções do composto no serviço, RF-ALI-ALIMENTO-021): os contratos do composto ganharam o campo opcional `servings`; command-side (430) e query-side (346) do `servico-alimentacao` |
| E21 | 2026-12-25 | `f153428ee` | Local (swift test, macOS) | passou | PR dos alimentos no iPhone (branch `claude/project-thread-ys3azg`); pacotes `Foods` 227 de 227 e `Menu` 101 de 101 do app-ios |
| E22 | 2026-12-28 | `9a91fa2a6` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#966; serviço com o ingrediente flexível e a prévia do dia: command-side 481 e query-side 357 |
| E23 | 2026-12-28 | `568a69ec92` | Local (Vitest, nuvem) | passou | revisão do PR titsch-guilherme/my-family-pal#976, com os contratos do PR 983: `servico-alimentacao` com 497 testes no command-side e 361 no query-side; módulo `menu` do web-app 197 de 197 |
| E24 | 2026-12-28 | `568a69ec92` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#976, com a main do PR 983 (até 60 avisos e `empty-meal` nos contratos): suíte do módulo 02 inteira no Android, 3.911 testes; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E25 | 2026-12-28 | `3c0307b525` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#984; o alimento aberto pelo cardápio vem no idioma do app (DIV-2135); pacotes `Foods` 281 de 281 e `Menu` 123 de 123 do app-ios |
| E26 | 2026-12-31 | `59f41d00d` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#1125 |
| E27 | 2027-01-01 | `90ab1f90c` | Local (Vitest, nuvem) | passou | [PR 1133](https://github.com/titsch-guilherme/my-family-pal/pull/1133); web-app: foods 397, menu 227, recipes 84, teclado 70, sem falha; capturas da busca e do cardápio acima de 95% |
| E28 | 2027-01-01 | `a64e3ccf25` | Local (JVM, Gradle, nuvem) | passou | PR do `RF-ALI-CARDAPIO-021` no Android: suíte do app em dev, prod e mock, Lint e `verifyArchitecture` sem falha; capturas das telas em 95% ou mais |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-23 | validação inicial | C01, C02, C03, C04, C05 | — | E1 |
| V2 | 2026-12-23 | só web: Tela `alimentacao/Alimentos` 10d63832→41d26bc3 | C01, C02, C03, C04, C05 | — | E2 |
| V3 | 2026-12-23 | só web: Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03, C04, C05 | — | E3 |
| V4 | 2026-12-24 | Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` 8648b815→02a8cf1e | C01, C02, C03, C04, C05 | — | E4 |
| V5 | 2026-12-24 | só web: Tela `alimentacao/Alimentos` 41d26bc3→91b890bb | C01, C02, C03, C04, C05 | — | E5 |
| V6 | 2026-12-24 | só ali, web: Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` 17c9e4ec→2a65da75 | C01, C02, C03, C04, C05 | — | E9 |
| V7 | 2026-12-24 | só and: Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` falta em and | — | C01: o QRY-GetFood ganhou só o campo opcional composition, que o Android ainda não lê (o leitor ignora campos desconhecidos); C02: o QRY-GetFood ganhou só o campo opcional composition, que o Android ainda não lê (o leitor ignora campos desconhecidos); C03: o QRY-GetFood ganhou só o campo opcional composition, que o Android ainda não lê (o leitor ignora campos desconhecidos); C04: o QRY-GetFood ganhou só o campo opcional composition, que o Android ainda não lê (o leitor ignora campos desconhecidos); C05: o QRY-GetFood ganhou só o campo opcional composition, que o Android ainda não lê (o leitor ignora campos desconhecidos) | E9 |
| V8 | 2026-12-24 | só ali, web: Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` 2a65da75→73d0541b | C01, C02, C03, C04, C05 | — | E10 |
| V9 | 2026-12-24 | só and: Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` falta em and | — | C01: o QRY-GetFood só ganhou o nome no idioma do app e campos opcionais, e o Android já foi testado com eles no PR 315; C02: o QRY-GetFood só ganhou o nome no idioma do app e campos opcionais, e o Android já foi testado com eles no PR 315; C03: o QRY-GetFood só ganhou o nome no idioma do app e campos opcionais, e o Android já foi testado com eles no PR 315; C04: o QRY-GetFood só ganhou o nome no idioma do app e campos opcionais, e o Android já foi testado com eles no PR 315; C05: o QRY-GetFood só ganhou o nome no idioma do app e campos opcionais, e o Android já foi testado com eles no PR 315 | E8 |
| V10 | 2026-12-24 | Tela `alimentacao/Alimentos` 91b890bb→b02ff1df | — | C01: o protótipo ganhou só o estado detalheMarca (RF-ALI-ALIMENTO-020, r25), sem mudar os estados deste RF; C02: o protótipo ganhou só o estado detalheMarca (RF-ALI-ALIMENTO-020, r25), sem mudar os estados deste RF; C03: o protótipo ganhou só o estado detalheMarca (RF-ALI-ALIMENTO-020, r25), sem mudar os estados deste RF; C04: o protótipo ganhou só o estado detalheMarca (RF-ALI-ALIMENTO-020, r25), sem mudar os estados deste RF; C05: o protótipo ganhou só o estado detalheMarca (RF-ALI-ALIMENTO-020, r25), sem mudar os estados deste RF | E10 |
| V11 | 2026-12-24 | RN `RN-ALI-ALIMENTO-021` novo | — | C01: a regra já valia quando o RF foi validado (texto de 2026-12-20) e só não era lida porque uma linha em branco partia a tabela; C02: a regra já valia quando o RF foi validado (texto de 2026-12-20) e só não era lida porque uma linha em branco partia a tabela; C03: a regra já valia quando o RF foi validado (texto de 2026-12-20) e só não era lida porque uma linha em branco partia a tabela; C04: a regra já valia quando o RF foi validado (texto de 2026-12-20) e só não era lida porque uma linha em branco partia a tabela; C05: a regra já valia quando o RF foi validado (texto de 2026-12-20) e só não era lida porque uma linha em branco partia a tabela | E10 |
| V12 | 2026-12-24 | só ali, web: Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` ef9f23e8→3a8813e2 | C01, C02, C03, C04, C05 | — | E11 |
| V13 | 2026-12-24 | só and: Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em and | C01, C02, C03, C05 | C04: N/A no Android | E12 |
| V14 | 2026-12-25 | só ali, web: Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` 73d0541b→486cb941 | C01, C02, C03, C04, C05 | — | E14 |
| V15 | 2026-12-25 | só and: Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` falta em and | — | C01: o QRY-GetFood ganhou só o campo opcional dataSource, que o Android ainda não lê (o leitor ignora campos desconhecidos); C02: o QRY-GetFood ganhou só o campo opcional dataSource, que o Android ainda não lê (o leitor ignora campos desconhecidos); C03: o QRY-GetFood ganhou só o campo opcional dataSource, que o Android ainda não lê (o leitor ignora campos desconhecidos); C04: o QRY-GetFood ganhou só o campo opcional dataSource, que o Android ainda não lê (o leitor ignora campos desconhecidos); C05: o QRY-GetFood ganhou só o campo opcional dataSource, que o Android ainda não lê (o leitor ignora campos desconhecidos) | E13 |
| V16 | 2026-12-25 | só web: Tela `alimentacao/Alimentos` b02ff1df→93d74113 | C01, C02, C03, C04, C05 | — | E15 |
| V17 | 2026-12-25 | só and: Tela `alimentacao/Alimentos` falta em and | — | C01: o protótipo só mudou o formulário do alimento composto (DEC-1675), sem mudar os estados deste RF; C02: o protótipo só mudou o formulário do alimento composto (DEC-1675), sem mudar os estados deste RF; C03: o protótipo só mudou o formulário do alimento composto (DEC-1675), sem mudar os estados deste RF; C04: N/A no Android; C05: o protótipo só mudou o formulário do alimento composto (DEC-1675), sem mudar os estados deste RF | E12 |
| V18 | 2026-12-25 | só ali, web: Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` 02a8cf1e→cf00d232 | C01, C02, C03, C04, C05 | — | E16 |
| V19 | 2026-12-25 | só and: Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em and | — | C01: o QRY-GetWeeklyMenu ganhou só campos opcionais dos ingredientes flexíveis, que o Android ainda não lê (o leitor ignora campos desconhecidos); C02: o QRY-GetWeeklyMenu ganhou só campos opcionais dos ingredientes flexíveis, que o Android ainda não lê (o leitor ignora campos desconhecidos); C03: o QRY-GetWeeklyMenu ganhou só campos opcionais dos ingredientes flexíveis, que o Android ainda não lê (o leitor ignora campos desconhecidos); C04: N/A no Android; C05: o QRY-GetWeeklyMenu ganhou só campos opcionais dos ingredientes flexíveis, que o Android ainda não lê (o leitor ignora campos desconhecidos) | E16 |
| V20 | 2026-12-25 | só and: Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` 486cb941→c549be9b | — | C01: o QRY-GetFood ganhou só o campo opcional inFamily, que o Android ainda não lê (o leitor ignora campos desconhecidos); C02: o QRY-GetFood ganhou só o campo opcional inFamily, que o Android ainda não lê (o leitor ignora campos desconhecidos); C03: o QRY-GetFood ganhou só o campo opcional inFamily, que o Android ainda não lê (o leitor ignora campos desconhecidos); C04: o QRY-GetFood ganhou só o campo opcional inFamily, que o Android ainda não lê (o leitor ignora campos desconhecidos); C05: o QRY-GetFood ganhou só o campo opcional inFamily, que o Android ainda não lê (o leitor ignora campos desconhecidos) | E17 |
| V21 | 2026-12-25 | só ali, web: Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` falta em ali, web | C01, C02, C03, C04, C05 | — | E17 |
| V22 | 2026-12-25 | só and: Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` cf00d232→d973f4ea | C01, C02, C03, C05 | C04: N/A no Android, quem decide é o gerador do serviço | E18 |
| V23 | 2026-12-25 | só ali, web: Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em ali, web | C01, C02, C03, C04, C05 | — | E19 |
| V24 | 2026-12-25 | só ali: Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` c549be9b→26b293bf; Tela `alimentacao/Alimentos` 93d74113→fa94ae5e | C01, C02, C03, C04, C05 | — | E20 |
| V25 | 2026-12-25 | só and, web: Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` falta em and, web; Tela `alimentacao/Alimentos` falta em and, web | — | C01: os contratos do composto ganharam só o campo opcional servings, que o web e o Android ainda não leem nem mandam, e o campo novo da tela é do RF-ALI-ALIMENTO-021; C02: os contratos do composto ganharam só o campo opcional servings, que o web e o Android ainda não leem nem mandam, e o campo novo da tela é do RF-ALI-ALIMENTO-021; C03: os contratos do composto ganharam só o campo opcional servings, que o web e o Android ainda não leem nem mandam, e o campo novo da tela é do RF-ALI-ALIMENTO-021; C04: os contratos do composto ganharam só o campo opcional servings, que o web e o Android ainda não leem nem mandam, e o campo novo da tela é do RF-ALI-ALIMENTO-021; C05: os contratos do composto ganharam só o campo opcional servings, que o web e o Android ainda não leem nem mandam, e o campo novo da tela é do RF-ALI-ALIMENTO-021 | E20 |
| V26 | 2026-12-26 | Tela `alimentacao/Alimentos` fa94ae5e→1b4e5ba6; Componente `ScannerFrame` novo | — | C01: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C02: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C03: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C04: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C05: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF | E20 |
| V27 | 2026-12-26 | Tela `alimentacao/Alimentos` 1b4e5ba6→c1985651 | — | C01: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C02: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C03: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C04: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C05: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF | E20 |
| V28 | 2026-12-28 | só ali: Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` 3a8813e2→9fdac01a; Contrato `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` f958d6b7→ab3bb882; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` d973f4ea→e57a82df | C01, C02, C03, C04, C05 | — | E22 |
| V29 | 2026-12-28 | só and, ios, web: Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em and, ios, web; Contrato `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` falta em and, ios, web; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em and, ios, web | — | C01: os campos novos dos contratos são opcionais, o aplicativo publicado não os lê, e a tela não mudou; C02: os campos novos dos contratos são opcionais, o aplicativo publicado não os lê, e a tela não mudou; C03: os campos novos dos contratos são opcionais, o aplicativo publicado não os lê, e a tela não mudou; C04: os campos novos dos contratos são opcionais, o aplicativo publicado não os lê, e a tela não mudou; C05: os campos novos dos contratos são opcionais, o aplicativo publicado não os lê, e a tela não mudou | E22 |
| V30 | 2026-12-28 | só ali: Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` 9fdac01a→dcec9ebe; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` e57a82df→92f8b102 | C01, C02, C03, C04, C05 | — | E23 |
| V31 | 2026-12-28 | só and: Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em and, ios, web; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em and, ios, web | C01, C02, C03, C05 | C04: N/A no Android, quem decide é o gerador do serviço | E24 |
| V32 | 2026-12-28 | só ios, web: Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em ios, web; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em ios, web | — | C01: os contratos do cardápio só ganharam o limite de 60 avisos e o código `empty-meal`, que este RF não usa; C02: os contratos do cardápio só ganharam o limite de 60 avisos e o código `empty-meal`, que este RF não usa; C03: os contratos do cardápio só ganharam o limite de 60 avisos e o código `empty-meal`, que este RF não usa; C04: os contratos do cardápio só ganharam o limite de 60 avisos e o código `empty-meal`, que este RF não usa; C05: os contratos do cardápio só ganharam o limite de 60 avisos e o código `empty-meal`, que este RF não usa | E23 |
| V33 | 2026-12-31 | só ali: RN `RN-ALI-ALIMENTO-021` 150df074→5b55b0e7; Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` dcec9ebe→de0288b9; Contrato `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` ab3bb882→296a8c24; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` 92f8b102→a891ebeb | C01, C02, C03, C04, C05 | — | E26 |
| V34 | 2027-01-01 | só web: RN `RN-ALI-ALIMENTO-021` falta em and, ios, web; Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em and, ios, web; Contrato `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` falta em and, ios, web; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em and, ios, web | C01, C02, C03, C04, C05 | — | E27 |
| V35 | 2027-01-01 | só and: RN `RN-ALI-ALIMENTO-021` falta em and, ios; Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em and, ios; Contrato `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` falta em and, ios; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em and, ios | C01, C02, C03, C04, C05 | — | E28 |
| V36 | 2027-01-01 | só and: RN `RN-ALI-ALIMENTO-021` falta em ios; Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em ios; Contrato `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` falta em ios; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em ios; Tela `alimentacao/Alimentos` c1985651→0b85665f; Fluxo `alimentacao/03-meta-restricoes-e-catalogo` novo | — | C01: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C02: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C03: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C04: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C05: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue | E28 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Serviço, contrato e web. Android e iOS (capturas de C01 e C02 e E2E de C01, C02 e C03) entram nos PRs de cada plataforma.
