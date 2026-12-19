---
id: VAL-RF-IDF-SOBRE-001
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario]
afeta: []
rf: RF-IDF-SOBRE-001
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-18
---

# Validação — RF-IDF-SOBRE-001 Link "Sobre o app" na tela Família

Requisito: [RF-IDF-SOBRE-001](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario/README.md#rf-idf-sobre-001--link-sobre-o-app-na-tela-família) · capacidade `sobre-o-app` · matriz: [RF-IDF-SOBRE-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-IDF-SOBRE-001` | `1a32cf56034dc60b` | E2 | — |
| Cenário | `Link visto por qualquer membro` | `909cd4c230c66678` | E2 | — |
| Cenário | `Abrir a tela Sobre o app` | `3cce27dad0d7c9a5` | E2 | — |
| Cenário | `Telas grandes` | `cf2993229e2fb649` | E2 | — |
| Cenário | `Carregando ou sem conexão` | `d4bc001a16dfeef0` | E2 | — |
| RN | `RN-IDF-SOBRE-001` | `e46a8a568b8c1cd8` | E2 | — |
| Tela | `identidade-e-familia/Familia` | `c992c05b7a94ade2` | E5 | — |
| Tela | `identidade-e-familia/FamiliaAdaptativa` | `0ebde563f3e3291b` | E9 | ios |
| Tela | `identidade-e-familia/InicioDependente` | `6a35252022f46420` | E9 | ios |
| Tela | `identidade-e-familia/SobreApp` | `65fa328c165cfe67` | E3 | — |
| Componente | `Accordion` | `ceea928c8d42482f` | E2 | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E6 | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 | — |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `Card` | `45548f5420e11dbb` | E9 | ios |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E2 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E8 | ios |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E2 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E6 | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | E2 | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-SOBRE-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Link visto por qualquer membro | and | mockado (Robolectric Compose + ViewModel) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C01 Link visto por qualquer membro | ios | unitário (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E6 | passou |
| C01 Link visto por qualquer membro | ios | mockado (ViewInspector, telas SwiftUI com adaptadores em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutScreenTests.swift` | Local (swift test, macOS) | E6 | passou |
| C01 Link visto por qualquer membro | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E9 | passou |
| C02 Abrir a tela Sobre o app | and | mockado (Robolectric Compose + ViewModel) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C02 Abrir a tela Sobre o app | ios | unitário (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E6 | passou |
| C02 Abrir a tela Sobre o app | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E9 | passou |
| C03 Telas grandes | and | mockado (Robolectric Compose + ViewModel) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C03 Telas grandes | ios | unitário (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E6 | passou |
| C03 Telas grandes | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E9 | passou |
| C04 Carregando ou sem conexão | and | mockado (Robolectric Compose + ViewModel) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C04 Carregando ou sem conexão | ios | unitário (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E6 | passou |
| C04 Carregando ou sem conexão | ios | mockado (ViewInspector, telas SwiftUI com adaptadores em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutScreenTests.swift` | Local (swift test, macOS) | E6 | passou |
| C04 Carregando ou sem conexão | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E9 | passou |
| C04 Carregando ou sem conexão | and | screenshot (Roborazzi, captura `familia-carregando` do roteiro) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/capturas/FamilyScreenshotTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C04 Carregando ou sem conexão | ios | screenshot (swift-snapshot-testing no simulador, captura `familia-carregando` do roteiro) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilySnapshotTests.swift` | Local (xcodebuild, simulador iOS) | E5 | passou |
| C04 Carregando ou sem conexão | web | screenshot (Chromium, captura `familia-carregando` do roteiro) | `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json` | Local (Chromium) | E9 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `c2f4cfd6` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#94; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E2 | 2026-12-13 | `36021d2a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#94; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E3 | 2026-12-13 | `755b6091` | Local macOS (JVM Gradle, swift test, Vitest) | passou | PR titsch-guilherme/my-family-pal#94; protótipo SobreApp reaprovado na rodada 2026-12-13-r18; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E4 | 2026-12-14 | `b0c67580` | Local macOS (JVM Gradle, swift test, Vitest) | passou | PR titsch-guilherme/my-family-pal#94; camadas dos casos de teste (DEC-263): unitários novos em web, Android e iOS e mockados de tela do iOS com ViewInspector (DEC-291); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E5 | 2026-12-14 | `5e94db9b` | Local macOS (Roborazzi na JVM, swift-snapshot-testing no simulador, Playwright) | passou | PR titsch-guilherme/my-family-pal#94; protótipo Familia · carregando sincronizado com a faixa sobreposta (DEC-295, rodada 2026-12-13-r21 a aprovar); capturas `familia-carregando` 96,6% a 98,8%; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E6 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest, swift test e JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#256; suítes inteiras de and, ios, web, depois da mudança do Sheet e do ActionDock |
| E7 | 2026-12-17 | `6d8a8ccd9` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#256; web: família 158, conta 19 e shell 80 testes; NavigationRail da r15 |
| E8 | 2026-12-18 | `89ae82851` | Local macOS: JVM (Gradle, Robolectric e Roborazzi) | passou | PR titsch-guilherme/my-family-pal#354; suíte inteira do Android (2155 testes) depois da entrada de Preferências no Início do dependente e na lista da família |
| E9 | 2026-12-18 | `0e533c2b6` | Local macOS: Vitest e Chromium (capturar-web.cjs) | passou | PR titsch-guilherme/my-family-pal#354; web: família 178, conta 20 e shell 133 testes; captura web `familia-carregando` (compact e medium, claro e escuro) nova, pendente desde a DEC-294; revalida o web pela mudança do CSS comum (DIV-333) |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04 | — | E2 |
| V2 | 2026-12-13 | Tela `identidade-e-familia/SobreApp` e9acc76e→65fa328c | C01, C02, C03, C04 | — | E3 |
| V3 | 2026-12-13 | Tela `identidade-e-familia/Familia` 461fe61e→c992c05b | C04 | C01: o item Sobre o app e a lista não mudaram, só a posição da barra de carregamento; C02: a tela Sobre o app não mudou; C03: a lista-detalhe (FamiliaAdaptativa) não mudou | E5 |
| V4 | 2026-12-16 | Componente `ActionDock` 8b6041c4→d67f7589; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03 | C04: a captura do iOS no simulador não foi refeita, porque este PR não muda código do iOS e os outros testes do critério passaram em E6 | E6 |
| V5 | 2026-12-17 | só web: Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03, C04 | — | E7 |
| V6 | 2026-12-18 | só and: Tela `identidade-e-familia/FamiliaAdaptativa` f29d7d81→0ebde563; Tela `identidade-e-familia/InicioDependente` 775ed4c2→6a352520; Componente `Card` b0220584→45548f54; Componente `NavigationRail` falta em and, ios | C01, C02, C03, C04 | — | E8 |
| V7 | 2026-12-18 | só web: Tela `identidade-e-familia/FamiliaAdaptativa` falta em ios, web; Tela `identidade-e-familia/InicioDependente` falta em ios, web; Componente `Card` falta em ios, web; Componente `NavigationRail` falta em ios | C01, C02, C03, C04 | — | E9 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
