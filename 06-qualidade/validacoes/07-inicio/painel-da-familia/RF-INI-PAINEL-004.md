---
id: VAL-RF-INI-PAINEL-004
status: rascunho
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia/historias-de-usuario]
afeta: [app-android, app-ios, web-app, servico-saude]
rf: RF-INI-PAINEL-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-INI-PAINEL-004 Widget Treino de hoje

Requisito: [RF-INI-PAINEL-004](../../../../01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia/historias-de-usuario/README.md#rf-ini-painel-004--widget-treino-de-hoje) · capacidade `painel-da-familia` · matriz: [RF-INI-PAINEL-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-INI-PAINEL-004` | `420b1e2279a88b2e` | — |
| Cenário | `Treino do dia por membro` | `6111b6a96d81ed0f` | — |
| Cenário | `Treino em andamento` | `e0ceb8783f34b0db` | — |
| Cenário | `Ninguém tem plano` | `5b6f1eb3d1b5c8c8` | — |
| Cenário | `Plano por estrutura no dia do treino` | `4d9ec2cf89f584ac` | — |
| Cenário | `Plano por estrutura no dia de folga` | `4f31682eba1bd4d0` | — |
| Cenário | `Treino de outro membro em andamento no celular dele` | `a33141463eea1e8b` | — |
| RN | `RN-INI-PAINEL-005` | `45ef2f9348b168a3` | — |
| RN | `RN-INI-PAINEL-010` | `419856104bb42d0c` | — |
| Contrato | `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` | `6f96ab9e4556e274` | — |
| Contrato | `codigo/contratos/health/queries/GetHomeHealthSummary.v1.json` | `7f9e5d1e5f68fbc9` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-INI-PAINEL-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Treino do dia por membro | and, ios, web |  |  |  |  |  |
| C01 Treino do dia por membro | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/painel-dominio.test.ts` | Local (Vitest) | E2 | passou |
| C01 Treino do dia por membro | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Treino do dia por membro | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/07-inicio/02-painel-da-familia.spec.mjs` | dev | E3 | passou |
| C01 Treino do dia por membro | sau | unitário (Vitest, HTTP em memória) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-ini-painel.test.ts` | Local (Vitest) | E1 | passou |
| C01 Treino do dia por membro | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/PanelRulesTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C01 Treino do dia por membro | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomePanelTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C01 Treino do dia por membro | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/07-inicio/02-painel-da-familia.yaml` | dev | E15 | passou |
| C01 Treino do dia por membro | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/PanelRulesTests.swift` | Local (swift test, macOS) | E17 | passou |
| C01 Treino do dia por membro | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomePanelTests.swift` | Local (swift test, macOS) | E17 | passou |
| C02 Treino em andamento | and, ios, web |  |  |  |  |  |
| C02 Treino em andamento | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/painel-dominio.test.ts` | Local (Vitest) | E2 | passou |
| C02 Treino em andamento | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Treino em andamento | sau | unitário (Vitest, HTTP em memória) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-ini-painel.test.ts` | Local (Vitest) | E1 | passou |
| C02 Treino em andamento | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/PanelRulesTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C02 Treino em andamento | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomePanelTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C02 Treino em andamento | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeViewModelTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C02 Treino em andamento | ios | unitário | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E17 | passou |
| C02 Treino em andamento | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/PanelRulesTests.swift` | Local (swift test, macOS) | E17 | passou |
| C02 Treino em andamento | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeModelTests.swift` | Local (swift test, macOS) | E17 | passou |
| C02 Treino em andamento | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomePanelTests.swift` | Local (swift test, macOS) | E17 | passou |
| C02 Treino em andamento | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/ResumeFromHomeTests.swift` | Local (swift test, macOS) | E17 | passou |
| C03 Ninguém tem plano | and, ios, web |  |  |  |  |  |
| C03 Ninguém tem plano | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/painel-dominio.test.ts` | Local (Vitest) | E2 | passou |
| C03 Ninguém tem plano | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Ninguém tem plano | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/07-inicio/01-inicio-do-adulto.spec.mjs` | dev | E3 | passou |
| C03 Ninguém tem plano | sau | — | N/A — o serviço devolve `no_plan` por membro (provado em C01); o estado vazio é do app | — | — | — |
| C03 Ninguém tem plano | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/07-inicio/01-inicio-do-adulto.yaml` | dev | E10 | passou |
| C03 Ninguém tem plano | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/PanelRulesTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C03 Ninguém tem plano | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/PanelRulesTests.swift` | Local (swift test, macOS) | E17 | passou |
| C04 Plano por estrutura no dia do treino | and, ios, web |  |  |  |  |  |
| C04 Plano por estrutura no dia do treino | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/painel-dominio.test.ts` | Local (Vitest) | E2 | passou |
| C04 Plano por estrutura no dia do treino | sau | unitário (Vitest, HTTP em memória) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-ini-painel.test.ts` | Local (Vitest) | E1 | passou |
| C04 Plano por estrutura no dia do treino | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/PanelRulesTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C04 Plano por estrutura no dia do treino | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/PanelRulesTests.swift` | Local (swift test, macOS) | E17 | passou |
| C05 Plano por estrutura no dia de folga | and, ios, web |  |  |  |  |  |
| C05 Plano por estrutura no dia de folga | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/painel-dominio.test.ts` | Local (Vitest) | E2 | passou |
| C05 Plano por estrutura no dia de folga | sau | unitário (Vitest, HTTP em memória) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-ini-painel.test.ts` | Local (Vitest) | E14 | passou |
| C05 Plano por estrutura no dia de folga | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/PanelRulesTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C05 Plano por estrutura no dia de folga | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/PanelRulesTests.swift` | Local (swift test, macOS) | E17 | passou |
| C06 Treino de outro membro em andamento no celular dele | and, ios, web |  |  |  |  |  |
| C06 Treino de outro membro em andamento no celular dele | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/painel-dominio.test.ts` | Local (Vitest) | E2 | passou |
| C06 Treino de outro membro em andamento no celular dele | sau | — | N/A — a sessão do celular vive no aparelho (ADR-0038, INI-P-22) e só chega ao serviço quando é salva | — | — | — |
| C06 Treino de outro membro em andamento no celular dele | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/PanelRulesTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C06 Treino de outro membro em andamento no celular dele | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/PanelRulesTests.swift` | Local (swift test, macOS) | E17 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-23 | `2048e1d19` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#431; `servico-saude`: command-side 244 e query-side 115 testes |
| E2 | 2026-12-23 | `04e9ebdfb` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#468; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E3 | 2026-12-24 | `61a15bdfd` | dev | passou | PR titsch-guilherme/my-family-pal#484; jornada web 07/01 e 07/02 no app publicado (`457d83783`, com o deploy de `12901306e` em curso) |
| E4 | 2026-12-26 | `b732d8ad98` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E5 | 2026-12-26 | `b56d052c32` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E6 | 2026-12-26 | `7ef7356644` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E7 | 2026-12-26 | `5c018f1c17` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E8 | 2026-12-26 | `5bc2f83b2c` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E9 | 2026-12-26 | `ed7001fd25` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E10 | 2026-12-26 | `cf8bde52d9` | dev | passou | PR titsch-guilherme/my-family-pal#804; jornada 07/01 do Android no emulador `MFP_E2E`, com o app de dev do PR |
| E11 | 2026-12-26 | `215938f155` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E12 | 2026-12-26 | `783ffa472f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E13 | 2026-12-26 | `6cca7423d3` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#881; 433 testes do 07 no Android; treino do ciclo adiantado em dia de folga (DIV-2052) |
| E14 | 2026-12-26 | `6cca7423d3` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#881; `servico-saude`: command-side 324 e query-side 183 testes |
| E15 | 2026-12-27 | `dd9a89ca10` | dev | passou | PR titsch-guilherme/my-family-pal#941; jornada 07/02 do Android no emulador do MacBook Air, com o app de dev do PR |
| E16 | 2026-12-27 | `951ce7b6a5` | Local (swift test, macOS) | passou | branch `claude/project-thread-b7bvto`, PR a abrir; Home 141 e Core 172 testes; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E17 | 2026-12-28 | `f9fece1223` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#993; Home 153 e Core 193 (em `4cb0b614da`, sem mudança no Core desde então) testes; Treinos 623 em `f0a3436803`, pacote que não mudou desde então; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |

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

Só a parte do `servico-saude` (consulta `GetHomeHealthSummary`). O painel no Android, no iPhone e no web ainda não foi construído, e as linhas dele ficam sem prova.

No web, só as regras têm teste unitário, com a leitura das consultas; a tela do painel vem no PR seguinte, e as linhas dela (mockado, captura e E2E) ficam sem prova.
