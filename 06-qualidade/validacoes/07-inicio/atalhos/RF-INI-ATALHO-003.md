---
id: VAL-RF-INI-ATALHO-003
status: rascunho
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/atalhos/historias-de-usuario]
afeta: []
rf: RF-INI-ATALHO-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-INI-ATALHO-003 Atalhos padrão

Requisito: [RF-INI-ATALHO-003](../../../../01-requisitos-funcionais/07-inicio/capacidades/atalhos/historias-de-usuario/README.md#rf-ini-atalho-003--atalhos-padrão-decidido-em-2026-12-10-ini-p-09) · capacidade `atalhos` · matriz: [RF-INI-ATALHO-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-INI-ATALHO-003` | `3b7da8bc0ec0b7af` | — |
| Cenário | `Destinos em "Mais" viram atalhos` | `e4a7c33dad21e6dc` | — |
| Cenário | `Cinco destinos ou menos` | `00ab43415dd3b1bd` | — |
| Cenário | `Restaurar padrão` | `7858771b762516d9` | — |
| RN | `RN-INI-ATALHO-003` | `0dd1c7ce863ff6ee` | — |
| Contrato | `codigo/contratos/family/queries/GetMyPreferences.v1.json` | `8326bd9ee85b4bd2` | — |
| Contrato | `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` | `90f17324bd02ff5d` | — |
| Tela | `inicio/Inicio` | `86b205edbcf5097f` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `Composer` | `87b07821f778a31d` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-INI-ATALHO-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Destinos em "Mais" viram atalhos | web | mockado | `codigo/pacotes/web-navigation/tests/shortcuts.test.ts` | Local (Vitest) | E3 | passou |
| C01 Destinos em "Mais" viram atalhos | and | unitário | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/HomeShortcutsTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C01 Destinos em "Mais" viram atalhos | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C01 Destinos em "Mais" viram atalhos | ios | unitário | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/HomeShortcutsTests.swift` | Local (swift test, macOS) | E16 | passou |
| C01 Destinos em "Mais" viram atalhos | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E16 | passou |
| C02 Cinco destinos ou menos | web | mockado | `codigo/pacotes/web-navigation/tests/shortcuts.test.ts` | Local (Vitest) | E3 | passou |
| C02 Cinco destinos ou menos | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/07-inicio/01-inicio-do-adulto.spec.mjs` | dev | E4 | passou |
| C02 Cinco destinos ou menos | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/07-inicio/01-inicio-do-adulto.yaml` | dev | E12 | passou |
| C02 Cinco destinos ou menos | and | unitário | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/HomeShortcutsTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C02 Cinco destinos ou menos | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C02 Cinco destinos ou menos | ios | unitário | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/HomeShortcutsTests.swift` | Local (swift test, macOS) | E16 | passou |
| C02 Cinco destinos ou menos | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E16 | passou |
| C03 Restaurar padrão | web | mockado | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E3 | passou |
| C03 Restaurar padrão | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/07-inicio/03-atalhos-do-inicio.spec.mjs` | dev | E5 | passou |
| C03 Restaurar padrão | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/07-inicio/01-inicio-do-adulto.yaml` | dev | E12 | passou |
| C03 Restaurar padrão | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/app/src/test/kotlin/com/myfamilypal/app/ui/HomeShortcutsCustomizeTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C03 Restaurar padrão | ios | unitário | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/HomeShortcutsTests.swift` | Local (swift test, macOS) | E16 | passou |
| C03 Restaurar padrão | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/MyFamilyPalMockTests/HomeShortcutsScreenTests.swift` | Local (xcodebuild, simulador) | E17 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-14 | `5eb217e1d` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#213; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E2 | 2026-12-14 | `56646e923` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#213; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E3 | 2026-12-14 | `448c6ca8` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#213; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E4 | 2026-12-24 | `61a15bdfd` | dev | passou | PR titsch-guilherme/my-family-pal#484; jornada web 07/01 no app publicado (`457d83783`, com o deploy de `12901306e` em curso) |
| E5 | 2026-12-24 | `36c4f0d52` | dev | passou | PR titsch-guilherme/my-family-pal#643; jornada web 07/03 no app publicado (`a7b552f07`), três passadas |
| E6 | 2026-12-26 | `b732d8ad98` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E7 | 2026-12-26 | `b56d052c32` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E8 | 2026-12-26 | `7ef7356644` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E9 | 2026-12-26 | `5c018f1c17` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E10 | 2026-12-26 | `5bc2f83b2c` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E11 | 2026-12-26 | `ed7001fd25` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E12 | 2026-12-26 | `cf8bde52d9` | dev | passou | PR titsch-guilherme/my-family-pal#804; jornada 07/01 do Android no emulador `MFP_E2E`, com o app de dev do PR |
| E13 | 2026-12-26 | `215938f155` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E14 | 2026-12-26 | `783ffa472f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E15 | 2026-12-27 | `951ce7b6a5` | Local (swift test, macOS) | passou | branch `claude/project-thread-b7bvto`, PR a abrir; Home 141 e Core 172 testes; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E16 | 2026-12-28 | `f9fece1223` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#993; Home 153 e Core 193 (em `4cb0b614da`, sem mudança no Core desde então) testes; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E17 | 2026-12-28 | `f9fece1223` | Local (xcodebuild, simulador) | passou | PR titsch-guilherme/my-family-pal#993; app Mock, 62 testes, iPhone 18 Pro Max (iOS 27.2); anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |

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
