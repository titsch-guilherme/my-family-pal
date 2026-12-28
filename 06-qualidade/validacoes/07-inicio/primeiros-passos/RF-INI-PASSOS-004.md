---
id: VAL-RF-INI-PASSOS-004
status: rascunho
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos/historias-de-usuario]
afeta: [app-android, app-ios, web-app, servico-saude]
rf: RF-INI-PASSOS-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-INI-PASSOS-004 Guia por módulo no Início

Requisito: [RF-INI-PASSOS-004](../../../../01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos/historias-de-usuario/README.md#rf-ini-passos-004--guia-por-módulo-no-início) · capacidade `primeiros-passos` · matriz: [RF-INI-PASSOS-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-INI-PASSOS-004` | `9d73418ad5a67b66` | — |
| Cenário | `Um guia por módulo na família nova` | `6cc89f2cd569a5eb` | — |
| Cenário | `Guia de Alimentação` | `fadbc5760a439a1f` | — |
| Cenário | `Guia de Saúde` | `1cc0e487af213fbf` | — |
| Cenário | `Cada passo leva à tela certa` | `bd2de81235769102` | — |
| Cenário | `Módulo pronto sai do guia` | `8a4398ff830f6e1f` | — |
| Cenário | `Mesmo guia do cardápio` | `020d7244b97202ca` | — |
| RN | `RN-INI-PASSOS-004` | `f4a2b78315ef8344` | — |
| RN | `RN-INI-PASSOS-005` | `0e4870ce486c0b04` | — |
| Contrato | `codigo/contratos/health/queries/GetHomeHealthSummary.v1.json` | `7f9e5d1e5f68fbc9` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetHomeNutritionSummary.v1.json` | `3b421888f32e0b77` | — |
| Contrato | `codigo/contratos/agent/queries/ListConversations.v1.json` | `824af32d7973bf2e` | — |
| Contrato | `codigo/contratos/family/queries/ListFamilyMembers.v1.json` | `e84e018c307ba105` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-INI-PASSOS-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Um guia por módulo na família nova | and, ios, web |  |  |  |  |  |
| C01 Um guia por módulo na família nova | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/guia-por-modulo.test.ts` | Local (Vitest) | E3 | passou |
| C01 Um guia por módulo na família nova | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E3 | passou |
| C01 Um guia por módulo na família nova | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/07-inicio/01-inicio-do-adulto.spec.mjs` | dev | E5 | passou |
| C01 Um guia por módulo na família nova | sau | — | N/A — as abas e a contagem são do app | — | — | — |
| C01 Um guia por módulo na família nova | ali | unitário (Vitest, HTTP em memória) | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ini-painel.test.ts` | Local (Vitest) | E2 | passou |
| C01 Um guia por módulo na família nova | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/07-inicio/01-inicio-do-adulto.yaml` | dev | E12 | passou |
| C01 Um guia por módulo na família nova | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/SetupGuideTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C01 Um guia por módulo na família nova | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeViewModelTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C01 Um guia por módulo na família nova | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/SetupGuideTests.swift` | Local (swift test, macOS) | E16 | passou |
| C01 Um guia por módulo na família nova | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeModelTests.swift` | Local (swift test, macOS) | E16 | passou |
| C01 Um guia por módulo na família nova | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomePanelTests.swift` | Local (swift test, macOS) | E16 | passou |
| C02 Guia de Alimentação | and, ios, web |  |  |  |  |  |
| C02 Guia de Alimentação | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/guia-por-modulo.test.ts` | Local (Vitest) | E3 | passou |
| C02 Guia de Alimentação | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Guia de Alimentação | sau | — | N/A — passos de Alimentação, do `servico-alimentacao` | — | — | — |
| C02 Guia de Alimentação | ali | unitário (Vitest, HTTP em memória) | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ini-painel.test.ts` | Local (Vitest) | E2 | passou |
| C02 Guia de Alimentação | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/SetupGuideTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C02 Guia de Alimentação | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/SetupGuideTests.swift` | Local (swift test, macOS) | E16 | passou |
| C03 Guia de Saúde | and, ios, web |  |  |  |  |  |
| C03 Guia de Saúde | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/guia-por-modulo.test.ts` | Local (Vitest) | E3 | passou |
| C03 Guia de Saúde | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E3 | passou |
| C03 Guia de Saúde | sau | unitário (Vitest, HTTP em memória) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-ini-painel.test.ts` | Local (Vitest) | E1 | passou |
| C03 Guia de Saúde | ali | — | N/A — passos de Saúde, do `servico-saude` | — | — | — |
| C03 Guia de Saúde | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/SetupGuideTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C03 Guia de Saúde | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/SetupGuideTests.swift` | Local (swift test, macOS) | E16 | passou |
| C04 Cada passo leva à tela certa | and, ios, web |  |  |  |  |  |
| C04 Cada passo leva à tela certa | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E3 | passou |
| C04 Cada passo leva à tela certa | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/07-inicio/01-inicio-do-adulto.spec.mjs` | dev | E4 | passou |
| C04 Cada passo leva à tela certa | sau | — | N/A — navegação no app | — | — | — |
| C04 Cada passo leva à tela certa | ali | — | N/A — acontece no app | — | — | — |
| C04 Cada passo leva à tela certa | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/07-inicio/01-inicio-do-adulto.yaml` | dev | E12 | passou |
| C04 Cada passo leva à tela certa | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C04 Cada passo leva à tela certa | ios | unitário | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E16 | passou |
| C04 Cada passo leva à tela certa | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo002ScreenTests.swift` | Local (swift test, macOS) | E16 | passou |
| C04 Cada passo leva à tela certa | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomePanelTests.swift` | Local (swift test, macOS) | E16 | passou |
| C05 Módulo pronto sai do guia | and, ios, web |  |  |  |  |  |
| C05 Módulo pronto sai do guia | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/guia-por-modulo.test.ts` | Local (Vitest) | E3 | passou |
| C05 Módulo pronto sai do guia | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E3 | passou |
| C05 Módulo pronto sai do guia | sau | — | N/A — a parte do serviço é a leitura; a regra é calculada no app | — | — | — |
| C05 Módulo pronto sai do guia | ali | unitário (Vitest, HTTP em memória) | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ini-painel.test.ts` | Local (Vitest) | E2 | passou |
| C05 Módulo pronto sai do guia | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/SetupGuideTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C05 Módulo pronto sai do guia | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/SetupGuideTests.swift` | Local (swift test, macOS) | E16 | passou |
| C06 Mesmo guia do cardápio | and, ios, web |  |  |  |  |  |
| C06 Mesmo guia do cardápio | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/guia-por-modulo.test.ts` | Local (Vitest) | E3 | passou |
| C06 Mesmo guia do cardápio | sau | — | N/A — passos de Alimentação, do `servico-alimentacao` | — | — | — |
| C06 Mesmo guia do cardápio | ali | unitário (Vitest, HTTP em memória) | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ini-painel.test.ts` | Local (Vitest) | E2 | passou |
| C06 Mesmo guia do cardápio | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/SetupGuideTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C06 Mesmo guia do cardápio | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/SetupGuideTests.swift` | Local (swift test, macOS) | E16 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-23 | `2048e1d19` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#431; `servico-saude`: command-side 244 e query-side 115 testes |
| E2 | 2026-12-23 | `0fdeec02c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#442; `servico-alimentacao`: query-side 175 testes |
| E3 | 2026-12-23 | `04e9ebdfb` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#468; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E4 | 2026-12-24 | `61a15bdfd` | dev | passou | PR titsch-guilherme/my-family-pal#484; jornada web 07/01 no app publicado (`457d83783`, com o deploy de `12901306e` em curso) |
| E5 | 2026-12-24 | `35317156c` | dev | passou | PR titsch-guilherme/my-family-pal#643; jornada web 07/01 no app publicado (`f8e004866`), três passadas |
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
| E16 | 2026-12-28 | `f9fece1223` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#993; Home 153 e Core 193 (em `4cb0b614da`, sem mudança no Core desde então) testes; Objetivos 204 em `f0a3436803`, pacote que não mudou desde então; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |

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

Só as partes do `servico-saude` (`GetHomeHealthSummary`) e do `servico-alimentacao` (`GetHomeNutritionSummary`). O painel no Android, no iPhone e no web ainda não foi construído, e as linhas dele ficam sem prova.

No web, só as regras têm teste unitário, com a leitura das consultas; a tela do painel vem no PR seguinte, e as linhas dela (mockado, captura e E2E) ficam sem prova.
