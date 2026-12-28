---
id: VAL-RF-INI-ATALHO-002
status: rascunho
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/atalhos/historias-de-usuario]
afeta: []
rf: RF-INI-ATALHO-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-INI-ATALHO-002 Escolher os atalhos junto com a navegação

Requisito: [RF-INI-ATALHO-002](../../../../01-requisitos-funcionais/07-inicio/capacidades/atalhos/historias-de-usuario/README.md#rf-ini-atalho-002--escolher-os-atalhos-junto-com-a-navegação-decidido-em-2026-12-10-app-p-07) · capacidade `atalhos` · matriz: [RF-INI-ATALHO-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-INI-ATALHO-002` | `8ad40eff737e37bd` | — |
| Cenário | `Escolher atalhos` | `255f6aeb40b650b8` | — |
| Cenário | `Limite de atalhos (decidido em 2026-12-10, INI-P-09)` | `e8f479c4f9ffb1c3` | — |
| Cenário | `Atalhos valem em todos os aparelhos do membro` | `0aeae091df476353` | — |
| RN | `RN-INI-ATALHO-002` | `5d0e6c0755a48835` | — |
| Contrato | `codigo/contratos/family/queries/GetMyPreferences.v1.json` | `8326bd9ee85b4bd2` | — |
| Contrato | `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` | `90f17324bd02ff5d` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-INI-ATALHO-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Escolher atalhos | web | mockado | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Escolher atalhos | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/07-inicio/03-atalhos-do-inicio.spec.mjs` | dev | E5 | passou |
| C01 Escolher atalhos | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/07-inicio/01-inicio-do-adulto.yaml` | dev | E12 | passou |
| C01 Escolher atalhos | and | unitário | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/HomeShortcutsTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C01 Escolher atalhos | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/app/src/test/kotlin/com/myfamilypal/app/ui/HomeShortcutsCustomizeTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C01 Escolher atalhos | ios | unitário | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/HomeShortcutsTests.swift` | Local (swift test, macOS) | E17 | passou |
| C01 Escolher atalhos | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/MyFamilyPalMockTests/HomeShortcutsScreenTests.swift` | Local (xcodebuild, simulador) | E18 | passou |
| C02 Limite de atalhos (decidido em 2026-12-10, INI-P-09) | web | mockado | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Limite de atalhos (decidido em 2026-12-10, INI-P-09) | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/07-inicio/03-atalhos-do-inicio.spec.mjs` | dev | E5 | passou |
| C02 Limite de atalhos (decidido em 2026-12-10, INI-P-09) | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/07-inicio/01-inicio-do-adulto.yaml` | dev | E12 | passou |
| C02 Limite de atalhos (decidido em 2026-12-10, INI-P-09) | and | unitário | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/HomeShortcutsTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C02 Limite de atalhos (decidido em 2026-12-10, INI-P-09) | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/app/src/test/kotlin/com/myfamilypal/app/ui/HomeShortcutsCustomizeTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C02 Limite de atalhos (decidido em 2026-12-10, INI-P-09) | ios | unitário | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/HomeShortcutsTests.swift` | Local (swift test, macOS) | E17 | passou |
| C02 Limite de atalhos (decidido em 2026-12-10, INI-P-09) | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/MyFamilyPalMockTests/HomeShortcutsScreenTests.swift` | Local (xcodebuild, simulador) | E18 | passou |
| C03 Atalhos valem em todos os aparelhos do membro | web | mockado | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Atalhos valem em todos os aparelhos do membro | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/07-inicio/03-atalhos-do-inicio.spec.mjs` | dev | E5 | passou |
| C03 Atalhos valem em todos os aparelhos do membro | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/app/src/test/kotlin/com/myfamilypal/app/ui/HomeShortcutsCustomizeTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C03 Atalhos valem em todos os aparelhos do membro | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/07-inicio/02-painel-da-familia.yaml` | dev | E15 | passou |
| C03 Atalhos valem em todos os aparelhos do membro | ios | unitário | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/HomeShortcutsTests.swift` | Local (swift test, macOS) | E17 | passou |
| C03 Atalhos valem em todos os aparelhos do membro | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/MyFamilyPalMockTests/HomeShortcutsScreenTests.swift` | Local (xcodebuild, simulador) | E18 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-14 | `56646e923` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#213; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E2 | 2026-12-14 | `448c6ca8` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#213; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E3 | 2026-12-14 | `5eb217e1d` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#213; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E4 | 2026-12-14 | `ea9dab63e` | Local (xcodebuild test, simulador) | passou | PR titsch-guilherme/my-family-pal#215; camada mockado nativa |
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
| E15 | 2026-12-27 | `dd9a89ca10` | dev | passou | PR titsch-guilherme/my-family-pal#941; jornada 07/02 do Android no emulador do MacBook Air, com o app de dev do PR |
| E16 | 2026-12-27 | `951ce7b6a5` | Local (swift test, macOS) | passou | branch `claude/project-thread-b7bvto`, PR a abrir; Home 141 e Core 172 testes; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E17 | 2026-12-28 | `f9fece1223` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#993; Home 153 e Core 193 (em `4cb0b614da`, sem mudança no Core desde então) testes; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E18 | 2026-12-28 | `f9fece1223` | Local (xcodebuild, simulador) | passou | PR titsch-guilherme/my-family-pal#993; app Mock, 62 testes, iPhone 18 Pro Max (iOS 27.2); anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |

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
