---
id: VAL-RF-APP-NAV-001
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-NAV-001
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-APP-NAV-001 Destinos principais e ordem padrão

Requisito: [RF-APP-NAV-001](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario/README.md#rf-app-nav-001--destinos-principais-e-ordem-padrão) · capacidade `navegacao-principal` · matriz: [RF-APP-NAV-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-APP-NAV-001` | `b150ffdb89cab77f` | E2 | — |
| Cenário | `Os cinco destinos de hoje, na ordem padrão` | `da7fe28ae001324f` | E2 | — |
| Cenário | `Mesma ordem em todas as plataformas e formas` | `8d95f2c5a55098e6` | E2 | — |
| Cenário | `Módulo que ainda não existe não aparece` | `fbacf7e5d6f57ef2` | E2 | — |
| Cenário | `Módulo novo entra no fim da ordem` | `e2af5540c6f60549` | E2 | — |
| RN | `RN-APP-NAV-001` | `ed793803da8316fa` | E2 | — |
| RN | `RN-APP-NAV-002` | `73402bc0b4462379` | E2 | — |
| Tela | `compartilhado/NavegacaoPrincipal` | `c80090f4133ecc44` | E7 | ios, web |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E5 | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E4 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E7 | ios, web |
| Componente | `IconButton` | `9f61e15a74322502` | E2 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E7 | ios |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E7 | ios |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E5 | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | E7 | ios, web |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-NAV-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Os cinco destinos de hoje, na ordem padrão | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C01 Os cinco destinos de hoje, na ordem padrão | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/DestinationsTests.swift` | Local (swift test, macOS) | E5 | passou |
| C01 Os cinco destinos de hoje, na ordem padrão | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E6 | passou |
| C02 Mesma ordem em todas as plataformas e formas | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E6 | passou |
| C02 Mesma ordem em todas as plataformas e formas | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C02 Mesma ordem em todas as plataformas e formas | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E5 | passou |
| C03 Módulo que ainda não existe não aparece | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C03 Módulo que ainda não existe não aparece | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E5 | passou |
| C03 Módulo que ainda não existe não aparece | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E6 | passou |
| C04 Módulo novo entra no fim da ordem | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C04 Módulo novo entra no fim da ordem | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E5 | passou |
| C04 Módulo novo entra no fim da ordem | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E6 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `d7a7c448` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E2 | 2026-12-12 | `14f79b35` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E3 | 2026-12-12 | `338c0cf8` | Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS) | passou | PR titsch-guilherme/my-family-pal#48; suítes do 00 todas verdes (Android 246 + Maestro 10, iOS 42 + 87 + Maestro 10, web 86 + 60 + 28 + 25); anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E4 | 2026-12-17 | `a3072a99` | Local macOS: Vitest, Gradle JVM (Android) e swift test (iOS) | passou | main depois do PR titsch-guilherme/my-family-pal#260; Android `core/navigation` 49 testes; iOS `Core` 88 (swift test); web-app shell 77; nenhuma falha |
| E5 | 2026-12-17 | `b802ca6c` | Local macOS: Vitest e Chromium, Gradle JVM (Android) e swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#256; web 620 testes, Android 581, iOS 359 (86 + 168 + 92 + 13 de captura); nenhuma falha |
| E6 | 2026-12-17 | `1833398ad` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: shell 80, família 158, metas 104, alimentos 129, treinos 164, receitas 31, ui-web 84 e navegação 44 testes; `check-keyboard.mjs` com 16 conferências; 28 capturas comparadas, todas acima de 95% |
| E7 | 2026-12-31 | `1e01a87d4d` | Local (JVM, Gradle, nuvem) | passou | [PR 1128](https://github.com/titsch-guilherme/my-family-pal/pull/1128); app-android: navegação, design system, família, objetivos, treinos e app 2139, sem falha; a barra lateral rola quando os destinos não cabem (DIV-2730); vista no emulador do Air, deitado com 320 dp de altura; a jornada 00/01 passou em dev no lote dos PRs 1127, 1128 e 1129 (`lote/android-2026-12-31`), `4b91879721` |
| E8 | 2027-01-01 | `834113ddbf` | Local (JVM, Gradle, nuvem) | passou | [PR 1139](https://github.com/titsch-guilherme/my-family-pal/pull/1139); app-android: navegação, design system, família, objetivos, treinos e app 2140, sem falha; a barra lateral baixa mostra o destino marcado ao abrir e ao trocar (DIV-2733). Visto no emulador do Air, app simulado de 3ccb15723f, com o mesmo código da barra: deitado, 320 dp, "Família" marcado e inteiro sem rolar |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-12 | validação inicial | C01, C02, C03, C04 | — | E2 |
| V2 | 2026-12-12 | Tela `compartilhado/NavegacaoPrincipal` 0902a098→6c0eaae2 | C01, C02, C03, C04 | — | E3 |
| V3 | 2026-12-16 | Tela `compartilhado/NavegacaoPrincipal` 6c0eaae2→2277e5bf; Componente `Checkbox` novo; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→d93df143 | C01, C02, C03, C04 | — | E4 |
| V4 | 2026-12-16 | Tela `compartilhado/NavegacaoPrincipal` 2277e5bf→5bd0f43f; Componente `ActionDock` 8b6041c4→d67f7589; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03, C04 | — | E5 |
| V5 | 2026-12-17 | só web: Tela `compartilhado/NavegacaoPrincipal` 5bd0f43f→43a54089; Componente `Chip` novo; Componente `NavigationRail` 4feab192→6018bfc4; Componente `ProgressBar` novo | C01, C02, C03, C04 | — | E6 |
| V6 | 2026-12-31 | só and: Tela `compartilhado/NavegacaoPrincipal` 43a54089→c80090f4; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em and, ios; Componente `ProgressBar` falta em and, ios; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03, C04 | — | E7 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
