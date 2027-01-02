---
id: VAL-RF-INI-PAINEL-001
status: rascunho
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia/historias-de-usuario]
afeta: []
rf: RF-INI-PAINEL-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-INI-PAINEL-001 Painel de widgets em três formatos

Requisito: [RF-INI-PAINEL-001](../../../../01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia/historias-de-usuario/README.md#rf-ini-painel-001--painel-de-widgets-em-três-formatos) · capacidade `painel-da-familia` · matriz: [RF-INI-PAINEL-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-INI-PAINEL-001` | `be2c0a5404a5f33b` | — |
| Cenário | `Ordem do painel` | `0f458627b01ccc0c` | — |
| Cenário | `Três formatos no celular e no foldable` | `7e22d8ba2801cdfd` | — |
| Cenário | `Mais colunas em telas maiores` | `70cf6f46e1a8f7db` | — |
| Cenário | `Widget leva ao módulo dono` | `416e9fa64910d945` | — |
| RN | `RN-INI-PAINEL-001` | `d5390487cf4b4ad4` | — |
| RN | `RN-INI-PAINEL-002` | `611d34c596c3dde2` | — |
| RN | `RN-INI-PAINEL-012` | `904833f14a77dabc` | — |
| Tela | `inicio/InicioPainel` | `8e4e20738f0c5071` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Composer` | `87b07821f778a31d` | — |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `SetupGuide` | `90d8ae17502a4a3c` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Componente | `Widget` | `322dbe14ab5ce256` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-INI-PAINEL-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ordem do painel | and, ios |  |  |  |  |  |
| C01 Ordem do painel | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/painel-dominio.test.ts` | Local (Vitest) | E1 | passou |
| C01 Ordem do painel | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Ordem do painel | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/PanelRulesTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C01 Ordem do painel | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomePanelTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C01 Ordem do painel | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeViewModelTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C01 Ordem do painel | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/PanelRulesTests.swift` | Local (swift test, macOS) | E13 | passou |
| C01 Ordem do painel | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeModelTests.swift` | Local (swift test, macOS) | E13 | passou |
| C01 Ordem do painel | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomePanelTests.swift` | Local (swift test, macOS) | E13 | passou |
| C02 Três formatos no celular e no foldable | and, ios |  |  |  |  |  |
| C02 Três formatos no celular e no foldable | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Três formatos no celular e no foldable | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpWidgetTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C02 Três formatos no celular e no foldable | ios | unitário | `codigo/apps/app-ios/Packages/Core/Tests/MFPDesignSystemTests/WidgetGridTests.swift` | Local (swift test, macOS) | E13 | passou |
| C02 Três formatos no celular e no foldable | ios | mockado (a grade real desenhada com ImageRenderer e medida, com widgets de exemplo) | `codigo/apps/app-ios/Packages/Core/Tests/MFPDesignSystemTests/WidgetGridTests.swift` | Local (swift test, macOS) | E13 | passou |
| C03 Mais colunas em telas maiores | and, ios |  |  |  |  |  |
| C03 Mais colunas em telas maiores | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Mais colunas em telas maiores | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpWidgetTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C03 Mais colunas em telas maiores | ios | unitário | `codigo/apps/app-ios/Packages/Core/Tests/MFPDesignSystemTests/WidgetGridTests.swift` | Local (swift test, macOS) | E13 | passou |
| C03 Mais colunas em telas maiores | ios | mockado (a grade real desenhada com ImageRenderer e medida, com widgets de exemplo) | `codigo/apps/app-ios/Packages/Core/Tests/MFPDesignSystemTests/WidgetGridTests.swift` | Local (swift test, macOS) | E13 | passou |
| C04 Widget leva ao módulo dono | and, ios |  |  |  |  |  |
| C04 Widget leva ao módulo dono | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Widget leva ao módulo dono | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/07-inicio/02-painel-da-familia.spec.mjs` | dev | E2 | passou |
| C04 Widget leva ao módulo dono | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/07-inicio/01-inicio-do-adulto.yaml` | dev | E14 | passou |
| C04 Widget leva ao módulo dono | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomePanelTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C04 Widget leva ao módulo dono | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomePanelTests.swift` | Local (swift test, macOS) | E13 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-23 | `04e9ebdfb` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#468; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E2 | 2026-12-24 | `61a15bdfd` | dev | passou | PR titsch-guilherme/my-family-pal#484; jornada web 07/02 no app publicado (`457d83783`, com o deploy de `12901306e` em curso) |
| E3 | 2026-12-26 | `b732d8ad98` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E4 | 2026-12-26 | `b56d052c32` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E5 | 2026-12-26 | `7ef7356644` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E6 | 2026-12-26 | `5c018f1c17` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E7 | 2026-12-26 | `5bc2f83b2c` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E8 | 2026-12-26 | `ed7001fd25` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E9 | 2026-12-26 | `cf8bde52d9` | dev | passou | PR titsch-guilherme/my-family-pal#804; jornada 07/01 do Android no emulador `MFP_E2E`, com o app de dev do PR |
| E10 | 2026-12-26 | `215938f155` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E11 | 2026-12-26 | `783ffa472f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E12 | 2026-12-27 | `951ce7b6a5` | Local (swift test, macOS) | passou | branch `claude/project-thread-b7bvto`, PR a abrir; Home 141 e Core 172 testes; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E13 | 2026-12-28 | `f9fece1223` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#993; Home 153 e Core 193 (em `4cb0b614da`, sem mudança no Core desde então) testes; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E14 | 2027-01-02 | `e6dcb376fd` | dev | passou | PR titsch-guilherme/my-family-pal#1278; jornada 07/01 do Android no emulador, com o app de dev desse commit |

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
