---
id: VAL-RF-APP-NAV-006
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-NAV-006
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-17
---

# Validação — RF-APP-NAV-006 Selo de atenção num destino

Requisito: [RF-APP-NAV-006](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario/README.md#rf-app-nav-006--selo-de-atenção-num-destino) · capacidade `navegacao-principal` · matriz: [RF-APP-NAV-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-APP-NAV-006` | `afc8bdf2aaa7e7bf` | E2 | — |
| Cenário | `Falha que exige ação` | `8b9914914af73cd6` | E2 | — |
| Cenário | `Novidade comum não leva selo` | `e2ba7c8e97cee199` | E2 | — |
| Cenário | `Selo some quando resolvido` | `00ef3f5426ad674e` | E2 | — |
| RN | `RN-APP-NAV-007` | `29ff888f51b176d0` | E2 | — |
| Tela | `compartilhado/NavegacaoPrincipal` | `43a5408964662dd9` | E6 | and, ios |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E5 | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E5 | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | E6 | and, ios |
| Componente | `IconButton` | `9f61e15a74322502` | E2 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E6 | and, ios |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E6 | and, ios |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E5 | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | E2 | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-NAV-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Falha que exige ação | and | unidade | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpNavigationSuiteTest.kt` | Local (JVM, Gradle) | E5 | passou |
| C01 Falha que exige ação | and | mockado (app mock inteiro na JVM: Robolectric + Compose, adaptadores em memória) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/MainFlowMockedTest.kt` | Local (JVM, Gradle) | E5 | passou |
| C01 Falha que exige ação | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/DestinationsTests.swift` | Local (swift test, macOS) | E5 | passou |
| C01 Falha que exige ação | ios | mockado (modelo da tela + gateway em memória e conexão simulada) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DestinationBadgeTests.swift` | Local (swift test, macOS) | E5 | passou |
| C01 Falha que exige ação | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E6 | passou |
| C01 Falha que exige ação | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E6 | passou |
| C02 Novidade comum não leva selo | and | unidade | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpNavigationSuiteTest.kt` | Local (JVM, Gradle) | E5 | passou |
| C02 Novidade comum não leva selo | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/DestinationsTests.swift` | Local (swift test, macOS) | E5 | passou |
| C03 Selo some quando resolvido | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpDestinationBadgesTest.kt` | Local (JVM, Gradle) | E5 | passou |
| C03 Selo some quando resolvido | and | mockado (app mock inteiro na JVM: Robolectric + Compose, adaptadores em memória) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/MainFlowMockedTest.kt` | Local (JVM, Gradle) | E5 | passou |
| C03 Selo some quando resolvido | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/DestinationsTests.swift` | Local (swift test, macOS) | E5 | passou |
| C03 Selo some quando resolvido | ios | mockado (modelo da tela + gateway em memória e conexão simulada) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DestinationBadgeTests.swift` | Local (swift test, macOS) | E5 | passou |
| C03 Selo some quando resolvido | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E6 | passou |
| C02 Novidade comum não leva selo | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E6 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `d7a7c448` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E2 | 2026-12-12 | `14f79b35` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E3 | 2026-12-12 | `338c0cf8` | Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS) | passou | PR titsch-guilherme/my-family-pal#48; suítes do 00 todas verdes (Android 246 + Maestro 10, iOS 42 + 87 + Maestro 10, web 86 + 60 + 28 + 25); anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E4 | 2026-12-14 | `1ad8d99c` | Local (JVM e Gradle; swift test no macOS) | passou | PR titsch-guilherme/my-family-pal#210; suítes do 00 pela auditoria: Android unit-jvm 387 passaram, iOS family 149, iOS core 82, 0 falharam; cobre só as linhas `mockado` de Android e iOS desta tabela |
| E5 | 2026-12-17 | `b802ca6c` | Local macOS: Vitest e Chromium, Gradle JVM (Android) e swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#256; web 620 testes, Android 581, iOS 359 (86 + 168 + 92 + 13 de captura); nenhuma falha |
| E6 | 2026-12-17 | `1833398ad` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: shell 80, família 158, metas 104, alimentos 129, treinos 164, receitas 31, ui-web 84 e navegação 44 testes; `check-keyboard.mjs` com 16 conferências; 28 capturas comparadas, todas acima de 95% |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-12 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-12 | Tela `compartilhado/NavegacaoPrincipal` 0902a098→6c0eaae2 | C01, C02, C03 | — | E3 |
| V3 | 2026-12-16 | Tela `compartilhado/NavegacaoPrincipal` 6c0eaae2→5bd0f43f; Componente `ActionDock` 8b6041c4→d67f7589; Componente `Checkbox` novo; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→3bc0c698 | C01, C02, C03 | — | E5 |
| V4 | 2026-12-17 | só web: Tela `compartilhado/NavegacaoPrincipal` 5bd0f43f→43a54089; Componente `Chip` novo; Componente `NavigationRail` 4feab192→6018bfc4; Componente `ProgressBar` novo | C01, C02, C03 | — | E6 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
