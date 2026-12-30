---
id: VAL-RF-INI-PAINEL-008
status: rascunho
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia/historias-de-usuario]
afeta: [app-android, app-ios, web-app, servico-saude]
rf: RF-INI-PAINEL-008
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-INI-PAINEL-008 Sequência de dias completos

Requisito: [RF-INI-PAINEL-008](../../../../01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia/historias-de-usuario/README.md#rf-ini-painel-008--sequência-de-dias-completos) · capacidade `painel-da-familia` · matriz: [RF-INI-PAINEL-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-INI-PAINEL-008` | `35209b7c7c050224` | — |
| Cenário | `Sequência em andamento` | `10f933999ae8bd89` | — |
| Cenário | `Sequência cresce no dia feito` | `2a5bc5e277068dc0` | — |
| Cenário | `Dia perdido zera a sequência` | `a08d6360060cd393` | — |
| Cenário | `A semana da família` | `b4777351025159ee` | — |
| Cenário | `Registro atrasado refaz a sequência` | `0c04193da36d45f7` | — |
| Cenário | `Mudar o plano não muda os dias passados` | `6698aaccf5331560` | — |
| Cenário | `O recorde é o maior entre os aparelhos` | `be9f2765bf35b0c3` | — |
| Cenário | `Falha não quebra a sequência` | `d25ad0b216c1bbc5` | — |
| RN | `RN-INI-PAINEL-009` | `87dd86f18f4eced3` | — |
| Contrato | `codigo/contratos/health/queries/GetHomeHealthSummary.v1.json` | `7f9e5d1e5f68fbc9` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetHomeNutritionSummary.v1.json` | `3b421888f32e0b77` | — |
| Contrato | `codigo/contratos/family/queries/GetMyPreferences.v1.json` | `630002507b628ee0` | — |
| Contrato | `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` | `0064ea24c3086f5b` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-INI-PAINEL-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Sequência em andamento | and, ios, web |  |  |  |  |  |
| C01 Sequência em andamento | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/painel-dominio.test.ts` | Local (Vitest) | E4 | passou |
| C01 Sequência em andamento | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E4 | passou |
| C01 Sequência em andamento | sau | unitário (Vitest, HTTP em memória) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-ini-painel.test.ts` | Local (Vitest) | E1 | passou |
| C01 Sequência em andamento | ali | unitário (Vitest, HTTP em memória) | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ini-painel.test.ts` | Local (Vitest) | E2 | passou |
| C01 Sequência em andamento | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/PanelRulesTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C01 Sequência em andamento | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/PanelRulesTests.swift` | Local (swift test, macOS) | E16 | passou |
| C02 Sequência cresce no dia feito | and, ios, web |  |  |  |  |  |
| C02 Sequência cresce no dia feito | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/painel-dominio.test.ts` | Local (Vitest) | E4 | passou |
| C02 Sequência cresce no dia feito | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/textos-do-painel.test.ts` | Local (Vitest) | E4 | passou |
| C02 Sequência cresce no dia feito | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E4 | passou |
| C02 Sequência cresce no dia feito | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/07-inicio/02-painel-da-familia.spec.mjs` | dev | E5 | passou |
| C02 Sequência cresce no dia feito | sau | — | N/A — a parte do serviço é a leitura; a regra é calculada no app | — | — | — |
| C02 Sequência cresce no dia feito | ali | — | N/A — acontece no app | — | — | — |
| C02 Sequência cresce no dia feito | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/PanelRulesTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C02 Sequência cresce no dia feito | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/07-inicio/02-painel-da-familia.yaml` | dev | E14 | passou |
| C02 Sequência cresce no dia feito | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/PanelRulesTests.swift` | Local (swift test, macOS) | E16 | passou |
| C03 Dia perdido zera a sequência | and, ios, web |  |  |  |  |  |
| C03 Dia perdido zera a sequência | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/painel-dominio.test.ts` | Local (Vitest) | E4 | passou |
| C03 Dia perdido zera a sequência | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/textos-do-painel.test.ts` | Local (Vitest) | E4 | passou |
| C03 Dia perdido zera a sequência | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E4 | passou |
| C03 Dia perdido zera a sequência | sau | — | N/A — a parte do serviço é a leitura; a regra é calculada no app | — | — | — |
| C03 Dia perdido zera a sequência | ali | — | N/A — acontece no app | — | — | — |
| C03 Dia perdido zera a sequência | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/PanelRulesTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C03 Dia perdido zera a sequência | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomePanelTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C03 Dia perdido zera a sequência | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/PanelRulesTests.swift` | Local (swift test, macOS) | E16 | passou |
| C03 Dia perdido zera a sequência | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomePanelTests.swift` | Local (swift test, macOS) | E16 | passou |
| C04 A semana da família | and, ios, web |  |  |  |  |  |
| C04 A semana da família | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/painel-dominio.test.ts` | Local (Vitest) | E4 | passou |
| C04 A semana da família | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E4 | passou |
| C04 A semana da família | sau | — | N/A — a parte do serviço é a leitura; a regra é calculada no app | — | — | — |
| C04 A semana da família | ali | — | N/A — acontece no app | — | — | — |
| C04 A semana da família | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/PanelRulesTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C04 A semana da família | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/PanelRulesTests.swift` | Local (swift test, macOS) | E16 | passou |
| C05 Registro atrasado refaz a sequência | and, ios, web |  |  |  |  |  |
| C05 Registro atrasado refaz a sequência | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/painel-dominio.test.ts` | Local (Vitest) | E4 | passou |
| C05 Registro atrasado refaz a sequência | sau | unitário (Vitest, HTTP em memória) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-ini-painel.test.ts` | Local (Vitest) | E1 | passou |
| C05 Registro atrasado refaz a sequência | ali | unitário (Vitest, HTTP em memória) | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ini-painel.test.ts` | Local (Vitest) | E2 | passou |
| C05 Registro atrasado refaz a sequência | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/PanelRulesTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C05 Registro atrasado refaz a sequência | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/PanelRulesTests.swift` | Local (swift test, macOS) | E16 | passou |
| C06 Mudar o plano não muda os dias passados | and, ios, web |  |  |  |  |  |
| C06 Mudar o plano não muda os dias passados | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/painel-dominio.test.ts` | Local (Vitest) | E4 | passou |
| C06 Mudar o plano não muda os dias passados | sau | unitário (Vitest, HTTP em memória) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/plan-log.test.ts` | Local (Vitest) | E1 | passou |
| C06 Mudar o plano não muda os dias passados | ali | unitário (Vitest, HTTP em memória) | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ini-painel.test.ts` | Local (Vitest) | E2 | passou |
| C06 Mudar o plano não muda os dias passados | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/PanelRulesTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C06 Mudar o plano não muda os dias passados | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/PanelRulesTests.swift` | Local (swift test, macOS) | E16 | passou |
| C07 O recorde é o maior entre os aparelhos | and, ios, web |  |  |  |  |  |
| C07 O recorde é o maior entre os aparelhos | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/painel-dominio.test.ts` | Local (Vitest) | E4 | passou |
| C07 O recorde é o maior entre os aparelhos | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E4 | passou |
| C07 O recorde é o maior entre os aparelhos | sau | — | N/A — o recorde fica nas preferências da conta, no `servico-identidade-familia` | — | — | — |
| C07 O recorde é o maior entre os aparelhos | ali | — | N/A — o recorde fica no `servico-identidade-familia` | — | — | — |
| C07 O recorde é o maior entre os aparelhos | id-fam | unitário (Vitest, HTTP em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ini-painel-008.test.ts` | Local (Vitest) | E3 | passou |
| C07 O recorde é o maior entre os aparelhos | and | unitário | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MemberPreferencesStoreTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C07 O recorde é o maior entre os aparelhos | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/PanelRulesTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C07 O recorde é o maior entre os aparelhos | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeViewModelTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C07 O recorde é o maior entre os aparelhos | ios | unitário | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/MemberPreferencesStoreTests.swift` | Local (swift test, macOS) | E16 | passou |
| C07 O recorde é o maior entre os aparelhos | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/PanelRulesTests.swift` | Local (swift test, macOS) | E16 | passou |
| C07 O recorde é o maior entre os aparelhos | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeModelTests.swift` | Local (swift test, macOS) | E16 | passou |
| C08 Falha não quebra a sequência | and, ios, web |  |  |  |  |  |
| C08 Falha não quebra a sequência | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/painel-dominio.test.ts` | Local (Vitest) | E4 | passou |
| C08 Falha não quebra a sequência | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E4 | passou |
| C08 Falha não quebra a sequência | sau | — | N/A — falha de leitura; o estado é do app | — | — | — |
| C08 Falha não quebra a sequência | ali | — | N/A — acontece no app | — | — | — |
| C08 Falha não quebra a sequência | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/PanelStateTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C08 Falha não quebra a sequência | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomePanelTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C08 Falha não quebra a sequência | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/PanelStateTests.swift` | Local (swift test, macOS) | E16 | passou |
| C08 Falha não quebra a sequência | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomePanelTests.swift` | Local (swift test, macOS) | E16 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-23 | `2048e1d19` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#431; `servico-saude`: command-side 244 e query-side 115 testes |
| E2 | 2026-12-23 | `0fdeec02c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#442; `servico-alimentacao`: query-side 175 testes |
| E3 | 2026-12-23 | `ad0e90ba5` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#457; `servico-identidade-familia`: command-side 184 e query-side 103 testes |
| E4 | 2026-12-23 | `04e9ebdfb` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#468; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E5 | 2026-12-24 | `61a15bdfd` | dev | passou | PR titsch-guilherme/my-family-pal#484; jornada web 07/02 no app publicado (`457d83783`, com o deploy de `12901306e` em curso) |
| E6 | 2026-12-26 | `b732d8ad98` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E7 | 2026-12-26 | `b56d052c32` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E8 | 2026-12-26 | `7ef7356644` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E9 | 2026-12-26 | `5c018f1c17` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E10 | 2026-12-26 | `5bc2f83b2c` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E11 | 2026-12-26 | `ed7001fd25` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E12 | 2026-12-26 | `215938f155` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E13 | 2026-12-26 | `783ffa472f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E14 | 2026-12-27 | `dd9a89ca10` | dev | passou | PR titsch-guilherme/my-family-pal#941; jornada 07/02 do Android no emulador do MacBook Air, com o app de dev do PR |
| E15 | 2026-12-27 | `951ce7b6a5` | Local (swift test, macOS) | passou | branch `claude/project-thread-b7bvto`, PR a abrir; Home 141 e Core 172 testes; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E16 | 2026-12-28 | `f9fece1223` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#993; Home 153 e Core 193 (em `4cb0b614da`, sem mudança no Core desde então) testes; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |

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

Só as partes do `servico-saude` (`GetHomeHealthSummary`), do `servico-alimentacao` (`GetHomeNutritionSummary`) e do `servico-identidade-familia` (o recorde, nas preferências da conta). O painel no Android, no iPhone e no web ainda não foi construído, e as linhas dele ficam sem prova.

No web, só as regras têm teste unitário, com a leitura das consultas; a tela do painel vem no PR seguinte, e as linhas dela (mockado, captura e E2E) ficam sem prova.
