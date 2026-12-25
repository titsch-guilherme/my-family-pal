---
id: VAL-RF-IDF-SOBRE-006
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario]
afeta: []
rf: RF-IDF-SOBRE-006
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-IDF-SOBRE-006 Perguntas frequentes sobre as funcionalidades

Requisito: [RF-IDF-SOBRE-006](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario/README.md#rf-idf-sobre-006--perguntas-frequentes-sobre-as-funcionalidades) · capacidade `sobre-o-app` · matriz: [RF-IDF-SOBRE-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-SOBRE-006` | `08021b5d407c56fe` | E2 |
| Cenário | `Perguntas agrupadas por assunto` | `c6cbd09d9da56b86` | E2 |
| Cenário | `Abrir uma resposta` | `be8fadb7d4935eb9` | E2 |
| Cenário | `Só o que existe na versão` | `4bbd9ace61a571fb` | E2 |
| Cenário | `Idioma e sem conexão` | `cd07168634e98e9d` | E2 |
| Cenário | `Não encontrou a resposta (decidido em 2026-12-13, IDF-P-19)` | `a5750f781ee460d8` | E2 |
| RN | `RN-IDF-SOBRE-007` | `53f942d8d81ff823` | E2 |
| RN | `RN-IDF-SOBRE-008` | `6b02687032a6f7a8` | E2 |
| Tela | `identidade-e-familia/SobreApp` | `65fa328c165cfe67` | E3 |
| Componente | `Accordion` | `ceea928c8d42482f` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `45548f5420e11dbb` | E4 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E4 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E4 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-SOBRE-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Perguntas agrupadas por assunto | and | mockado (Robolectric Compose + ViewModel) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C01 Perguntas agrupadas por assunto | ios | unitário (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E4 | passou |
| C01 Perguntas agrupadas por assunto | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E6 | passou |
| C02 Abrir uma resposta | and | mockado (Robolectric Compose + ViewModel) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C02 Abrir uma resposta | ios | screenshot (swift-snapshot-testing no simulador) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilySnapshotTests.swift` | Local (xcodebuild, simulador iOS) | E4 | passou |
| C02 Abrir uma resposta | ios | mockado (ViewInspector, telas SwiftUI com adaptadores em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutScreenTests.swift` | Local (swift test, macOS) | E4 | passou |
| C02 Abrir uma resposta | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E6 | passou |
| C03 Só o que existe na versão | and | mockado (Robolectric Compose + ViewModel) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C03 Só o que existe na versão | ios | unitário (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E4 | passou |
| C03 Só o que existe na versão | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E6 | passou |
| C03 Só o que existe na versão | and | unitário (JUnit na JVM, sem Robolectric) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutRulesTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C03 Só o que existe na versão | web | unitário (Vitest, sem tela) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre-rules.test.ts` | Local (Vitest) | E6 | passou |
| C04 Idioma e sem conexão | and | mockado (Robolectric Compose + ViewModel) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C04 Idioma e sem conexão | ios | unitário (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E4 | passou |
| C04 Idioma e sem conexão | ios | mockado (ViewInspector, telas SwiftUI com adaptadores em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutScreenTests.swift` | Local (swift test, macOS) | E4 | passou |
| C04 Idioma e sem conexão | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E6 | passou |
| C05 Não encontrou a resposta (decidido em 2026-12-13, IDF-P-19) | and | mockado (Robolectric Compose + ViewModel) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C05 Não encontrou a resposta (decidido em 2026-12-13, IDF-P-19) | ios | unitário (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E4 | passou |
| C05 Não encontrou a resposta (decidido em 2026-12-13, IDF-P-19) | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E6 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `c2f4cfd6` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#94; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E2 | 2026-12-13 | `36021d2a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#94; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E3 | 2026-12-13 | `755b6091` | Local macOS (JVM Gradle, swift test, Vitest) | passou | PR titsch-guilherme/my-family-pal#94; protótipo SobreApp reaprovado na rodada 2026-12-13-r18; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E4 | 2026-12-14 | `b0c67580` | Local macOS (JVM Gradle, swift test, Vitest) | passou | PR titsch-guilherme/my-family-pal#94; camadas dos casos de teste (DEC-263): unitários novos em web, Android e iOS e mockados de tela do iOS com ViewInspector (DEC-291); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E5 | 2026-12-17 | `6d8a8ccd9` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#256; web: família 158, conta 19 e shell 80 testes; NavigationRail da r15 |
| E6 | 2026-12-25 | `d603a1994f` | Local (Linux, nuvem): Vitest e JVM Gradle | passou | PR titsch-guilherme/my-family-pal#PRNUM; web: 28 testes do Sobre o app; Android: suíte JVM inteira em `6243567424`, a mesma base antes do PR 662 |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04, C05 | — | E2 |
| V2 | 2026-12-13 | Tela `identidade-e-familia/SobreApp` e9acc76e→65fa328c; Componente `TabBar` retirado | C01, C02, C03, C04, C05 | — | E3 |
| V3 | 2026-12-17 | só web: Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03, C04, C05 | — | E5 |
| V4 | 2026-12-25 | só and, web: Componente `Card` b0220584→45548f54; Componente `NavigationRail` falta em and, ios; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03, C04, C05 | — | E6 |
| V5 | 2026-12-25 | só ios: Componente `Card` falta em ios; Componente `NavigationRail` falta em ios; Componente `Snackbar` falta em ios | — | C01: a variante Perigo do Card, o fundo da seção atual no rail expandido e a posição do Snackbar não aparecem nas perguntas frequentes, e o iPhone não foi reexecutado (só no Mac); C02: idem C01; C03: idem C01; C04: idem C01; C05: idem C01 | E4 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
