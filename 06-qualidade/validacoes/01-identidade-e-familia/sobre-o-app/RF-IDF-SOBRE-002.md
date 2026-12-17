---
id: VAL-RF-IDF-SOBRE-002
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario]
afeta: []
rf: RF-IDF-SOBRE-002
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-17
---

# Validação — RF-IDF-SOBRE-002 Tela Sobre o app

Requisito: [RF-IDF-SOBRE-002](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario/README.md#rf-idf-sobre-002--tela-sobre-o-app) · capacidade `sobre-o-app` · matriz: [RF-IDF-SOBRE-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-IDF-SOBRE-002` | `d47bae2bb3f3d9ec` | E2 | — |
| Cenário | `Conteúdo da tela` | `e8c88028a4d17f6e` | E2 | — |
| Cenário | `Versão no web-app` | `5099b9d392a326a2` | E2 | — |
| Cenário | `Idioma` | `8e6d5358af231774` | E2 | — |
| Cenário | `Sem conexão` | `d542bfcbce431710` | E2 | — |
| RN | `RN-IDF-SOBRE-001` | `e46a8a568b8c1cd8` | E2 | — |
| RN | `RN-IDF-SOBRE-002` | `d6f3c4dfa18b7507` | E2 | — |
| RN | `RN-IDF-SOBRE-008` | `6b02687032a6f7a8` | E2 | — |
| Tela | `identidade-e-familia/SobreApp` | `65fa328c165cfe67` | E3 | — |
| Componente | `Accordion` | `ceea928c8d42482f` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `Card` | `b02205848c0fef54` | E2 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E2 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E5 | and, ios |
| Componente | `Snackbar` | `40edabe787a2d1cc` | E2 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-SOBRE-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Conteúdo da tela | and | mockado (Robolectric Compose + ViewModel) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C01 Conteúdo da tela | ios | unitário (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E4 | passou |
| C01 Conteúdo da tela | ios | mockado (ViewInspector, telas SwiftUI com adaptadores em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutScreenTests.swift` | Local (swift test, macOS) | E4 | passou |
| C01 Conteúdo da tela | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E5 | passou |
| C02 Versão no web-app | and | mockado (Robolectric Compose + ViewModel) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C02 Versão no web-app | ios | unitário (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E4 | passou |
| C02 Versão no web-app | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E5 | passou |
| C02 Versão no web-app | web | unitário (Vitest, sem tela) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre-rules.test.ts` | Local (Vitest) | E5 | passou |
| C03 Idioma | and | mockado (Robolectric Compose + ViewModel) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C03 Idioma | ios | unitário (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E4 | passou |
| C03 Idioma | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E5 | passou |
| C03 Idioma | and | unitário (JUnit na JVM, sem Robolectric) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutRulesTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C03 Idioma | web | unitário (Vitest, sem tela) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre-rules.test.ts` | Local (Vitest) | E5 | passou |
| C04 Sem conexão | and | mockado (Robolectric Compose + ViewModel) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C04 Sem conexão | ios | unitário (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E4 | passou |
| C04 Sem conexão | ios | mockado (ViewInspector, telas SwiftUI com adaptadores em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutScreenTests.swift` | Local (swift test, macOS) | E4 | passou |
| C04 Sem conexão | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E5 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `c2f4cfd6` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#94; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E2 | 2026-12-13 | `36021d2a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#94; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E3 | 2026-12-13 | `755b6091` | Local macOS (JVM Gradle, swift test, Vitest) | passou | PR titsch-guilherme/my-family-pal#94; protótipo SobreApp reaprovado na rodada 2026-12-13-r18; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E4 | 2026-12-14 | `b0c67580` | Local macOS (JVM Gradle, swift test, Vitest) | passou | PR titsch-guilherme/my-family-pal#94; camadas dos casos de teste (DEC-263): unitários novos em web, Android e iOS e mockados de tela do iOS com ViewInspector (DEC-291); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E5 | 2026-12-17 | `6d8a8ccd9` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#256; web: família 158, conta 19 e shell 80 testes; NavigationRail da r15 |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04 | — | E2 |
| V2 | 2026-12-13 | Tela `identidade-e-familia/SobreApp` e9acc76e→65fa328c; Componente `TabBar` retirado | C01, C02, C03, C04 | — | E3 |
| V3 | 2026-12-17 | só web: Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03, C04 | — | E5 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
