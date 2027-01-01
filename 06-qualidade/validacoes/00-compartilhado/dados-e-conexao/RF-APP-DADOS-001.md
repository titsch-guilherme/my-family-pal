---
id: VAL-RF-APP-DADOS-001
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-DADOS-001
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-APP-DADOS-001 Abrir com o que está guardado e atualizar sozinho

Requisito: [RF-APP-DADOS-001](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario/README.md#rf-app-dados-001--abrir-com-o-que-está-guardado-e-atualizar-sozinho) · capacidade `dados-e-conexao` · matriz: [RF-APP-DADOS-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-APP-DADOS-001` | `09e1c5cfac94c8a0` | E3 |
| Cenário | `Abrir com o que está guardado` | `cc8139db5424ad86` | E1 |
| Cenário | `Primeira vez no aparelho` | `4a249b71b46a019a` | E3 |
| Cenário | `Primeira vez com movimento reduzido` | `ba1ff0088b745f69` | E3 |
| Cenário | `Carga rápida não pisca` | `a05590a583541f88` | E3 |
| Cenário | `Navegador` | `ac0053ed22ef10bb` | E1 |
| RN | `RN-APP-DADOS-001` | `6e5e995beb3f6350` | E1 |
| RN | `RN-APP-DADOS-002` | `a60f50837ce2ae90` | E1 |
| RN | `RN-APP-DADOS-007` | `41b7043c50e595a9` | E7 |
| Tela | `compartilhado/DadosEConexao` | `624d0043ef398bd0` | E11 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E7 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E11 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E1 |
| Componente | `Skeleton` | `8c231d77db883013` | E7 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E11 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-DADOS-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Abrir com o que está guardado | and | unidade | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/DataAndConnectionTest.kt` | Local (JVM, Gradle) | E16 | passou |
| C01 Abrir com o que está guardado | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/DataAndConnectionTest.kt` | Local (JVM, Gradle) | E16 | passou |
| C01 Abrir com o que está guardado | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAppDados001Test.kt` | Local (JVM, Gradle) | E15 | passou |
| C01 Abrir com o que está guardado | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAppDados001Test.kt` | Local (JVM, Gradle) | E15 | passou |
| C01 Abrir com o que está guardado | ios | unidade | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DataAndConnectionTests.swift` | Local (swift test, macOS) | E14 | passou |
| C01 Abrir com o que está guardado | ios | mockado (SwiftUI + ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfAppDadosSkeletonAnd006Tests.swift` | Local (swift test, macOS) | E14 | passou |
| C01 Abrir com o que está guardado | ios | mockado (SwiftUI + ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAppDados001Tests.swift` | Local (swift test, macOS) | E14 | passou |
| C01 Abrir com o que está guardado | ios | mockado (SwiftUI + ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAppDados001Tests.swift` | Local (swift test, macOS) | E14 | passou |
| C01 Abrir com o que está guardado | web | unitário (Vitest) | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E10 | passou |
| C01 Abrir com o que está guardado | web | mockado (React + gateway em memória) | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E10 | passou |
| C01 Abrir com o que está guardado | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/00-compartilhado/01-navegacao-e-dados.spec.mjs` | dev | E17 | passou |
| C02 Primeira vez no aparelho | and | unidade | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/DataAndConnectionTest.kt` | Local (JVM, Gradle) | E16 | passou |
| C02 Primeira vez no aparelho | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/DataAndConnectionTest.kt` | Local (JVM, Gradle) | E16 | passou |
| C02 Primeira vez no aparelho | and | screenshot (Roborazzi) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/capturas/FamilyScreenshotTest.kt` | Local (JVM, Gradle) | E16 | passou |
| C02 Primeira vez no aparelho | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAppDados001Test.kt` | Local (JVM, Gradle) | E15 | passou |
| C02 Primeira vez no aparelho | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAppDados001Test.kt` | Local (JVM, Gradle) | E15 | passou |
| C02 Primeira vez no aparelho | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAppDados001Test.kt` | Local (JVM, Gradle) | E15 | passou |
| C02 Primeira vez no aparelho | ios | unidade | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DataAndConnectionTests.swift` | Local (swift test, macOS) | E14 | passou |
| C02 Primeira vez no aparelho | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPDesignSystemTests/SkeletonTests.swift` | Local (swift test, macOS) | E14 | passou |
| C02 Primeira vez no aparelho | ios | mockado (SwiftUI + ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfAppDadosSkeletonAnd006Tests.swift` | Local (swift test, macOS) | E14 | passou |
| C02 Primeira vez no aparelho | ios | screenshot (simulador de iPhone) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilySnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E14 | passou |
| C02 Primeira vez no aparelho | ios | mockado (SwiftUI + ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAppDados001Tests.swift` | Local (swift test, macOS) | E14 | passou |
| C02 Primeira vez no aparelho | ios | mockado (SwiftUI + ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAppDados001Tests.swift` | Local (swift test, macOS) | E14 | passou |
| C02 Primeira vez no aparelho | ios | mockado (SwiftUI + ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAppDados001Tests.swift` | Local (swift test, macOS) | E14 | passou |
| C02 Primeira vez no aparelho | web | mockado (React + gateway em memória) | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E10 | passou |
| C02 Primeira vez no aparelho | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/roteiro-de-captura.json` | Local (Chromium) | E10 | passou |
| C02 Primeira vez no aparelho | web | mockado (React + gateway em memória) | `codigo/apps/web-app/modules/foods/tests/rf-app-dados-001.test.tsx` | Local (Vitest) | E10 | passou |
| C02 Primeira vez no aparelho | web | mockado (React + gateway em memória) | `codigo/apps/web-app/modules/menu/tests/rf-app-dados-001.test.tsx` | Local (Vitest) | E10 | passou |
| C02 Primeira vez no aparelho | web | mockado (React + gateway em memória) | `codigo/apps/web-app/modules/recipes/tests/rf-app-dados-001.test.tsx` | Local (Vitest) | E10 | passou |
| C03 Primeira vez com movimento reduzido | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/DataAndConnectionTest.kt` | Local (JVM, Gradle) | E16 | passou |
| C03 Primeira vez com movimento reduzido | and | screenshot (Roborazzi) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/capturas/FamilyScreenshotTest.kt` | Local (JVM, Gradle) | E16 | passou |
| C03 Primeira vez com movimento reduzido | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAppDados001Test.kt` | Local (JVM, Gradle) | E15 | passou |
| C03 Primeira vez com movimento reduzido | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAppDados001Test.kt` | Local (JVM, Gradle) | E15 | passou |
| C03 Primeira vez com movimento reduzido | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAppDados001Test.kt` | Local (JVM, Gradle) | E15 | passou |
| C03 Primeira vez com movimento reduzido | ios | mockado (SwiftUI + ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfAppDadosSkeletonAnd006Tests.swift` | Local (swift test, macOS) | E14 | passou |
| C03 Primeira vez com movimento reduzido | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPDesignSystemTests/SkeletonTests.swift` | Local (swift test, macOS) | E14 | passou |
| C03 Primeira vez com movimento reduzido | ios | screenshot (simulador de iPhone) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilySnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E14 | passou |
| C03 Primeira vez com movimento reduzido | ios | mockado (SwiftUI + ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAppDados001Tests.swift` | Local (swift test, macOS) | E14 | passou |
| C03 Primeira vez com movimento reduzido | ios | mockado (SwiftUI + ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAppDados001Tests.swift` | Local (swift test, macOS) | E14 | passou |
| C03 Primeira vez com movimento reduzido | web | mockado (React + gateway em memória) | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E10 | passou |
| C03 Primeira vez com movimento reduzido | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/roteiro-de-captura.json` | Local (Chromium) | E10 | passou |
| C04 Carga rápida não pisca | and | unidade | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/DataAndConnectionTest.kt` | Local (JVM, Gradle) | E16 | passou |
| C04 Carga rápida não pisca | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAppDados001Test.kt` | Local (JVM, Gradle) | E15 | passou |
| C04 Carga rápida não pisca | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAppDados001Test.kt` | Local (JVM, Gradle) | E15 | passou |
| C04 Carga rápida não pisca | and | unidade | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAppDados001Test.kt` | Local (JVM, Gradle) | E15 | passou |
| C04 Carga rápida não pisca | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPDesignSystemTests/SkeletonTests.swift` | Local (swift test, macOS) | E14 | passou |
| C04 Carga rápida não pisca | web | unitário (Vitest) | `codigo/pacotes/ui-web/tests/skeleton.test.tsx` | Local (Vitest) | E10 | passou |
| C04 Carga rápida não pisca | web | unitário (tela, Vitest) | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E10 | passou |
| C04 Carga rápida não pisca | web | unitário (tela, Vitest) | `codigo/apps/web-app/modules/foods/tests/rf-app-dados-001.test.tsx` | Local (Vitest) | E10 | passou |
| C04 Carga rápida não pisca | web | unitário (tela, Vitest) | `codigo/apps/web-app/modules/menu/tests/rf-app-dados-001.test.tsx` | Local (Vitest) | E10 | passou |
| C04 Carga rápida não pisca | web | unitário (tela, Vitest) | `codigo/apps/web-app/modules/recipes/tests/rf-app-dados-001.test.tsx` | Local (Vitest) | E10 | passou |
| C05 Navegador | and | unidade | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/DataAndConnectionTest.kt` | Local (JVM, Gradle) | E16 | passou |
| C05 Navegador | ios | unidade | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DataAndConnectionTests.swift` | Local (swift test, macOS) | E14 | passou |
| C05 Navegador | web | unitário (Vitest) | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E10 | passou |
| C05 Navegador | web | mockado (React + gateway em memória) | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E10 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `d7a7c448` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E2 | 2026-12-12 | `338c0cf8` | Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS) | passou | PR titsch-guilherme/my-family-pal#48; suítes do 00 todas verdes (Android 246 + Maestro 10, iOS 42 + 87 + Maestro 10, web 86 + 60 + 28 + 25); anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E3 | 2026-12-14 | `f21243c49` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#228; web: family 152, ui-web 61 (esqueleto, C02 a C05) |
| E4 | 2026-12-14 | `45ecea59e` | Local (JVM, Gradle) | passou | PR do Android do lote 1 (branch `claude/project-thread-uf5doc`); `./gradlew assembleMockDebug assembleDevDebug testMockDebugUnitTest testDevDebugUnitTest verifyArchitecture` verde; DataAndConnectionTest 18 (esqueleto C02 a C04) |
| E5 | 2026-12-14 | `7a9278b92` | Local (swift test, macOS) | passou | PR do iOS do lote 1 (branch `claude/project-thread-uf5doc`); `auditoria_dev.py testes --executar`: app-ios core 86, family 163, goals 91; `scripts/verify.sh` verde fora do `LaunchTests` do Account, que lê o Info.plist gerado pelo XcodeGen |
| E6 | 2026-12-14 | `bdaa0541f` | Local (swift test, macOS) | passou | PR do iOS do lote 1: family `RfAppDadosSkeletonAnd006Tests` 10, goals `RfAppDados006Tests` 8 (C01 do 001 mockado; C02 e C03 do 006 unitários) |
| E7 | 2026-12-17 | `b802ca6c` | Local macOS: Vitest e Chromium, Gradle JVM (Android) e swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#256; web 620 testes, Android 581, iOS 359 (86 + 168 + 92 + 13 de captura); nenhuma falha |
| E8 | 2026-12-17 | `3b5b1945` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: family 157 e ui-web 77 testes; captura `dados-primeira-vez`, com movimento reduzido |
| E9 | 2026-12-17 | `1833398ad` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: shell 80, família 158, metas 104, alimentos 129, treinos 164, receitas 31, ui-web 84 e navegação 44 testes; `check-keyboard.mjs` com 16 conferências; 28 capturas comparadas, todas acima de 95% |
| E10 | 2026-12-24 | `93f60180d` | Local (Linux, contêiner da nuvem): Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#525; web: shell 147, família 189, alimentos 193, cardápio 63, receitas 44, metas 116, treinos 306, ui-web 117 e navegação 60 testes; 12 capturas comparadas, todas acima de 95% |
| E11 | 2026-12-24 | `93f60180d` | Local: Gradle JVM no Linux da nuvem (Android) e swift test no macOS (iOS) | passou | PR titsch-guilherme/my-family-pal#525; só as suítes que citam os critérios: Android `DataAndConnectionTest` 18 testes; iOS `DataAndConnectionTests` e `RfAppDadosSkeletonAnd006Tests` 23 e `SkeletonTests` 4; sem build do app nem suítes inteiras |
| E12 | 2026-12-24 | `5284a3059` | Local macOS: swift test e Xcode, simulador de iPhone | passou | PR titsch-guilherme/my-family-pal#544; iPhone: core 114, família 233, alimentos 134, cardápio 38 e receitas 28 testes, rodados em `43176b263`, cujo código do app é idêntico; captura `dados-primeira-vez`, com movimento reduzido, 96,8% no claro e 98,9% no escuro; jornadas 00/01 e 01/03 no simulador |
| E13 | 2026-12-24 | `ddb6cd9e6` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#544; iPhone: família 234, alimentos 136 e receitas 30 testes, depois das correções da revisão; os cinco testes novos falham no código de `7ae75c035` |
| E14 | 2026-12-24 | `b81f7090e` | Local macOS: swift test e Xcode, simulador de iPhone | passou | PR titsch-guilherme/my-family-pal#544; iPhone, com a `main` e as correções da revisão: core 114, família 234, alimentos 136, receitas 30 e cardápio 38 testes; captura `dados-primeira-vez`, com movimento reduzido, acima de 95%; jornadas 00/01 e 01/03 no simulador; `swift test` rodado em `1a15c7a09`, cujo código do app é idêntico |
| E15 | 2026-12-25 | `0ff68631b` | Nuvem (JVM, Gradle e Roborazzi) | passou | PR do esqueleto no Android (branch `claude/project-thread-i6zw6f`, no lugar do #528); suíte `app-android/unit-jvm`: 2.730 testes no 02 e 1.313 no 00, nenhuma falha; captura `dados-primeira-vez`, com movimento reduzido, 97,4% no claro e 99,0% no escuro |
| E16 | 2026-12-25 | `1da24c16f` | Nuvem (JVM, Gradle e Roborazzi) | passou | Correção do achado 3 da revisão do titsch-guilherme/my-family-pal#738 (branch `claude/project-thread-i6zw6f`); suíte `app-android/unit-jvm` do 00: 1.314 testes, nenhuma falha; o teste novo falha no código anterior |
| E17 | 2027-01-01 | `60c3fc84e6` | dev (Playwright, web-app publicado de `60c3fc84e6`) | passou | [PR 1214](https://github.com/titsch-guilherme/my-family-pal/pull/1214) já em dev: jornada web `01-navegacao-e-dados`, às 20:06 UTC |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-12 | validação inicial | C01, C02, C03 | — | E1 |
| V2 | 2026-12-12 | Tela `compartilhado/DadosEConexao` 400ab36f→bfce812c | C01, C02, C03 | — | E2 |
| V3 | 2026-12-14 | RF `RF-APP-DADOS-001` 33dfdbdd→09e1c5cf; Cenário `Primeira vez no aparelho` 9ad3a79e→4a249b71; Cenário `Primeira vez com movimento reduzido` novo; Cenário `Carga rápida não pisca` novo; RN `RN-APP-DADOS-007` novo; Tela `compartilhado/DadosEConexao` bfce812c→814a2beb; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Skeleton` novo | C02, C03, C04 | C01: o esqueleto só muda o primeiro carregamento, abrir com o guardado não muda (web reexecutado em E3, Android e iOS nas threads próprias); C05: o navegador continua sem guardar nada entre recargas (web reexecutado em E3) | E3 |
| V4 | 2026-12-16 | RN `RN-APP-DADOS-007` 04628a49→41b7043c; Tela `compartilhado/DadosEConexao` 814a2beb→6ebdc280; Componente `ActionDock` 8b6041c4→d67f7589; Componente `Skeleton` c8647067→8c231d77 | C01, C02, C03, C04, C05 | — | E7 |
| V5 | 2026-12-17 | só web: Tela `compartilhado/DadosEConexao` 6ebdc280→b1fbc593; Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03, C04, C05 | — | E9 |
| V6 | 2026-12-24 | só web: Tela `compartilhado/DadosEConexao` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03, C04, C05 | — | E10 |
| V7 | 2026-12-24 | só and, ios: Tela `compartilhado/DadosEConexao` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `Snackbar` falta em and, ios | C01, C02, C03, C04, C05 | — | E11 |
| V8 | 2027-01-01 | Tela `compartilhado/DadosEConexao` b1fbc593→624d0043 | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C04: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C05: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E11 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
