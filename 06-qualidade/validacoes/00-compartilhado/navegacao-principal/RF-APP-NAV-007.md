---
id: VAL-RF-APP-NAV-007
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-NAV-007
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-APP-NAV-007 Seções dentro de um destino, com voltar entre seções

Requisito: [RF-APP-NAV-007](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario/README.md#rf-app-nav-007--seções-dentro-de-um-destino-com-voltar-entre-seções) · capacidade `navegacao-principal` · matriz: [RF-APP-NAV-007](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-APP-NAV-007` | `e835391d4258b40f` | E2 | — |
| Cenário | `Seções de Saúde` | `33a6145ce2f01dc3` | E2 | — |
| Cenário | `O membro escolhido acompanha a troca de seção` | `a8ba002a418112b9` | E2 | — |
| Cenário | `Seção lembrada ao voltar ao destino` | `8b1be822f137e55e` | E2 | — |
| Cenário | `Seções na gaveta` | `0bddceef923c40e8` | E2 | — |
| Cenário | `Seções de Alimentação (decidido em 2026-12-10, APP-P-03; Diário decidido em 2026-12-12, ALI-P-35)` | `7afa877cb6e4610b` | E14 | — |
| Cenário | `Voltar do Android leva à seção anterior` | `3154bc15cdb50537` | E2 | — |
| Cenário | `Voltar do navegador leva à seção anterior` | `5ed18dab879d5235` | E2 | — |
| Cenário | `Na primeira seção aberta, vale o voltar da navegação principal` | `9bc6c8b08bb993b5` | E2 | — |
| Cenário | `Trocar de seção pelo seletor também empilha` | `849ca74a066e51af` | E2 | — |
| RN | `RN-APP-NAV-008` | `cd1ce751fb4d43b2` | E14 | — |
| Tela | `compartilhado/NavegacaoPrincipal` | `c80090f4133ecc44` | E20 | ios, web |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E5 | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E4 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E14 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E2 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E9 | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E9 | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E5 | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | E16 | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-NAV-007` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Seções de Saúde | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C01 Seções de Saúde | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/DestinationsTests.swift` | Local (swift test, macOS) | E18 | passou |
| C01 Seções de Saúde | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E19 | passou |
| C03 Seção lembrada ao voltar ao destino | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C03 Seção lembrada ao voltar ao destino | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E19 | passou |
| C04 Seções na gaveta | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E19 | passou |
| C05 Seções de Alimentação (decidido em 2026-12-10, APP-P-03; Diário decidido em 2026-12-12, ALI-P-35) | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/DestinationsTests.swift` | Local (swift test, macOS) | E18 | passou |
| C05 Seções de Alimentação (decidido em 2026-12-10, APP-P-03; Diário decidido em 2026-12-12, ALI-P-35) | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E19 | passou |
| C06 Voltar do Android leva à seção anterior | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C08 Na primeira seção aberta, vale o voltar da navegação principal | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C09 Trocar de seção pelo seletor também empilha | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C03 Seção lembrada ao voltar ao destino | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E18 | passou |
| C03 Seção lembrada ao voltar ao destino | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/NavigationUITests.swift` | Local (Xcode, simulador de iPhone) | E18 | passou |
| C04 Seções na gaveta | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C04 Seções na gaveta | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E18 | passou |
| C04 Seções na gaveta | ios | mockado (app Mock, tela hospedada) | `codigo/apps/app-ios/MyFamilyPalMockTests/NavigationSnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E18 | passou |
| C05 Seções de Alimentação (decidido em 2026-12-10, APP-P-03; Diário decidido em 2026-12-12, ALI-P-35) | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C07 Voltar do navegador leva à seção anterior | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E19 | passou |
| C02 O membro escolhido acompanha a troca de seção | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/NavigationUITests.swift` | Local (Xcode, simulador de iPhone) | E18 | passou |
| C02 O membro escolhido acompanha a troca de seção | web | mockado (React + shell) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E19 | passou |
| C06 Voltar do Android leva à seção anterior | ios | — | N/A — cenário do voltar do Android; no web o voltar do navegador é o C07 e no iOS não há voltar do sistema | — | E3 | passou |
| C06 Voltar do Android leva à seção anterior | web | — | N/A — cenário do voltar do Android; no web o voltar do navegador é o C07 e no iOS não há voltar do sistema | — | E3 | passou |
| C08 Na primeira seção aberta, vale o voltar da navegação principal | ios | — | N/A — cenário do voltar do Android; no web o voltar do navegador é o C07 e no iOS não há voltar do sistema | — | E3 | passou |
| C08 Na primeira seção aberta, vale o voltar da navegação principal | web | — | N/A — cenário do voltar do Android; no web o voltar do navegador é o C07 e no iOS não há voltar do sistema | — | E3 | passou |
| C09 Trocar de seção pelo seletor também empilha | ios | — | N/A — cenário do voltar do Android; no web o voltar do navegador é o C07 e no iOS não há voltar do sistema | — | E3 | passou |
| C09 Trocar de seção pelo seletor também empilha | web | — | N/A — cenário do voltar do Android; no web o voltar do navegador é o C07 e no iOS não há voltar do sistema | — | E3 | passou |
| C07 Voltar do navegador leva à seção anterior | and | — | N/A — cenário do voltar do navegador (web-app) | — | E3 | passou |
| C07 Voltar do navegador leva à seção anterior | ios | — | N/A — cenário do voltar do navegador (web-app) | — | E3 | passou |
| C02 O membro escolhido acompanha a troca de seção | and | mockado (app Mock no JVM, Robolectric) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/NavigationSectionsMockedTest.kt` | Local (JVM, Gradle, app Mock) | E20 | passou |
| C03 Seção lembrada ao voltar ao destino | and | mockado (app Mock no JVM, Robolectric) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/NavigationSectionsMockedTest.kt` | Local (JVM, Gradle, app Mock) | E20 | passou |
| C04 Seções na gaveta | and | mockado (app Mock no JVM, Robolectric) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/NavigationSectionsMockedTest.kt` | Local (JVM, Gradle, app Mock) | E20 | passou |
| C06 Voltar do Android leva à seção anterior | and | mockado (app Mock no JVM, Robolectric) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/NavigationSectionsMockedTest.kt` | Local (JVM, Gradle, app Mock) | E20 | passou |
| C08 Na primeira seção aberta, vale o voltar da navegação principal | and | mockado (app Mock no JVM, Robolectric) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/NavigationSectionsMockedTest.kt` | Local (JVM, Gradle, app Mock) | E20 | passou |
| C09 Trocar de seção pelo seletor também empilha | and | mockado (app Mock no JVM, Robolectric) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/NavigationSectionsMockedTest.kt` | Local (JVM, Gradle, app Mock) | E20 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `d7a7c448` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E2 | 2026-12-12 | `14f79b35` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E3 | 2026-12-12 | `338c0cf8` | Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS) | passou | PR titsch-guilherme/my-family-pal#48; suítes do 00 todas verdes (Android 246 + Maestro 10, iOS 42 + 87 + Maestro 10, web 86 + 60 + 28 + 25); anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E4 | 2026-12-17 | `a3072a99` | Local macOS: Vitest, Gradle JVM (Android) e swift test (iOS) | passou | main depois do PR titsch-guilherme/my-family-pal#260; Android `core/navigation` 49 testes; iOS `Core` 88 (swift test); web-app shell 77; nenhuma falha |
| E5 | 2026-12-17 | `b802ca6c` | Local macOS: Vitest e Chromium, Gradle JVM (Android) e swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#256; web 620 testes, Android 581, iOS 359 (86 + 168 + 92 + 13 de captura); nenhuma falha |
| E6 | 2026-12-17 | `1833398ad` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: shell 80, família 158, metas 104, alimentos 129, treinos 164, receitas 31, ui-web 84 e navegação 44 testes; `check-keyboard.mjs` com 16 conferências; 28 capturas comparadas, todas acima de 95% |
| E7 | 2026-12-18 | `268ec3a2f` | Local macOS: Xcode, simulador de iPhone e swift test | passou | PR titsch-guilherme/my-family-pal#266; iPhone: interface (teclado esconde a barra, membro e seção mantidos em Saúde), tela hospedada (gaveta, ação indisponível, entrada, Mais) e swift test; capturas 115 de 115 |
| E8 | 2026-12-18 | `fc48844b9` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#266; web depois de trazer a main com o PR 334: shell 133, navegação 53, família 178, ui-web 90, receitas 35, alimentos 144 e teclado 16 testes |
| E9 | 2026-12-18 | `78e4834e3` | Local (JVM, Gradle) | passou | Android unit-jvm do 00 na main com os PRs 334 e 266: 1117 testes, nenhuma falha, capturas Roborazzi gravadas de novo |
| E10 | 2026-12-18 | `b0ec0bdd7` | Local macOS: Xcode, simulador iPhone 18 Pro Max, swift test e Maestro | passou | PR titsch-guilherme/my-family-pal#355 depois de trazer a main com o PR 357; iPhone com a tela Preferências: Core 112, Família 228, Metas 92 e Treinos (sem rede) 17 testes; tela hospedada `NavigationSnapshotTests` 21 de 21; interface `NavigationUITests` 8 de 8 (abrindo Personalizar navegação por Preferências; o simulador foi apagado e reconfigurado porque, depois do reinício do Mac, não apresentava o teclado de software); jornadas do Maestro no iPhone contra dev: 00 (1 de 1) e 01 (4 de 4); capturas do 00 no iPhone refeitas e comparadas, 112 de 115 aprovadas, todas as deste PR acima de 95% |
| E11 | 2026-12-19 | `848d1b657` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#373; web com Diário primeiro na Alimentação: shell 135, navegação 55, família 178, metas 105, alimentos 158, receitas 35, treinos 248, ui-web 90 e teclado 16 testes; 15 capturas do 00 comparadas, todas acima de 95% |
| E12 | 2026-12-20 | `47dc8d19a` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#373 na revisão, com a main depois dos PRs 372, 381 e 379 (o Chip ganhou a variante Removível na r31 do 03): shell 135, navegação 55, família 181, metas 105, alimentos 158, receitas 36, treinos 249, ui-web 91 e teclado 16 testes; nenhuma falha |
| E13 | 2026-12-20 | `5c1465a2f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#393; Android unit-jvm do 00: 1240 testes, nenhuma falha; testes mockados da navegação (app Mock inteiro no JVM) e capturas Roborazzi do roteiro, 118 de 118 acima de 95% |
| E14 | 2026-12-26 | `15e5e1daa` | Local macOS: Xcode, simulador de iPhone e swift test; jornada contra dev | passou | PR titsch-guilherme/my-family-pal#729; iPhone com Diário primeiro na Alimentação: Core 131, Família 248 e Metas 105 testes; tela hospedada, interface e capturas do 00: 48 de 48; capturas `nav-secoes`, `nav-secoes-alimentacao` e `nav-secoes-gaveta` entre 95,6% e 98,0%; jornada 00/01 contra dev passou |
| E15 | 2026-12-26 | `15e5e1daa` | Local (JVM, Gradle); jornada contra dev no emulador | passou | PR titsch-guilherme/my-family-pal#729; Android unit-jvm do 00: 1338 testes, nenhuma falha; jornada 00/01 contra dev passou |
| E16 | 2026-12-26 | `0e9899132` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#729; web do 00: 13 suítes, 1506 testes, nenhuma falha (shell 157, navegação 78, família 199, metas 126, ui-web 135, treinos 409, receitas 70, alimentos 257) |
| E17 | 2026-12-26 | `61e1fe17e` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#729 com a main depois da junção; o protótipo ganhou dois itens na lista de Preferências, que nenhum critério deste RF usa; Android unit-jvm do 00: 1339 testes, nenhuma falha |
| E18 | 2026-12-26 | `61e1fe17e` | Local macOS: Xcode, simulador de iPhone e swift test | passou | PR titsch-guilherme/my-family-pal#729 com a main depois da junção; o protótipo ganhou dois itens na lista de Preferências, que nenhum critério deste RF usa; iPhone do 00: core 131, família 248, metas 105 testes, nenhuma falha; moldura 46 de 48, com todos os testes deste RF passando (as 2 falhas são do teclado: RF-APP-TELA-001 C04 e RF-APP-NAV-005 C05) |
| E19 | 2026-12-26 | `61e1fe17e` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#729 com a main depois da junção; o protótipo ganhou dois itens na lista de Preferências, que nenhum critério deste RF usa; web: shell 160 e navegação 78 testes, nenhuma falha |
| E20 | 2027-01-01 | `c6f23a39a5` | Local (JVM, Gradle, nuvem) | passou | [PR 1123](https://github.com/titsch-guilherme/my-family-pal/pull/1123): a aba Assistente no Android de dev (DEC-2671); Android unit-jvm do 00: 2161 testes, nenhuma falha; capturas nav-secoes, nav-secoes-alimentacao e nav-secoes-gaveta refeitas, todas em 95% ou mais |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-12 | validação inicial | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E2 |
| V2 | 2026-12-12 | Tela `compartilhado/NavegacaoPrincipal` 0902a098→6c0eaae2 | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E3 |
| V3 | 2026-12-16 | Cenário `Seções de Alimentação (decidido em 2026-12-10, APP-P-03; Diário decidido em 2026-12-12, ALI-P-35)` f92caf2a→f8b6f81a; RN `RN-APP-NAV-008` 8a300cd5→1574ec40; Tela `compartilhado/NavegacaoPrincipal` 6c0eaae2→2277e5bf; Componente `Checkbox` novo; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→d93df143 | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E4 |
| V4 | 2026-12-16 | Tela `compartilhado/NavegacaoPrincipal` 2277e5bf→5bd0f43f; Componente `ActionDock` 8b6041c4→d67f7589; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E5 |
| V5 | 2026-12-17 | só web: Tela `compartilhado/NavegacaoPrincipal` 5bd0f43f→43a54089; Componente `Chip` novo; Componente `NavigationRail` 4feab192→6018bfc4; Componente `ProgressBar` novo | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E6 |
| V6 | 2026-12-17 | só ios: Tela `compartilhado/NavegacaoPrincipal` falta em and, ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `ProgressBar` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E7 |
| V7 | 2026-12-18 | só web: Tela `compartilhado/NavegacaoPrincipal` 43a54089→716e1995; Componente `Chip` falta em and; Componente `NavigationRail` falta em and; Componente `ProgressBar` falta em and | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E8 |
| V8 | 2026-12-18 | só and: Tela `compartilhado/NavegacaoPrincipal` falta em and, ios; Componente `Chip` falta em and; Componente `NavigationRail` falta em and; Componente `ProgressBar` falta em and | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E9 |
| V9 | 2026-12-18 | só ios: Tela `compartilhado/NavegacaoPrincipal` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E10 |
| V10 | 2026-12-19 | só web: Cenário `Seções de Alimentação (decidido em 2026-12-10, APP-P-03; Diário decidido em 2026-12-12, ALI-P-35)` f8b6f81a→7afa877c; RN `RN-APP-NAV-008` 1574ec40→cd1ce751; Tela `compartilhado/NavegacaoPrincipal` 716e1995→80f0209a | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E11 |
| V11 | 2026-12-19 | só web: Cenário `Seções de Alimentação (decidido em 2026-12-10, APP-P-03; Diário decidido em 2026-12-12, ALI-P-35)` falta em and, ios; RN `RN-APP-NAV-008` falta em and, ios; Tela `compartilhado/NavegacaoPrincipal` falta em and, ios; Componente `Chip` e8dd6477→7b4bc821 | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E12 |
| V12 | 2026-12-20 | só and: Cenário `Seções de Alimentação (decidido em 2026-12-10, APP-P-03; Diário decidido em 2026-12-12, ALI-P-35)` falta em and, ios; RN `RN-APP-NAV-008` falta em and, ios; Tela `compartilhado/NavegacaoPrincipal` falta em and, ios; Componente `Chip` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E13 |
| V13 | 2026-12-26 | só ios: Cenário `Seções de Alimentação (decidido em 2026-12-10, APP-P-03; Diário decidido em 2026-12-12, ALI-P-35)` falta em ios; RN `RN-APP-NAV-008` falta em ios; Tela `compartilhado/NavegacaoPrincipal` falta em ios; Componente `Chip` falta em ios; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E14 |
| V14 | 2026-12-26 | só and: Componente `Snackbar` falta em and, web | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E15 |
| V15 | 2026-12-26 | só web: Componente `Snackbar` falta em web | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E16 |
| V16 | 2026-12-26 | só and: Tela `compartilhado/NavegacaoPrincipal` 80f0209a→277dd7c8 | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E17 |
| V17 | 2026-12-26 | só ios: Tela `compartilhado/NavegacaoPrincipal` falta em ios, web | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E18 |
| V18 | 2026-12-26 | só web: Tela `compartilhado/NavegacaoPrincipal` falta em web | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E19 |
| V19 | 2027-01-01 | só and: Tela `compartilhado/NavegacaoPrincipal` 277dd7c8→c80090f4 | C01, C02, C03, C04, C05, C06, C07, C08, C09 | — | E20 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
