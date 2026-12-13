---
id: VAL-RF-IDF-SOBRE-002
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario]
afeta: []
rf: RF-IDF-SOBRE-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-IDF-SOBRE-002 Tela Sobre o app

Requisito: [RF-IDF-SOBRE-002](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario/README.md#rf-idf-sobre-002--tela-sobre-o-app) · capacidade `sobre-o-app` · matriz: [RF-IDF-SOBRE-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-SOBRE-002` | `d47bae2bb3f3d9ec` | — |
| Cenário | `Conteúdo da tela` | `e8c88028a4d17f6e` | — |
| Cenário | `Versão no web-app` | `5099b9d392a326a2` | — |
| Cenário | `Idioma` | `8e6d5358af231774` | — |
| Cenário | `Sem conexão` | `d542bfcbce431710` | — |
| RN | `RN-IDF-SOBRE-001` | `e46a8a568b8c1cd8` | — |
| RN | `RN-IDF-SOBRE-002` | `d6f3c4dfa18b7507` | — |
| RN | `RN-IDF-SOBRE-008` | `6b02687032a6f7a8` | — |
| Tela | `identidade-e-familia/SobreApp` | `e9acc76ec75f5890` | — |
| Componente | `Accordion` | `ceea928c8d42482f` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-SOBRE-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Conteúdo da tela | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Conteúdo da tela | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E1 | passou |
| C01 Conteúdo da tela | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Versão no web-app | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Versão no web-app | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E1 | passou |
| C02 Versão no web-app | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Idioma | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Idioma | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E1 | passou |
| C03 Idioma | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Sem conexão | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C04 Sem conexão | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E1 | passou |
| C04 Sem conexão | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `c2f4cfd6` | Local (JVM, Gradle) | passou | Branch claude/sobre-o-app (testes locais no Mac); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E2 | 2026-12-13 | `36021d2a` | Local (Vitest) | passou | Branch claude/sobre-o-app (testes locais no Mac); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |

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
