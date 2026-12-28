---
id: VAL-RF-INI-RESUMO-001
status: rascunho
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/historias-de-usuario]
afeta: [web-app]
rf: RF-INI-RESUMO-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-INI-RESUMO-001 Saudação com o nome e a data

Requisito: [RF-INI-RESUMO-001](../../../../01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/historias-de-usuario/README.md#rf-ini-resumo-001--saudação-com-o-nome-e-a-data) · capacidade `resumo-do-dia` · matriz: [RF-INI-RESUMO-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-INI-RESUMO-001` | `cff74554eec15815` | — |
| Cenário | `Bom dia` | `b9afd70125821a8e` | — |
| Cenário | `Boa tarde` | `d36e3914dc52acfc` | — |
| Cenário | `Boa noite` | `86f6594594866559` | — |
| Cenário | `Madrugada ainda é noite` | `987ff06f8efd6d93` | — |
| Cenário | `Vale o horário de onde o membro está` | `7146cf8ce86dc7ea` | — |
| Cenário | `A saudação muda com o Início aberto` | `ac75a3d7b056b8b5` | — |
| Cenário | `Data por extenso no idioma do app` | `fdec3b7205633146` | — |
| Cenário | `Avatar leva ao próprio perfil (decidido em 2026-12-10, INI-P-06)` | `6830004c185717e6` | — |
| RN | `RN-INI-RESUMO-001` | `636430a29788a3d5` | — |
| Contrato | `codigo/contratos/family/queries/GetMyContext.v1.json` | `22df786f87335c20` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-INI-RESUMO-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Bom dia | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E5 | passou |
| C01 Bom dia | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/inicio-tela.test.tsx` | Local (Vitest) | E5 | passou |
| C01 Bom dia | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeRulesTest.kt` | Local (JVM, Gradle) | E15 | passou |
| C01 Bom dia | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E15 | passou |
| C01 Bom dia | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeRulesTests.swift` | Local (swift test, macOS) | E17 | passou |
| C01 Bom dia | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E17 | passou |
| C02 Boa tarde | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E5 | passou |
| C02 Boa tarde | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/inicio-tela.test.tsx` | Local (Vitest) | E5 | passou |
| C02 Boa tarde | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeRulesTest.kt` | Local (JVM, Gradle) | E15 | passou |
| C02 Boa tarde | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E15 | passou |
| C02 Boa tarde | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeRulesTests.swift` | Local (swift test, macOS) | E17 | passou |
| C02 Boa tarde | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E17 | passou |
| C03 Boa noite | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E5 | passou |
| C03 Boa noite | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/inicio-tela.test.tsx` | Local (Vitest) | E5 | passou |
| C03 Boa noite | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeRulesTest.kt` | Local (JVM, Gradle) | E15 | passou |
| C03 Boa noite | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E15 | passou |
| C03 Boa noite | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeRulesTests.swift` | Local (swift test, macOS) | E17 | passou |
| C03 Boa noite | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E17 | passou |
| C04 Madrugada ainda é noite | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E5 | passou |
| C04 Madrugada ainda é noite | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/inicio-tela.test.tsx` | Local (Vitest) | E5 | passou |
| C04 Madrugada ainda é noite | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeRulesTest.kt` | Local (JVM, Gradle) | E15 | passou |
| C04 Madrugada ainda é noite | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E15 | passou |
| C04 Madrugada ainda é noite | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeRulesTests.swift` | Local (swift test, macOS) | E17 | passou |
| C04 Madrugada ainda é noite | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E17 | passou |
| C05 Vale o horário de onde o membro está | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E5 | passou |
| C05 Vale o horário de onde o membro está | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/inicio-tela.test.tsx` | Local (Vitest) | E5 | passou |
| C05 Vale o horário de onde o membro está | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeRulesTest.kt` | Local (JVM, Gradle) | E15 | passou |
| C05 Vale o horário de onde o membro está | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E15 | passou |
| C05 Vale o horário de onde o membro está | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeRulesTests.swift` | Local (swift test, macOS) | E17 | passou |
| C05 Vale o horário de onde o membro está | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E17 | passou |
| C06 A saudação muda com o Início aberto | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E5 | passou |
| C06 A saudação muda com o Início aberto | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/inicio-tela.test.tsx` | Local (Vitest) | E5 | passou |
| C06 A saudação muda com o Início aberto | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E15 | passou |
| C06 A saudação muda com o Início aberto | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeRulesTests.swift` | Local (swift test, macOS) | E17 | passou |
| C06 A saudação muda com o Início aberto | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E17 | passou |
| C07 Data por extenso no idioma do app | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/inicio-tela.test.tsx` | Local (Vitest) | E5 | passou |
| C07 Data por extenso no idioma do app | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/07-inicio/01-inicio-do-adulto.spec.mjs` | dev | E6 | passou |
| C07 Data por extenso no idioma do app | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/07-inicio/01-inicio-do-adulto.yaml` | dev | E13 | passou |
| C07 Data por extenso no idioma do app | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E15 | passou |
| C07 Data por extenso no idioma do app | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E17 | passou |
| C08 Avatar leva ao próprio perfil (decidido em 2026-12-10, INI-P-06) | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/inicio-tela.test.tsx` | Local (Vitest) | E5 | passou |
| C08 Avatar leva ao próprio perfil (decidido em 2026-12-10, INI-P-06) | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/07-inicio/01-inicio-do-adulto.spec.mjs` | dev | E6 | passou |
| C08 Avatar leva ao próprio perfil (decidido em 2026-12-10, INI-P-06) | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/07-inicio/01-inicio-do-adulto.yaml` | dev | E13 | passou |
| C08 Avatar leva ao próprio perfil (decidido em 2026-12-10, INI-P-06) | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E15 | passou |
| C08 Avatar leva ao próprio perfil (decidido em 2026-12-10, INI-P-06) | ios | unitário | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E17 | passou |
| C08 Avatar leva ao próprio perfil (decidido em 2026-12-10, INI-P-06) | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/MyFamilyPalMockTests/OwnProfileFromHomeTests.swift` | Local (xcodebuild, simulador) | E18 | passou |
| C08 Avatar leva ao próprio perfil (decidido em 2026-12-10, INI-P-06) | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E17 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-14 | `20da43f2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#134; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E2 | 2026-12-14 | `56646e923` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#204; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E3 | 2026-12-14 | `5eb217e1d` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#213; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E4 | 2026-12-14 | `5eb217e1d` | Local (JVM, Gradle; swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#213; camada mockado nativa; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E5 | 2026-12-23 | `04e9ebdfb` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#468; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E6 | 2026-12-24 | `61a15bdfd` | dev | passou | PR titsch-guilherme/my-family-pal#484; jornada web 07/01 no app publicado (`457d83783`, com o deploy de `12901306e` em curso) |
| E7 | 2026-12-26 | `b732d8ad98` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E8 | 2026-12-26 | `b56d052c32` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E9 | 2026-12-26 | `7ef7356644` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E10 | 2026-12-26 | `5c018f1c17` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E11 | 2026-12-26 | `5bc2f83b2c` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E12 | 2026-12-26 | `ed7001fd25` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E13 | 2026-12-26 | `cf8bde52d9` | dev | passou | PR titsch-guilherme/my-family-pal#804; jornada 07/01 do Android no emulador `MFP_E2E`, com o app de dev do PR |
| E14 | 2026-12-26 | `215938f155` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E15 | 2026-12-26 | `783ffa472f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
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
