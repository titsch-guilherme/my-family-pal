---
id: VAL-RF-SAU-EXECUCAO-002
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-EXECUCAO-002
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-SAU-EXECUCAO-002 Registrar série

Requisito: [RF-SAU-EXECUCAO-002](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-002--registrar-série) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-002` | `9c1e1d2447131193` | E19 | — |
| Cenário | `Valores sugeridos` | `2b687e52fc98e342` | E2 | — |
| Cenário | `Registrar com um toque` | `b3dd4b6fba07f934` | E2 | — |
| Cenário | `Ajustar antes de registrar` | `a9316ee0dd76bb5f` | E2 | — |
| Cenário | `Registrar pela tecla de envio do teclado` | `01115bf4150e86b6` | E2 | — |
| Cenário | `Registrar pelo check da linha` | `5e07f2dd2d71514f` | E2 | — |
| Cenário | `Peso corporal` | `1e7a27a2650c1b36` | E2 | — |
| Cenário | `Corrigir série já registrada` | `bb20b93a9a925e69` | E2 | — |
| Cenário | `Registrar ao fechar o teclado` | `f642159246a90d5b` | E21 | — |
| Cenário | `Fechar o teclado com campo vazio` | `20fa708927761f63` | E21 | — |
| Cenário | `Carga da série anterior` | `3da4c765606b5f30` | E21 | — |
| Cenário | `Carga com duas casas decimais` | `8dfebf89d3a7a98b` | E21 | — |
| RN | `RN-SAU-EXECUCAO-003` | `364cfee62a382190` | E21 | — |
| RN | `RN-SAU-EXECUCAO-004` | `9ebfc782fce1215e` | E50 | agente, sau, web |
| Contrato | `codigo/contratos/health/commands/LogWorkoutSet.v1.json` | `5af23863735792b7` | E32 | — |
| Tela | `saude-e-exercicios/ExecucaoTreino` | `78e98b9e2a9e9fad` | E50 | ios, web |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E21 | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E2 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E21 | — |
| Componente | `RestTimer` | `06d85409af4bef0c` | E50 | ios, web |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E21 | — |
| Componente | `SetTimer` | `d827be00628b4d1f` | E34 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E21 | — |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E21 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 | — |
| Fluxo | `saude-e-exercicios/02-fazer-treino-guiado` | `7c5fc2e98682dd63` | E21 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Valores sugeridos | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E41 | passou |
| C01 Valores sugeridos | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao002Test.kt` | Local (JVM, Gradle) | E50 | passou |
| C01 Valores sugeridos | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-002.test.tsx` | Local (Vitest) | E41 | passou |
| C02 Registrar com um toque | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E41 | passou |
| C02 Registrar com um toque | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao002Test.kt` | Local (JVM, Gradle) | E50 | passou |
| C02 Registrar com um toque | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-002.test.tsx` | Local (Vitest) | E41 | passou |
| C03 Ajustar antes de registrar | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E41 | passou |
| C03 Ajustar antes de registrar | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao002Test.kt` | Local (JVM, Gradle) | E50 | passou |
| C03 Ajustar antes de registrar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-002.test.tsx` | Local (Vitest) | E41 | passou |
| C04 Registrar pela tecla de envio do teclado | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E41 | passou |
| C04 Registrar pela tecla de envio do teclado | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao002Test.kt` | Local (JVM, Gradle) | E50 | passou |
| C04 Registrar pela tecla de envio do teclado | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-002.test.tsx` | Local (Vitest) | E41 | passou |
| C05 Registrar pelo check da linha | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E41 | passou |
| C05 Registrar pelo check da linha | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao002Test.kt` | Local (JVM, Gradle) | E50 | passou |
| C05 Registrar pelo check da linha | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-002.test.tsx` | Local (Vitest) | E41 | passou |
| C06 Peso corporal | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E41 | passou |
| C06 Peso corporal | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao002Test.kt` | Local (JVM, Gradle) | E50 | passou |
| C06 Peso corporal | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-002.test.tsx` | Local (Vitest) | E41 | passou |
| C07 Corrigir série já registrada | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E41 | passou |
| C07 Corrigir série já registrada | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao002Test.kt` | Local (JVM, Gradle) | E50 | passou |
| C07 Corrigir série já registrada | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-002.test.tsx` | Local (Vitest) | E41 | passou |
| C02 Registrar com um toque | and | unitário (view model + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionWithoutNetworkTest.kt` | Local (JVM, Gradle) | E50 | passou |
| C07 Corrigir série já registrada | and | unitário (view model + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionWithoutNetworkTest.kt` | Local (JVM, Gradle) | E50 | passou |
| C11 Carga com duas casas decimais | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E41 | passou |
| C11 Carga com duas casas decimais | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-002.test.tsx` | Local (Vitest) | E41 | passou |
| C08 Registrar ao fechar o teclado | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C08 Registrar ao fechar o teclado | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-002.test.tsx` | Local (Vitest) | E41 | passou |
| C09 Fechar o teclado com campo vazio | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C09 Fechar o teclado com campo vazio | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-002.test.tsx` | Local (Vitest) | E41 | passou |
| C10 Carga da série anterior | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C10 Carga da série anterior | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-002.test.tsx` | Local (Vitest) | E41 | passou |
| C10 Carga da série anterior | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/session-rules.test.ts` | Local (Vitest) | E41 | passou |
| C01 Valores sugeridos | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E50 | passou |
| C01 Valores sugeridos | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao002Tests.swift` | Local (swift test, macOS) | E48 | passou |
| C01 Valores sugeridos | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao002Tests.swift` | Local (swift test, macOS) | E48 | passou |
| C02 Registrar com um toque | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E50 | passou |
| C02 Registrar com um toque | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao002Tests.swift` | Local (swift test, macOS) | E48 | passou |
| C02 Registrar com um toque | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao002Tests.swift` | Local (swift test, macOS) | E48 | passou |
| C02 Registrar com um toque | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E45 | passou |
| C03 Ajustar antes de registrar | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E50 | passou |
| C03 Ajustar antes de registrar | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionWithoutNetworkTest.kt` | Local (JVM, Gradle) | E50 | passou |
| C03 Ajustar antes de registrar | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao002Tests.swift` | Local (swift test, macOS) | E48 | passou |
| C03 Ajustar antes de registrar | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao002Tests.swift` | Local (swift test, macOS) | E48 | passou |
| C04 Registrar pela tecla de envio do teclado | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E50 | passou |
| C04 Registrar pela tecla de envio do teclado | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao002Tests.swift` | Local (swift test, macOS) | E48 | passou |
| C04 Registrar pela tecla de envio do teclado | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao002Tests.swift` | Local (swift test, macOS) | E48 | passou |
| C04 Registrar pela tecla de envio do teclado | ios | mockado (XCUITest no app Mock) | `codigo/apps/app-ios/MyFamilyPalMockUITests/KeyboardAndSheetUITests.swift` | Local (simulador iPhone 18 Pro) | E48 | passou |
| C05 Registrar pelo check da linha | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E50 | passou |
| C05 Registrar pelo check da linha | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao002Tests.swift` | Local (swift test, macOS) | E48 | passou |
| C05 Registrar pelo check da linha | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao002Tests.swift` | Local (swift test, macOS) | E48 | passou |
| C05 Registrar pelo check da linha | ios | mockado (ViewInspector + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao002ScreenTests.swift` | Local (swift test, macOS) | E48 | passou |
| C06 Peso corporal | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E50 | passou |
| C06 Peso corporal | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao002Tests.swift` | Local (swift test, macOS) | E48 | passou |
| C06 Peso corporal | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao002Tests.swift` | Local (swift test, macOS) | E48 | passou |
| C07 Corrigir série já registrada | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E50 | passou |
| C07 Corrigir série já registrada | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao002Tests.swift` | Local (swift test, macOS) | E48 | passou |
| C07 Corrigir série já registrada | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao002Tests.swift` | Local (swift test, macOS) | E48 | passou |
| C07 Corrigir série já registrada | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/SessionScreenSheetsTests.swift` | Local (swift test, macOS) | E48 | passou |
| C08 Registrar ao fechar o teclado | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E50 | passou |
| C08 Registrar ao fechar o teclado | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao002Tests.swift` | Local (swift test, macOS) | E48 | passou |
| C09 Fechar o teclado com campo vazio | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E50 | passou |
| C09 Fechar o teclado com campo vazio | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao002Tests.swift` | Local (swift test, macOS) | E48 | passou |
| C10 Carga da série anterior | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionRulesUnitTest.kt` | Local (JVM, Gradle) | E50 | passou |
| C10 Carga da série anterior | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E50 | passou |
| C10 Carga da série anterior | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao002Tests.swift` | Local (swift test, macOS) | E48 | passou |
| C10 Carga da série anterior | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao002Tests.swift` | Local (swift test, macOS) | E48 | passou |
| C11 Carga com duas casas decimais | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E50 | passou |
| C11 Carga com duas casas decimais | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao002Tests.swift` | Local (swift test, macOS) | E48 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-16 | `b334702e` | Local macOS: Vitest (web-app), Gradle JVM (Android) e swift test (iOS) | passou | branch `claude/project-thread-rpm9r1` (primeira rodada de feedbacks, etapa A do módulo 03, DEC-524); ainda sem PR. Suítes: web-app 154, Android 446 JVM, iOS 151; todas passaram |
| E4 | 2026-12-16 | `6cea1580` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois da aprovação da r22 e do merge da main. Suítes: serviço 207+89, web-app 150+101+61, Android 436 JVM (200 capturas Roborazzi), iOS 86+145+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E5 | 2026-12-16 | `0dc525d1` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois do merge da main com o PR 251. Suítes: serviço 207+89, web-app 159+101+61, Android 451 JVM (200 capturas Roborazzi), iOS 86+156+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E6 | 2026-12-16 | `a4df15f9` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois do merge da main com os PRs 251 e 255. Suítes: serviço 207+89, web-app 160+101+61, Android 460 JVM (200 capturas Roborazzi), iOS 86+163+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E7 | 2026-12-16 | `6f386b7c7` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#263 |
| E8 | 2026-12-17 | `59386656a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E9 | 2026-12-17 | `3228952b4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E10 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E11 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E12 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E13 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E14 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E15 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E16 | 2026-12-19 | `c97f95ef4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#375 |
| E17 | 2026-12-20 | `94b54ea6b` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#375 |
| E18 | 2026-12-20 | `94b54ea6b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#375 |
| E19 | 2026-12-20 | `d4f53f215` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#375 |
| E20 | 2026-12-20 | `9a927b022` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#375 |
| E21 | 2026-12-19 | `35f09d567` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E22 | 2026-12-19 | `9835f2dcc` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#384 |
| E23 | 2026-12-20 | `4878eda03` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E24 | 2026-12-23 | `51b781613` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E25 | 2026-12-23 | `1cd9593a3` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#444 |
| E26 | 2026-12-23 | `1cd9593a3` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#444 |
| E27 | 2026-12-23 | `2e832ef29` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#444 |
| E28 | 2026-12-24 | `d9be9d7a9` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#444 |
| E29 | 2026-12-24 | `bde4bf257` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#444; depois da main: workouts 346, command-side 268, query-side 143 |
| E30 | 2026-12-24 | `f687c61d9` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#444; iPhone depois da main: Core 116, Workouts 251 |
| E31 | 2026-12-24 | `ef2ceb501` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#444; depois da main: workouts 354, command-side 274, query-side 147 |
| E32 | 2026-12-24 | `ef2ceb501` | Local (swift test e simulador, macOS) | passou | PR titsch-guilherme/my-family-pal#444; depois da main: Core 116, Workouts 262 e 92 capturas |
| E33 | 2026-12-24 | `7e0b5705b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#444; main mais nova: workouts 355, goals 119, ui-web 132, command-side 284, query-side 168 |
| E34 | 2026-12-24 | `7e0b5705b` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#444; main mais nova: unit-jvm e Roborazzi do módulo 03, 793 testes |
| E35 | 2026-12-24 | `45c5ad551` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#444; main mais nova: workouts 392, goals 119, ui-web 133, teclado 16, command-side 295, query-side 173, api-agente 607; 55 capturas web |
| E36 | 2026-12-24 | `45c5ad551` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#444; main mais nova: unit-jvm e Roborazzi do módulo 03, 793 testes; Maestro 2 e E2E 10 no emulador |
| E37 | 2026-12-27 | `130cc6617` | Local (swift test, macOS) | passou | app-ios: Workouts 487 (Core 158 e Goals 191 em `8d6dc2324`, sem mudança depois), no PR titsch-guilherme/my-family-pal#933; os testes de tela do iPhone das DIV-2305 e DIV-2306 |
| E38 | 2026-12-27 | `426cd8f25` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#933; workouts do web 499, command-side da saúde 324 |
| E39 | 2026-12-27 | `4d9dcd81d` | CI ci-app-android (JVM, na `main`) | passou | [run 52109504796](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52109504796); o PR 933 não muda o Android |
| E40 | 2026-12-28 | `cc986b4cc5` | CI ci-app-android (JVM, na `main`) | passou | [run 52204035401](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52204035401); o PR 933 não muda o Android. Local, em `86df9ba54b` (PR 960, com a main e o 933): 03 unit-jvm 1195/0 e 136 capturas de ExecucaoTreino e TreinosPlano contra os protótipos atuais, mínimo de 95,1% |
| E41 | 2026-12-28 | `56fcabdd43` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#957; web e serviço depois da r41 (DIV-2117, DIV-2187): workouts 505, goals 176, ui-web 135, command-side 329, query-side 184 |
| E42 | 2026-12-28 | `ffd3225ee2` | Local (swift test, macOS e simulador) | passou | PR titsch-guilherme/my-family-pal#933, com a r41 do PR 955: Core 176, Workouts 608 e Goals 201; no simulador, 138 testes de tela do 03 e 35 do Core. Nenhuma falha |
| E43 | 2026-12-28 | `d61ca9f072` | Local (swift test, macOS e simulador) | passou | [PR 977](https://github.com/titsch-guilherme/my-family-pal/pull/977); o círculo inteiro do "✓" recebe o toque (DIV-2391); app-ios: Workouts 612: a primeira de quatro rodadas teve uma falha de `RfSauExecucao013Tests` (DIV-2444), e as outras três passaram inteiras; no simulador, 138 testes de tela do 03 |
| E44 | 2026-12-28 | `fdeefaf190` | Dev (Maestro, simulador de iPhone) | passou | [PR 977](https://github.com/titsch-guilherme/my-family-pal/pull/977); jornadas 03/07, 48, 53 e 54 contra dev, no lote que junta os PRs 916, 977, 979 e 987 (`lote/ios-977-979`) |
| E45 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |
| E46 | 2026-12-31 | `ba10a8394a` | Local (swift test, macOS e Xcode, simulador de iPhone 18 Pro) | passou | [PR 1097](https://github.com/titsch-guilherme/my-family-pal/pull/1097); Workouts 637, Core 207 e 64 no simulador, capturas do 03 138, sem falha. Para onde vai o leitor de tela ao fechar o teclado (DIV-2414); não ouvido num iPhone de verdade |
| E47 | 2026-12-31 | `ba10a8394a` | Dev (Maestro, simulador de iPhone 18 Pro) | passou | [PR 1097](https://github.com/titsch-guilherme/my-family-pal/pull/1097); jornadas 03/07, 48, 53 e 54 contra dev, de primeira |
| E48 | 2026-12-31 | `c338705602` | Local (swift test no macOS; simuladores iPhone 18 Pro e 18 Pro Max) | passou | [PR 1124](https://github.com/titsch-guilherme/my-family-pal/pull/1124); r42 do 03 no iPhone; testes de tela no app Mock em `fa2ed524f3` |
| E49 | 2026-12-31 | `fa2ed524f3` | Dev (Maestro, simuladores de iPhone) | passou | [PR 1124](https://github.com/titsch-guilherme/my-family-pal/pull/1124); jornadas 03/07, 48, 53, 54 e 57 contra dev |
| E50 | 2027-01-02 | `1632305533` | Local Linux (nuvem): Gradle JVM e Roborazzi (Android) | passou | [PR 1265](https://github.com/titsch-guilherme/my-family-pal/pull/1265) (DIV-2865); suíte do 03 com 1580 testes, sem falha; cinco casos novos do C08: outro app, teclado que sai junto com a janela, teclado que some com o app parado, aviso atrasado na volta e teclado que continuou aberto; capturas `execucao-treino-serie`, `-descanso` e `-peso-corporal` a partir de 98,1% do protótipo |
| E51 | 2027-01-02 | `29a1b1620b` | Dev (Maestro, emulador Android); fluxos do build Mock | passou | [PR 1265](https://github.com/titsch-guilherme/my-family-pal/pull/1265) (DIV-2865); jornadas 03/07, 48, 53 e 54 contra dev e os dois fluxos do build Mock, no lote que junta este PR a outros; nenhuma delas sai do app nem gira a tela com o teclado aberto |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04, C05, C06, C07 | — | E2 |
| V2 | 2026-12-16 | Tela `saude-e-exercicios/ExecucaoTreino` d6f14731→c76bdd42 | C01, C02, C03, C04, C05, C06, C07 | — | E4 |
| V3 | 2026-12-17 | só web: Cenário `Registrar ao fechar o teclado` novo; Cenário `Fechar o teclado com campo vazio` novo; Cenário `Carga da série anterior` novo; Cenário `Carga com duas casas decimais` novo; RN `RN-SAU-EXECUCAO-003` a882f569→364cfee6; RN `RN-SAU-EXECUCAO-004` c6bb6827→b89abd24; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` f1697900→5de7f3d7; Tela `saude-e-exercicios/ExecucaoTreino` c76bdd42→a8eae146; Componente `RestTimer` 14d6d037→863e1849; Componente `SetRow` 9b27b89f→7ca14cad; Componente `StepProgress` 84ba4408→31f51219; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` b75e6d90→7c5fc2e9 | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E10 |
| V4 | 2026-12-17 | só web: Cenário `Registrar ao fechar o teclado` falta em and, ios, sau; Cenário `Fechar o teclado com campo vazio` falta em and, ios, sau; Cenário `Carga da série anterior` falta em and, ios, sau; Cenário `Carga com duas casas decimais` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-003` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-004` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `NavigationRail` 4feab192→6018bfc4; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` d93df143→3bc0c698; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E11 |
| V5 | 2026-12-17 | só web: Cenário `Registrar ao fechar o teclado` falta em and, ios, sau; Cenário `Fechar o teclado com campo vazio` falta em and, ios, sau; Cenário `Carga da série anterior` falta em and, ios, sau; Cenário `Carga com duas casas decimais` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-003` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-004` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` a8eae146→312d0c84; Componente `NavigationRail` falta em and, ios; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E12 |
| V6 | 2026-12-17 | só and: Cenário `Registrar ao fechar o teclado` falta em and, ios, sau; Cenário `Fechar o teclado com campo vazio` falta em and, ios, sau; Cenário `Carga da série anterior` falta em and, ios, sau; Cenário `Carga com duas casas decimais` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-003` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-004` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E14 |
| V7 | 2026-12-19 | só sau: Cenário `Registrar ao fechar o teclado` falta em ios, sau; Cenário `Fechar o teclado com campo vazio` falta em ios, sau; Cenário `Carga da série anterior` falta em ios, sau; Cenário `Carga com duas casas decimais` falta em ios, sau; RN `RN-SAU-EXECUCAO-003` falta em ios, sau; RN `RN-SAU-EXECUCAO-004` falta em ios, sau; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` 312d0c84→a5a528c3; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03, C04, C05, C06, C07, C11 | C08: acontece no aparelho, o serviço não tem caso; C09: acontece no aparelho, o serviço não tem caso; C10: acontece no aparelho, o serviço não tem caso | E16 |
| V8 | 2026-12-19 | só and: Cenário `Registrar ao fechar o teclado` falta em ios; Cenário `Fechar o teclado com campo vazio` falta em ios; Cenário `Carga da série anterior` falta em ios; Cenário `Carga com duas casas decimais` falta em ios; RN `RN-SAU-EXECUCAO-003` falta em ios; RN `RN-SAU-EXECUCAO-004` falta em ios; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios, web; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | — | C01: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou; C02: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou; C03: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou; C04: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou; C05: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou; C06: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou; C07: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou; C08: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou; C09: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou; C10: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou; C11: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou | E15 |
| V9 | 2026-12-19 | só web: Cenário `Registrar ao fechar o teclado` falta em ios; Cenário `Fechar o teclado com campo vazio` falta em ios; Cenário `Carga da série anterior` falta em ios; Cenário `Carga com duas casas decimais` falta em ios; RN `RN-SAU-EXECUCAO-003` falta em ios; RN `RN-SAU-EXECUCAO-004` falta em ios; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios, web; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | — | C01: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou; C02: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou; C03: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou; C04: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou; C05: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou; C06: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou; C07: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou; C08: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou; C09: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou; C10: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou; C11: a tela só passou a citar o RF-SAU-EXECUCAO-013 na linha Requisitos do README, nada da série mudou | E13 |
| V10 | 2026-12-19 | só and: Cenário `Registrar ao fechar o teclado` falta em ios; Cenário `Fechar o teclado com campo vazio` falta em ios; Cenário `Carga da série anterior` falta em ios; Cenário `Carga com duas casas decimais` falta em ios; RN `RN-SAU-EXECUCAO-003` falta em ios; RN `RN-SAU-EXECUCAO-004` falta em ios; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em ios; Tela `saude-e-exercicios/ExecucaoTreino` a5a528c3→287139c1; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E17 |
| V11 | 2026-12-19 | só web: Cenário `Registrar ao fechar o teclado` falta em ios; Cenário `Fechar o teclado com campo vazio` falta em ios; Cenário `Carga da série anterior` falta em ios; Cenário `Carga com duas casas decimais` falta em ios; RN `RN-SAU-EXECUCAO-003` falta em ios; RN `RN-SAU-EXECUCAO-004` falta em ios; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios, web; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E18 |
| V12 | 2026-12-19 | só web: Cenário `Registrar ao fechar o teclado` falta em ios; Cenário `Fechar o teclado com campo vazio` falta em ios; Cenário `Carga da série anterior` falta em ios; Cenário `Carga com duas casas decimais` falta em ios; RN `RN-SAU-EXECUCAO-003` falta em ios; RN `RN-SAU-EXECUCAO-004` falta em ios; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E19 |
| V13 | 2026-12-20 | só and: Cenário `Registrar ao fechar o teclado` falta em ios; Cenário `Fechar o teclado com campo vazio` falta em ios; Cenário `Carga da série anterior` falta em ios; Cenário `Carga com duas casas decimais` falta em ios; RN `RN-SAU-EXECUCAO-003` falta em ios; RN `RN-SAU-EXECUCAO-004` falta em ios; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E20 |
| V14 | 2026-12-20 | só ios: Cenário `Registrar ao fechar o teclado` falta em ios; Cenário `Fechar o teclado com campo vazio` falta em ios; Cenário `Carga da série anterior` falta em ios; Cenário `Carga com duas casas decimais` falta em ios; RN `RN-SAU-EXECUCAO-003` falta em ios; RN `RN-SAU-EXECUCAO-004` falta em ios; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` retirado; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E21 |
| V15 | 2026-12-20 | só sau: RF `RF-SAU-EXECUCAO-002` falta em and, sau, web | C01, C02, C03, C04, C05, C06, C07, C11 | C08: no aparelho, sem serviço; C09: no aparelho, sem serviço; C10: no aparelho, sem serviço | E22 |
| V16 | 2026-12-20 | só and: RF `RF-SAU-EXECUCAO-002` falta em and, web; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` novo | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E20 |
| V17 | 2026-12-20 | só web: RF `RF-SAU-EXECUCAO-002` falta em web; Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em ios, sau, web | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E19 |
| V18 | 2026-12-20 | só ios: Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em ios, sau | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E23 |
| V19 | 2026-12-20 | só sau: Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em sau | C01, C02, C03, C04, C05, C06, C07, C11 | C08: no aparelho, sem serviço; C09: no aparelho, sem serviço; C10: no aparelho, sem serviço | E22 |
| V20 | 2026-12-24 | só sau, web: Tela `saude-e-exercicios/ExecucaoTreino` 287139c1→ab4aadcd; Componente `SetTimer` novo | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E28 |
| V21 | 2026-12-24 | só ios: Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `SetTimer` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E30 |
| V22 | 2026-12-24 | só sau, web: Tela `saude-e-exercicios/ExecucaoTreino` ab4aadcd→ba7ab227; Componente `SetTimer` falta em and | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E31 |
| V23 | 2026-12-24 | só ios: Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `SetTimer` falta em and | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E32 |
| V24 | 2026-12-24 | só and: Tela `saude-e-exercicios/ExecucaoTreino` falta em and; Componente `SetTimer` falta em and | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E34 |
| V25 | 2026-12-24 | só sau, web: Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` 5de7f3d7→5af23863 | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E35 |
| V26 | 2026-12-24 | só and: Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E36 |
| V27 | 2026-12-24 | só ios: Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` falta em ios | — | C01: o contrato LogWorkoutSet só passou o máximo de 2 h para 6 h, o iPhone não envia esse comando e o código dele não mudou desde a E32; C02: o contrato LogWorkoutSet só passou o máximo de 2 h para 6 h, o iPhone não envia esse comando e o código dele não mudou desde a E32; C03: o contrato LogWorkoutSet só passou o máximo de 2 h para 6 h, o iPhone não envia esse comando e o código dele não mudou desde a E32; C04: o contrato LogWorkoutSet só passou o máximo de 2 h para 6 h, o iPhone não envia esse comando e o código dele não mudou desde a E32; C05: o contrato LogWorkoutSet só passou o máximo de 2 h para 6 h, o iPhone não envia esse comando e o código dele não mudou desde a E32; C06: o contrato LogWorkoutSet só passou o máximo de 2 h para 6 h, o iPhone não envia esse comando e o código dele não mudou desde a E32; C07: o contrato LogWorkoutSet só passou o máximo de 2 h para 6 h, o iPhone não envia esse comando e o código dele não mudou desde a E32; C08: o contrato LogWorkoutSet só passou o máximo de 2 h para 6 h, o iPhone não envia esse comando e o código dele não mudou desde a E32; C09: o contrato LogWorkoutSet só passou o máximo de 2 h para 6 h, o iPhone não envia esse comando e o código dele não mudou desde a E32; C10: o contrato LogWorkoutSet só passou o máximo de 2 h para 6 h, o iPhone não envia esse comando e o código dele não mudou desde a E32; C11: o contrato LogWorkoutSet só passou o máximo de 2 h para 6 h, o iPhone não envia esse comando e o código dele não mudou desde a E32 | E32 |
| V28 | 2026-12-27 | só ios: Tela `saude-e-exercicios/ExecucaoTreino` ba7ab227→bf699a3a | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E37 |
| V29 | 2026-12-27 | só web: Tela `saude-e-exercicios/ExecucaoTreino` falta em and, web | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E38 |
| V30 | 2026-12-27 | só and: Tela `saude-e-exercicios/ExecucaoTreino` falta em and | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E39 |
| V31 | 2026-12-27 | só and: Tela `saude-e-exercicios/ExecucaoTreino` bf699a3a→25a27224 | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E40 |
| V32 | 2026-12-27 | só sau, web: Tela `saude-e-exercicios/ExecucaoTreino` falta em ios, web | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E41 |
| V33 | 2026-12-27 | só ios: Tela `saude-e-exercicios/ExecucaoTreino` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E42 |
| V34 | 2026-12-31 | só ios: RN `RN-SAU-EXECUCAO-004` b89abd24→9ebfc782; Tela `saude-e-exercicios/ExecucaoTreino` 25a27224→a1d889b2 | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E48 |
| V35 | 2027-01-02 | só and: RN `RN-SAU-EXECUCAO-004` falta em agente, and, sau, web; Tela `saude-e-exercicios/ExecucaoTreino` a1d889b2→78e98b9e; Componente `RestTimer` 863e1849→06d85409 | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | — | E50 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

- 2027-01-02 (DIV-2865, Android): o teclado que some com a janela (outro app, giro, tela dividida, folha) não registra a série, e o digitado fica no campo. Limite aceito pelo coordenador: fechar o teclado menos de meio segundo depois de voltar ao app também não registra, e o número fica.
