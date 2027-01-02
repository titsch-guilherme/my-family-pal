---
id: VAL-RF-SAU-EXERCICIO-001
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-EXERCICIO-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-SAU-EXERCICIO-001 Buscar e filtrar exercícios da biblioteca

Requisito: [RF-SAU-EXERCICIO-001](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario/README.md#rf-sau-exercicio-001--buscar-e-filtrar-exercícios-da-biblioteca) · capacidade `exercicios` · matriz: [RF-SAU-EXERCICIO-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-SAU-EXERCICIO-001` | `390dccf08559bb2c` | E13 | — |
| Cenário | `Buscar por nome` | `b2a612276a94b2aa` | E3 | — |
| Cenário | `Filtrar por grupo muscular e equipamento` | `8856be35c026cf9d` | E2 | — |
| Cenário | `Busca no idioma do app` | `9fda2640ce032131` | E2 | — |
| Cenário | `Nada encontrado` | `c8f4a44f6e26b55f` | E2 | — |
| Cenário | `Escolher vários para o treino` | `a904beca20e3c2ee` | E2 | — |
| Cenário | `Buscar com erro de digitação` | `44146b2e90e19f12` | E3 | — |
| Cenário | `Filtros recolhidos (pedido de 2026-12-15, EXR-01)` | `aed21bebc558a30b` | E13 | — |
| Cenário | `Buscar com o celular deitado` | `9e06017be944f9f9` | E31 | agente, sau |
| RN | `RN-SAU-EXERCICIO-001` | `ff14aa9fd5757a97` | E2 | — |
| RN | `RN-SAU-EXERCICIO-004` | `b6776e95d7ed2ce1` | E31 | agente, sau |
| Contrato | `codigo/contratos/health/queries/SearchExercises.v1.json` | `dc3dfa5dbe9c081b` | E27 | — |
| Tela | `saude-e-exercicios/BibliotecaExercicios` | `e09ac947e40fcf4f` | E36 | web |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E13 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 | — |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `Card` | `45548f5420e11dbb` | E13 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E13 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E13 | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E2 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 | — |
| Componente | `MuscleMap` | `e811b723aa42df93` | E2 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E13 | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E13 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 | — |
| Fluxo | `saude-e-exercicios/01-montar-plano` | `4255142c4160cce7` | E2 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXERCICIO-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Buscar por nome | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E27 | passou |
| C01 Buscar por nome | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio001Test.kt` | Local (JVM, Gradle) | E34 | passou |
| C01 Buscar por nome | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-001.test.tsx` | Local (Vitest) | E31 | passou |
| C02 Filtrar por grupo muscular e equipamento | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E27 | passou |
| C02 Filtrar por grupo muscular e equipamento | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio001Test.kt` | Local (JVM, Gradle) | E34 | passou |
| C02 Filtrar por grupo muscular e equipamento | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-001.test.tsx` | Local (Vitest) | E31 | passou |
| C03 Busca no idioma do app | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E27 | passou |
| C03 Busca no idioma do app | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio001Test.kt` | Local (JVM, Gradle) | E34 | passou |
| C03 Busca no idioma do app | and | mockado (cliente HTTP com respostas gravadas) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/HttpHealthStoreTest.kt` | Local (JVM, Gradle) | E34 | passou |
| C03 Busca no idioma do app | and | unidade (tela Treinos) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/PlanLanguageTest.kt` | Local (JVM, Gradle) | E34 | passou |
| C03 Busca no idioma do app | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-001.test.tsx` | Local (Vitest) | E31 | passou |
| C04 Nada encontrado | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E27 | passou |
| C04 Nada encontrado | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio001Test.kt` | Local (JVM, Gradle) | E34 | passou |
| C04 Nada encontrado | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-001.test.tsx` | Local (Vitest) | E31 | passou |
| C05 Escolher vários para o treino | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E27 | passou |
| C05 Escolher vários para o treino | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio001Test.kt` | Local (JVM, Gradle) | E34 | passou |
| C05 Escolher vários para o treino | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-001.test.tsx` | Local (Vitest) | E31 | passou |
| C01 Buscar por nome | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio001Tests.swift` | Local (swift test, macOS) | E36 | passou |
| C01 Buscar por nome | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio001ScreenTests.swift` | Local (swift test, macOS) | E36 | passou |
| C02 Filtrar por grupo muscular e equipamento | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio001Tests.swift` | Local (swift test, macOS) | E36 | passou |
| C02 Filtrar por grupo muscular e equipamento | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio001ScreenTests.swift` | Local (swift test, macOS) | E36 | passou |
| C03 Busca no idioma do app | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio001Tests.swift` | Local (swift test, macOS) | E36 | passou |
| C03 Busca no idioma do app | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio001ScreenTests.swift` | Local (swift test, macOS) | E36 | passou |
| C03 Busca no idioma do app | ios | screenshot (swift-snapshot-testing, simulador) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (simulador iOS) | E36 | passou |
| C04 Nada encontrado | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio001Tests.swift` | Local (swift test, macOS) | E36 | passou |
| C04 Nada encontrado | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio001ScreenTests.swift` | Local (swift test, macOS) | E36 | passou |
| C05 Escolher vários para o treino | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio001Tests.swift` | Local (swift test, macOS) | E36 | passou |
| C05 Escolher vários para o treino | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio001ScreenTests.swift` | Local (swift test, macOS) | E36 | passou |
| C06 Buscar com erro de digitação | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E27 | passou |
| C06 Buscar com erro de digitação | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio001Test.kt` | Local (JVM, Gradle) | E34 | passou |
| C06 Buscar com erro de digitação | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-001.test.tsx` | Local (Vitest) | E31 | passou |
| C06 Buscar com erro de digitação | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio001Tests.swift` | Local (swift test, macOS) | E36 | passou |
| C06 Buscar com erro de digitação | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio001ScreenTests.swift` | Local (swift test, macOS) | E36 | passou |
| C01 Buscar por nome | and | mockado (Compose + Robolectric, dados em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio001ScreenTest.kt` | Local (JVM, Gradle) | E34 | passou |
| C01 Buscar por nome | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E27 | passou |
| C06 Buscar com erro de digitação | and | mockado (Compose + Robolectric, dados em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio001ScreenTest.kt` | Local (JVM, Gradle) | E34 | passou |
| C02 Filtrar por grupo muscular e equipamento | and | mockado (Compose + Robolectric, dados em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio001ScreenTest.kt` | Local (JVM, Gradle) | E34 | passou |
| C03 Busca no idioma do app | and | mockado (Compose + Robolectric, dados em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio001ScreenTest.kt` | Local (JVM, Gradle) | E34 | passou |
| C04 Nada encontrado | and | mockado (Compose + Robolectric, dados em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio001ScreenTest.kt` | Local (JVM, Gradle) | E34 | passou |
| C05 Escolher vários para o treino | and | mockado (Compose + Robolectric, dados em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio001ScreenTest.kt` | Local (JVM, Gradle) | E34 | passou |
| C03 Busca no idioma do app | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-001.test.tsx` | Local (Vitest) | E31 | passou |
| C03 Busca no idioma do app | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E31 | passou |
| C03 Busca no idioma do app | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/capturas/plano/PlanScreenshotTest.kt` | Local (JVM, Gradle) | E34 | passou |
| C07 Filtros recolhidos (pedido de 2026-12-15, EXR-01) | sau | N/A | N/A — sem camada do serviço na tabela de casos: é só da tela | — | — | — |
| C07 Filtros recolhidos (pedido de 2026-12-15, EXR-01) | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio001Test.kt` | Local (JVM, Gradle) | E34 | passou |
| C07 Filtros recolhidos (pedido de 2026-12-15, EXR-01) | and | mockado (Compose + Robolectric, dados em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio001ScreenTest.kt` | Local (JVM, Gradle) | E34 | passou |
| C07 Filtros recolhidos (pedido de 2026-12-15, EXR-01) | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Roborazzi) | E34 | passou |
| C07 Filtros recolhidos (pedido de 2026-12-15, EXR-01) | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-001.test.tsx` | Local (Vitest) | E31 | passou |
| C07 Filtros recolhidos (pedido de 2026-12-15, EXR-01) | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E31 | passou |
| C07 Filtros recolhidos (pedido de 2026-12-15, EXR-01) | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio001ScreenTests.swift` | Local (swift test, macOS) | E36 | passou |
| C07 Filtros recolhidos (pedido de 2026-12-15, EXR-01) | ios | screenshot (swift-snapshot-testing, simulador) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (simulador iOS) | E36 | passou |
| C08 Buscar com o celular deitado | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio001ScreenTest.kt` | Local (JVM, Gradle) | E34 | passou |
| C08 Buscar com o celular deitado | and | screenshot (Roborazzi, comparado ao protótipo) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/capturas/plano/PlanScreenshotTest.kt` | Local (JVM, Gradle) | E34 | passou |
| C08 Buscar com o celular deitado | ios | screenshot (swift-snapshot-testing, comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (simulador iPhone 18 Pro Max) | E36 | passou |
| C08 Buscar com o celular deitado | ios | mockado (XCUITest no app Mock) | `codigo/apps/app-ios/MyFamilyPalMockUITests/KeyboardAndSheetUITests.swift` | Local (simulador iPhone 18 Pro) | E36 | passou |
| C01 Buscar por nome | web | mockado (adaptador HTTP com respostas gravadas) | `codigo/apps/web-app/modules/workouts/tests/http-library-gateway.test.ts` | Local (Vitest) | E31 | passou |
| C08 Buscar com o celular deitado | web | — | N/A — só nos apps, como na tabela de casos de teste | — | — | — |
| C01 Buscar por nome | and | mockado (cliente HTTP com respostas gravadas) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/LibraryFirstLoadTest.kt` | Local (JVM, Gradle) | E34 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-15 | `5e55f391` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | branch `claude/project-thread-jsutg4` (busca por relevância, ADR-0076, e ordem proposta da troca); ainda sem PR próprio. Suítes: serviço 207+89, web-app 150 (workouts), Android 434 JVM, iOS 143 swift test e 86 snapshots; todas passaram. Serviço e web-app rodaram em `90a1ba31` e iOS em `9c7376f0`; os commits seguintes até `5e55f391` só mudam a tela da Biblioteca no Android. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E4 | 2026-12-16 | `a4df15f9` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois do merge da main com os PRs 251 e 255. Suítes: serviço 207+89, web-app 160+101+61, Android 460 JVM (200 capturas Roborazzi), iOS 86+163+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E5 | 2026-12-16 | `1f86821d` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois do merge da main com os PRs 251 e 255. Suítes: serviço 207+89, web-app 161+101+61, Android 464 JVM (200 capturas Roborazzi), iOS 86+166+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E6 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E7 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E8 | 2026-12-17 | `a290e7dd1` | Local (Vitest; captura no Chromium) | passou | PR titsch-guilherme/my-family-pal#264 |
| E9 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E10 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E11 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E12 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E13 | 2026-12-19 | `2ef660256` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots no simulador (iOS), Maestro e E2E contra dev (Android e iOS) | passou | PR titsch-guilherme/my-family-pal#356 |
| E14 | 2026-12-19 | `8b0263e82` | Local macOS: swift test (iOS: core 112, workouts 180, goals 99) e snapshots no simulador (87); Vitest (web-app: workouts 248, goals 105, ui-web 90) | passou | branch `claude/project-thread-qu6xmg` (DIV-217, DIV-219 e TRE-01 no iPhone); PR a abrir |
| E15 | 2026-12-20 | `5c9e1ce5b` | Local macOS: swift test (iOS: core 114, workouts 182, goals 99), snapshots no simulador (88), Maestro (3) e E2E contra dev (7) no iPhone; Vitest (web-app: workouts 259, ui-web 91) e teclado (16) | passou | [PR 383](https://github.com/titsch-guilherme/my-family-pal/pull/383), depois de trazer a main com a r31 (PRs 381 e 386) |
| E16 | 2026-12-23 | `67d4207ed` | Local Linux (nuvem): Vitest (serviço: command-side 241, query-side 100; web-app: workouts 285, goals 115, ui-web 92), teclado e capturas no Chromium | passou | branch `claude/biblioteca-de-exercicios` (EXR-01 e EXR-02 no web); PR a abrir |
| E17 | 2026-12-24 | `bceb79991` | Local (JVM, Gradle; Roborazzi) | passou | [PR 547](https://github.com/titsch-guilherme/my-family-pal/pull/547); unit-jvm do 03: 791; telas da busca, dos filtros, da troca e da busca vazia de 96,7% a 99,3% do protótipo |
| E18 | 2026-12-24 | `e78e94d5b` | Local Linux (nuvem): Vitest (serviço: command-side 279, query-side 148; web-app: workouts 380, goals 119, ui-web 133; api-agente 606), teclado e 73 capturas no Chromium (as capturas em `f4604019a`, sem mudança no web depois) | passou | PR my-family-pal#516 |
| E19 | 2026-12-26 | `e2c1df03e` | Local (swift test, macOS) | passou | [PR 802](https://github.com/titsch-guilherme/my-family-pal/pull/802), `main` em `e2c1df03e`: Workouts 267, Goals 105 |
| E20 | 2026-12-26 | `7a02a887c` | Local Linux (nuvem): JVM (Gradle, Roborazzi) e Vitest | passou | [PR 811](https://github.com/titsch-guilherme/my-family-pal/pull/811); app-android unit-jvm 850; serviço de saúde 302 e 179, web-app workouts 411 |
| E21 | 2026-12-26 | `fc7ffb407` | Local (swift test, macOS; capturas no simulador iPhone 18 Pro Max) | passou | [PR 850](https://github.com/titsch-guilherme/my-family-pal/pull/850); app-ios workouts 278, snapshots 94, core 131, goals 105 |
| E22 | 2026-12-27 | `1ab8aef65` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | PR do idioma dos exercícios (`DIV-2295`): app-android unit-jvm 1169 no 03; o idioma trocado com o app aberto vale nos nomes de exercícios, músculos e equipamentos |
| E23 | 2026-12-28 | `80cb33c56` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | [PR 960](https://github.com/titsch-guilherme/my-family-pal/pull/960) (`DIV-2309`: "Adicionar ao treino" só na escolha): app-android unit-jvm 1195 no 03 |
| E24 | 2026-12-28 | `ffd3225ee2` | Local (swift test, macOS e simulador) | passou | PR titsch-guilherme/my-family-pal#933, com a r41 do PR 955: Core 176, Workouts 608 e Goals 201; no simulador, 138 testes de tela do 03 e 35 do Core. Nenhuma falha. Rodada depois da mudança da tela (DIV-2117); registrada aqui no PR 960. A folha de filtros (EXERCICIO-001 C07) só tem captura no telefone; os outros tamanhos seguem na DIV-2117 |
| E25 | 2026-12-28 | `56fcabdd43` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#957; web e serviço depois da r41 (DIV-2117, DIV-2187): workouts 505, goals 176, ui-web 135; captura da folha de filtros refeita no Chromium (100%). Rodada depois da mudança da tela; registrada aqui no PR 960 |
| E26 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |
| E27 | 2026-12-31 | `97b618a2f` | Local Linux (nuvem): Vitest | passou | PR do filtro `curated` (DEC-2537), branch `claude/project-thread-cfag2e`; serviço de saúde 332 e 188, api-agente 793, web-app workouts 507, contratos 638, sem falha |
| E28 | 2026-12-31 | `9e28e20984` | Local (JVM, Gradle, nuvem) | passou | [PR 1115](https://github.com/titsch-guilherme/my-family-pal/pull/1115); app-android: treinos, objetivos e design system 1507, sem falha; capturas da rodada r42 refeitas, 95,9% ou mais do protótipo |
| E29 | 2026-12-31 | `c338705602` | Local (swift test no macOS; simuladores iPhone 18 Pro e 18 Pro Max) | passou | [PR 1124](https://github.com/titsch-guilherme/my-family-pal/pull/1124); r42 do 03 no iPhone; testes de tela no app Mock em `fa2ed524f3` |
| E30 | 2026-12-31 | `fa2ed524f3` | Dev (Maestro, simuladores de iPhone) | passou | [PR 1124](https://github.com/titsch-guilherme/my-family-pal/pull/1124); jornadas 03/02 (biblioteca), 04, 51 e 69 contra dev |
| E31 | 2027-01-02 | `470492f0f6` | Local Linux (nuvem): Vitest e Chromium | passou | [PR 1277](https://github.com/titsch-guilherme/my-family-pal/pull/1277) (`DIV-2931`); web-app: workouts 576, goals 199, ui-web 144 e teclado 70, sem falha; 21 capturas refeitas no Chromium. A aba Treino e um treino abertos também contra dev, com o site local |
| E32 | 2027-01-02 | `ae94d61dc1` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | [PR 1297](https://github.com/titsch-guilherme/my-family-pal/pull/1297) (`DIV-2933`); app-android unit-jvm do 03: 1614, sem falha; 18 capturas da biblioteca refeitas, de 97,0% a 99,5% do protótipo |
| E33 | 2027-01-02 | `5a78ea270b` | dev (Maestro, emulador Android) | passou | [PR 1297](https://github.com/titsch-guilherme/my-family-pal/pull/1297) (`DIV-2933`); jornadas 03/02, 04, 51 e 64 contra dev e suíte Mock do 03 (2 fluxos), de primeira |
| E34 | 2027-01-02 | `766a409653` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | [PR 1309](https://github.com/titsch-guilherme/my-family-pal/pull/1309) (`DIV-2913`); app-android unit-jvm do 03: 1618, sem falha; 16 capturas da biblioteca refeitas, de 97,0% a 99,5% do protótipo |
| E35 | 2027-01-02 | `6eff20458e` | dev (Maestro, emulador Android) | passou | [PR 1309](https://github.com/titsch-guilherme/my-family-pal/pull/1309) (`DIV-2913`); jornadas 03/02, 04, 51 e 64 contra dev em `c90af5931e`. Suíte Mock do 03 (2 fluxos) em `6eff20458e`, duas vezes seguidas: antes, o fluxo de segundo plano falhou duas vezes, porque o gesto do roteiro nem sempre abria a central de notificações; só o roteiro mudou |
| E36 | 2027-01-02 | `7bd5550f0b` | Local (swift test, macOS; capturas no simulador iPhone MFP 2, iOS 27.2) | passou | PR da DIV-2913 no iPhone: treinos 668, com os dois testes `DIV-2913` do título "Usados recentemente", e capturas do 03 150, sem falha |
| E37 | 2027-01-02 | `d04f82f51b` | Dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | PR da DIV-2913 no iPhone: jornadas 03/02 (biblioteca), 04, 51 e 69 contra dev, de primeira; os três fluxos Mock do 03 também passaram |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04, C05 | — | E2 |
| V2 | 2026-12-15 | Cenário `Buscar por nome` a0267280→b2a61227; Cenário `Buscar com erro de digitação` novo; RN `RN-SAU-EXERCICIO-004` af91975c→02ea0427; Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` 87ffae86→cc753e7e; Tela `saude-e-exercicios/BibliotecaExercicios` 2d2bab5f→05b121d4 | C01, C02, C03, C04, C05, C06 | — | E3 |
| V3 | 2026-12-17 | só web: Tela `saude-e-exercicios/BibliotecaExercicios` 05b121d4→e66aab34; Componente `Checkbox` novo | C01, C02, C03, C04, C05, C06 | — | E6 |
| V4 | 2026-12-17 | só web: Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Componente `ActionDock` 8b6041c4→d67f7589; Componente `Checkbox` falta em and, ios; Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03, C04, C05, C06 | — | E7 |
| V5 | 2026-12-17 | só web: Tela `saude-e-exercicios/BibliotecaExercicios` e66aab34→17035746; Componente `ActionDock` falta em and, ios; Componente `Checkbox` falta em and, ios; Componente `NavigationRail` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E8 |
| V6 | 2026-12-17 | só web: Tela `saude-e-exercicios/BibliotecaExercicios` 17035746→6186bb39; Componente `ActionDock` falta em and, ios; Componente `Checkbox` falta em and, ios; Componente `NavigationRail` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E9 |
| V7 | 2026-12-17 | só and: Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `Checkbox` falta em and, ios; Componente `NavigationRail` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E11 |
| V8 | 2026-12-18 | só and, ios, sau, web: Tela `saude-e-exercicios/BibliotecaExercicios` 6186bb39→e447aa18; Componente `ActionDock` falta em ios; Componente `Card` b0220584→45548f54; Componente `Checkbox` falta em ios; Componente `NavigationRail` falta em ios | C01, C02, C03, C04, C05, C06 | — | E13 |
| V9 | 2026-12-20 | só ios, web: RF `RF-SAU-EXERCICIO-001` e64e4755→390dccf0; Cenário `Filtros recolhidos (pedido de 2026-12-15, EXR-01)` novo; Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` cc753e7e→4edc440f; Tela `saude-e-exercicios/BibliotecaExercicios` e447aa18→ce079c51; Componente `Chip` e8dd6477→7b4bc821; Componente `Sheet` novo | C01, C02, C03, C04, C05, C06 | C07: cenário novo da r31 ainda sem código no iPhone e no web, entra com o PR da biblioteca da r31 (DEC-812) | E15 |
| V10 | 2026-12-23 | só web: RF `RF-SAU-EXERCICIO-001` falta em and, sau; Cenário `Filtros recolhidos (pedido de 2026-12-15, EXR-01)` falta em and, sau; Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` falta em and, sau; Tela `saude-e-exercicios/BibliotecaExercicios` ce079c51→4daa60d8; Componente `Chip` falta em and; Componente `Sheet` falta em and | C01, C02, C03, C04, C05, C06, C07 | — | E16 |
| V11 | 2026-12-23 | só sau: RF `RF-SAU-EXERCICIO-001` falta em and, sau; Cenário `Filtros recolhidos (pedido de 2026-12-15, EXR-01)` falta em and, sau; Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` falta em and, sau; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Componente `Chip` falta em and; Componente `Sheet` falta em and | C01, C02, C03, C04, C05, C06 | C07: só da tela, sem camada do serviço | E16 |
| V12 | 2026-12-23 | só and: RF `RF-SAU-EXERCICIO-001` falta em and; Cenário `Filtros recolhidos (pedido de 2026-12-15, EXR-01)` falta em and; Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` falta em and; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Componente `Chip` falta em and; Componente `Sheet` falta em and | — | C01: o cenário não mudou, e o código deste app também não, e a tela nova (filtros recolhidos) entra com o PR da plataforma; C02: o cenário não mudou, e o código deste app também não, e a tela nova (filtros recolhidos) entra com o PR da plataforma; C03: o cenário não mudou, e o código deste app também não, e a tela nova (filtros recolhidos) entra com o PR da plataforma; C04: o cenário não mudou, e o código deste app também não, e a tela nova (filtros recolhidos) entra com o PR da plataforma; C05: o cenário não mudou, e o código deste app também não, e a tela nova (filtros recolhidos) entra com o PR da plataforma; C06: o cenário não mudou, e o código deste app também não, e a tela nova (filtros recolhidos) entra com o PR da plataforma; C07: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma | E13 |
| V13 | 2026-12-23 | só ios: Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios | — | C01: o cenário não mudou, e o código deste app também não, e a tela nova (filtros recolhidos) entra com o PR da plataforma; C02: o cenário não mudou, e o código deste app também não, e a tela nova (filtros recolhidos) entra com o PR da plataforma; C03: o cenário não mudou, e o código deste app também não, e a tela nova (filtros recolhidos) entra com o PR da plataforma; C04: o cenário não mudou, e o código deste app também não, e a tela nova (filtros recolhidos) entra com o PR da plataforma; C05: o cenário não mudou, e o código deste app também não, e a tela nova (filtros recolhidos) entra com o PR da plataforma; C06: o cenário não mudou, e o código deste app também não, e a tela nova (filtros recolhidos) entra com o PR da plataforma; C07: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma | E15 |
| V14 | 2026-12-24 | só and: Tela `saude-e-exercicios/BibliotecaExercicios` 4daa60d8→74642d7f | C01, C02, C03, C04, C05, C06, C07 | — | E17 |
| V15 | 2026-12-24 | só web: Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios, web | — | C01: o cenário não mudou, nem o código deste componente, e a r35 só mudou o formulário de criar exercício, que este cenário não mostra; C02: o cenário não mudou, nem o código deste componente, e a r35 só mudou o formulário de criar exercício, que este cenário não mostra; C03: o cenário não mudou, nem o código deste componente, e a r35 só mudou o formulário de criar exercício, que este cenário não mostra; C04: o cenário não mudou, nem o código deste componente, e a r35 só mudou o formulário de criar exercício, que este cenário não mostra; C05: o cenário não mudou, nem o código deste componente, e a r35 só mudou o formulário de criar exercício, que este cenário não mostra; C06: o cenário não mudou, nem o código deste componente, e a r35 só mudou o formulário de criar exercício, que este cenário não mostra; C07: o cenário não mudou, nem o código deste componente, e a r35 só mudou o formulário de criar exercício, que este cenário não mostra | E16 |
| V16 | 2026-12-24 | só ios: Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios | — | C01: o cenário não mudou, nem o código deste componente, e a r35 só mudou o formulário de criar exercício, que este cenário não mostra; C02: o cenário não mudou, nem o código deste componente, e a r35 só mudou o formulário de criar exercício, que este cenário não mostra; C03: o cenário não mudou, nem o código deste componente, e a r35 só mudou o formulário de criar exercício, que este cenário não mostra; C04: o cenário não mudou, nem o código deste componente, e a r35 só mudou o formulário de criar exercício, que este cenário não mostra; C05: o cenário não mudou, nem o código deste componente, e a r35 só mudou o formulário de criar exercício, que este cenário não mostra; C06: o cenário não mudou, nem o código deste componente, e a r35 só mudou o formulário de criar exercício, que este cenário não mostra; C07: cenário da r31 ainda sem código neste app, entra com o PR dos filtros do iPhone | E15 |
| V17 | 2026-12-24 | só sau, web: Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` 4edc440f→544a27ae | C01, C02, C03, C04, C05, C06, C07 | — | E18 |
| V18 | 2026-12-24 | só and: Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` falta em and, ios | — | C01: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C02: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C03: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C04: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C05: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C06: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C07: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma | E17 |
| V19 | 2026-12-24 | só ios: Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` falta em ios | — | C01: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C02: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C03: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C04: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C05: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C06: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C07: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma | E15 |
| V20 | 2026-12-28 | só and: Tela `saude-e-exercicios/BibliotecaExercicios` 74642d7f→055145cd | C01, C02, C03, C04, C05, C06, C07 | — | E23 |
| V21 | 2026-12-28 | só ios: Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios, web | C01, C02, C03, C04, C05, C06, C07 | — | E24 |
| V22 | 2026-12-28 | só web: Tela `saude-e-exercicios/BibliotecaExercicios` falta em web | C01, C02, C04, C05, C06, C07 | C03: a tela só mudou no estado da folha de filtros (DIV-2117), que este cenário não mostra, e o código do web não mudou por isso, os testes do cenário passaram de novo na E25, só a captura não foi refeita | E25 |
| V23 | 2026-12-31 | só agente, sau: Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` 544a27ae→dc3dfa5d | C01, C02, C03, C04, C05, C06 | C07: só da tela, sem camada do serviço | E27 |
| V24 | 2026-12-31 | só and: Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` falta em and, ios, web | — | C01: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram; C02: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram; C03: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram; C04: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram; C05: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram; C06: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram; C07: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram | E27 |
| V25 | 2026-12-31 | só ios: Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` falta em ios, web | — | C01: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram; C02: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram; C03: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram; C04: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram; C05: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram; C06: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram; C07: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram | E27 |
| V26 | 2026-12-31 | só web: Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` falta em web | — | C01: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram; C02: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram; C03: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram; C04: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram; C05: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram; C06: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram; C07: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram | E27 |
| V27 | 2026-12-31 | só and: Cenário `Buscar com o celular deitado` novo; RN `RN-SAU-EXERCICIO-004` 02ea0427→b6776e95; Tela `saude-e-exercicios/BibliotecaExercicios` 055145cd→bea0fa99 | C01, C02, C03, C04, C05, C06, C07, C08 | — | E28 |
| V28 | 2026-12-31 | só ios: Cenário `Buscar com o celular deitado` falta em agente, ios, sau, web; RN `RN-SAU-EXERCICIO-004` falta em agente, ios, sau, web; Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios, web | C01, C02, C03, C04, C05, C06, C07, C08 | — | E29 |
| V29 | 2027-01-02 | só web: Cenário `Buscar com o celular deitado` falta em agente, sau, web; RN `RN-SAU-EXERCICIO-004` falta em agente, sau, web; Tela `saude-e-exercicios/BibliotecaExercicios` bea0fa99→e6ee9a3d | C01, C02, C03, C04, C05, C06, C07 | C08: só nos apps, sem camada web na tabela de casos de teste | E31 |
| V30 | 2027-01-02 | só and: Cenário `Buscar com o celular deitado` falta em agente, sau; RN `RN-SAU-EXERCICIO-004` falta em agente, sau; Tela `saude-e-exercicios/BibliotecaExercicios` e6ee9a3d→e09ac947 | C01, C02, C03, C04, C05, C06, C07, C08 | — | E32 |
| V31 | 2027-01-02 | só ios: Cenário `Buscar com o celular deitado` falta em agente, sau; RN `RN-SAU-EXERCICIO-004` falta em agente, sau; Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios, web | C01, C02, C03, C04, C05, C06, C07, C08 | — | E36 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
