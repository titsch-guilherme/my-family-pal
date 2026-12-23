---
id: VAL-RF-APP-NAV-005
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-NAV-005
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-20
---

# Validação — RF-APP-NAV-005 Onde a navegação aparece e onde some

Requisito: [RF-APP-NAV-005](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario/README.md#rf-app-nav-005--onde-a-navegação-aparece-e-onde-some) · capacidade `navegacao-principal` · matriz: [RF-APP-NAV-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-APP-NAV-005` | `4052db398d46770a` | E2 | — |
| Cenário | `Telas de entrada sem navegação` | `9f1d9d76cf5200ae` | E2 | — |
| Cenário | `Telas raiz com navegação` | `6968b8779efa584b` | E2 | — |
| Cenário | `Tela interna no celular` | `ca2bb28204e51cfa` | E2 | — |
| Cenário | `Tela interna em tela larga` | `da8661234c86c038` | E2 | — |
| Cenário | `Teclado aberto` | `a4c68213f53e44d1` | E2 | — |
| RN | `RN-APP-NAV-006` | `829cc01efcb5ad6c` | E2 | — |
| Tela | `compartilhado/NavegacaoPrincipal` | `80f0209a67f93ed1` | E12 | ios |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E4 | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E4 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E12 | ios |
| Componente | `IconButton` | `9f61e15a74322502` | E2 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E9 | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E9 | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E4 | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | E2 | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-NAV-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Telas de entrada sem navegação | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C01 Telas de entrada sem navegação | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E12 | passou |
| C01 Telas de entrada sem navegação | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/roteiro-de-captura.json` | Local (Chromium) | E12 | passou |
| C03 Tela interna no celular | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E12 | passou |
| C04 Tela interna em tela larga | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E12 | passou |
| C01 Telas de entrada sem navegação | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E10 | passou |
| C01 Telas de entrada sem navegação | ios | mockado (app Mock, tela hospedada) | `codigo/apps/app-ios/MyFamilyPalMockTests/NavigationSnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E10 | passou |
| C02 Telas raiz com navegação | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C02 Telas raiz com navegação | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E10 | passou |
| C02 Telas raiz com navegação | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E12 | passou |
| C03 Tela interna no celular | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C03 Tela interna no celular | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E10 | passou |
| C04 Tela interna em tela larga | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C04 Tela interna em tela larga | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E10 | passou |
| C05 Teclado aberto | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C05 Teclado aberto | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E10 | passou |
| C05 Teclado aberto | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/NavigationUITests.swift` | Local (Xcode, simulador de iPhone) | E10 | passou |
| C05 Teclado aberto | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E12 | passou |
| C01 Telas de entrada sem navegação | and | screenshot (Roborazzi, app Mock) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/capturas/NavigationEntryScreenshotTest.kt` | Local (JVM, Gradle, app Mock) | E11 | passou |
| C05 Teclado aberto | and | mockado (app Mock no JVM, Robolectric) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/NavigationSectionsMockedTest.kt` | Local (JVM, Gradle, app Mock) | E11 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `d7a7c448` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E2 | 2026-12-12 | `14f79b35` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E3 | 2026-12-12 | `338c0cf8` | Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS) | passou | PR titsch-guilherme/my-family-pal#48; suítes do 00 todas verdes (Android 246 + Maestro 10, iOS 42 + 87 + Maestro 10, web 86 + 60 + 28 + 25); anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E4 | 2026-12-17 | `b802ca6c` | Local macOS: Vitest e Chromium, Gradle JVM (Android) e swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#256; web 620 testes, Android 581, iOS 359 (86 + 168 + 92 + 13 de captura); nenhuma falha |
| E5 | 2026-12-17 | `3b5b1945` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: shell 79 testes; captura `nav-entrada` |
| E6 | 2026-12-17 | `1833398ad` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: shell 80, família 158, metas 104, alimentos 129, treinos 164, receitas 31, ui-web 84 e navegação 44 testes; `check-keyboard.mjs` com 16 conferências; 28 capturas comparadas, todas acima de 95% |
| E7 | 2026-12-18 | `268ec3a2f` | Local macOS: Xcode, simulador de iPhone e swift test | passou | PR titsch-guilherme/my-family-pal#266; iPhone: interface (teclado esconde a barra, membro e seção mantidos em Saúde), tela hospedada (gaveta, ação indisponível, entrada, Mais) e swift test; capturas 115 de 115 |
| E8 | 2026-12-18 | `fc48844b9` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#266; web depois de trazer a main com o PR 334: shell 133, navegação 53, família 178, ui-web 90, receitas 35, alimentos 144 e teclado 16 testes; capturas `nav-*` do web refeitas na main depois do PR 334 (commit c94a143ce), comparadas com o protótipo novo |
| E9 | 2026-12-18 | `78e4834e3` | Local (JVM, Gradle) | passou | Android unit-jvm do 00 na main com os PRs 334 e 266: 1117 testes, nenhuma falha, capturas Roborazzi gravadas de novo |
| E10 | 2026-12-18 | `b0ec0bdd7` | Local macOS: Xcode, simulador iPhone 18 Pro Max, swift test e Maestro | passou | PR titsch-guilherme/my-family-pal#355 depois de trazer a main com o PR 357; iPhone com a tela Preferências: Core 112, Família 228, Metas 92 e Treinos (sem rede) 17 testes; tela hospedada `NavigationSnapshotTests` 21 de 21; interface `NavigationUITests` 8 de 8 (abrindo Personalizar navegação por Preferências; o simulador foi apagado e reconfigurado porque, depois do reinício do Mac, não apresentava o teclado de software); jornadas do Maestro no iPhone contra dev: 00 (1 de 1) e 01 (4 de 4); capturas do 00 no iPhone refeitas e comparadas, 112 de 115 aprovadas, todas as deste PR acima de 95% |
| E11 | 2026-12-20 | `5c1465a2f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#393; Android unit-jvm do 00: 1240 testes, nenhuma falha; testes mockados da navegação (app Mock inteiro no JVM) e capturas Roborazzi do roteiro, 118 de 118 acima de 95% |
| E12 | 2026-12-20 | `b70badbb7` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#393 com a main de 2026-12-20: shell 135, navegação 55, família 182, metas 115, alimentos 161, receitas 36, treinos 275, ui-web 91 e teclado 16 testes; nenhuma falha |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-12 | validação inicial | C01, C02, C03, C04, C05 | — | E2 |
| V2 | 2026-12-12 | Tela `compartilhado/NavegacaoPrincipal` 0902a098→6c0eaae2 | C01, C02, C03, C04, C05 | — | E3 |
| V3 | 2026-12-16 | Tela `compartilhado/NavegacaoPrincipal` 6c0eaae2→5bd0f43f; Componente `ActionDock` 8b6041c4→d67f7589; Componente `Checkbox` novo; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→3bc0c698 | C01, C02, C03, C04, C05 | — | E4 |
| V4 | 2026-12-17 | só web: Tela `compartilhado/NavegacaoPrincipal` 5bd0f43f→43a54089; Componente `Chip` novo; Componente `NavigationRail` 4feab192→6018bfc4; Componente `ProgressBar` novo | C01, C02, C03, C04, C05 | — | E6 |
| V5 | 2026-12-17 | só ios: Tela `compartilhado/NavegacaoPrincipal` falta em and, ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `ProgressBar` falta em and, ios | C01, C02, C03, C04, C05 | — | E7 |
| V6 | 2026-12-18 | só web: Tela `compartilhado/NavegacaoPrincipal` 43a54089→716e1995; Componente `Chip` falta em and; Componente `NavigationRail` falta em and; Componente `ProgressBar` falta em and | C01, C02, C03, C04, C05 | — | E8 |
| V7 | 2026-12-18 | só and: Tela `compartilhado/NavegacaoPrincipal` falta em and, ios; Componente `Chip` falta em and; Componente `NavigationRail` falta em and; Componente `ProgressBar` falta em and | C01, C02, C03, C04, C05 | — | E9 |
| V8 | 2026-12-18 | só ios: Tela `compartilhado/NavegacaoPrincipal` falta em ios | C01, C02, C03, C04 | C05: este PR não muda o teclado nem a barra, a unidade AppRouterTests e a jornada 00/01 do Maestro no iPhone passam em E10, e o teste de interface keyboardHidesTheBar falha igual na main neste Mac depois do reinício e fica em E7 | E10 |
| V9 | 2026-12-20 | só and: Tela `compartilhado/NavegacaoPrincipal` 716e1995→80f0209a; Componente `Chip` e8dd6477→7b4bc821 | C01, C02, C03, C04, C05 | — | E11 |
| V10 | 2026-12-20 | só web: Tela `compartilhado/NavegacaoPrincipal` falta em ios, web; Componente `Chip` falta em ios, web | C01, C02, C03, C04, C05 | — | E12 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
