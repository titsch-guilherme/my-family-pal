---
id: VAL-RF-SAU-OBJETIVO-002
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-OBJETIVO-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-SAU-OBJETIVO-002 Criar objetivo

Requisito: [RF-SAU-OBJETIVO-002](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/historias-de-usuario/README.md#rf-sau-objetivo-002--criar-objetivo) · capacidade `objetivos` · matriz: [RF-SAU-OBJETIVO-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-OBJETIVO-002` | `b551821b36661582` | E38 |
| Cenário | `Objetivo de peso` | `330b1f2d18296bcc` | E2 |
| Cenário | `Medida corporal` | `8a6402417fc4f25d` | E2 |
| Cenário | `Desempenho` | `7401d16ba6c2e699` | E2 |
| Cenário | `Alvo igual ao valor atual` | `6b6d92577c38002e` | E2 |
| Cenário | `Dependente com conta vinculada` | `d8a87080b9434a0c` | E2 |
| Cenário | `Outro objetivo da mesma medida` | `9c1c0d501654bce5` | E28 |
| Cenário | `Voltar um passo` | `001b97e33700ccd8` | E38 |
| Cenário | `Trocar a medida` | `4dc00492d62c2f39` | E38 |
| RN | `RN-SAU-OBJETIVO-001` | `12fc1cb159bee827` | E2 |
| RN | `RN-SAU-OBJETIVO-002` | `aa107af6e4c94add` | E2 |
| RN | `RN-SAU-OBJETIVO-003` | `788cf2efa85fa503` | E28 |
| RN | `RN-SAU-OBJETIVO-010` | `6671f7b5c4cbfc6f` | E38 |
| Contrato | `codigo/contratos/health/commands/CreateGoal.v1.json` | `a226d4a321925ed8` | E2 |
| Contrato | `codigo/contratos/health/events/GoalCreated.v1.json` | `869ff5bc3aa39b6f` | E18 |
| Contrato | `codigo/contratos/health/events/ProgressRecorded.v1.json` | `568a86a898c9f878` | E18 |
| Tela | `saude-e-exercicios/Objetivos` | `69ae61efca748b91` | E41 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E3 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E18 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E18 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E2 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 |
| Componente | `SessionBar` | `ec1771b240ca363b` | E18 |
| Componente | `Sheet` | `3bc0c698c67722db` | E3 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E18 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-OBJETIVO-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Objetivo de peso | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E35 | passou |
| C01 Objetivo de peso | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo002Test.kt` | Local (JVM, Gradle) | E41 | passou |
| C01 Objetivo de peso | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-objetivo-002.test.tsx` | Local (Vitest) | E40 | passou |
| C02 Medida corporal | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E35 | passou |
| C02 Medida corporal | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo002Test.kt` | Local (JVM, Gradle) | E41 | passou |
| C02 Medida corporal | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-objetivo-002.test.tsx` | Local (Vitest) | E40 | passou |
| C03 Desempenho | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E35 | passou |
| C03 Desempenho | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo002Test.kt` | Local (JVM, Gradle) | E41 | passou |
| C03 Desempenho | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-objetivo-002.test.tsx` | Local (Vitest) | E40 | passou |
| C04 Alvo igual ao valor atual | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E35 | passou |
| C04 Alvo igual ao valor atual | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo002Test.kt` | Local (JVM, Gradle) | E41 | passou |
| C04 Alvo igual ao valor atual | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-objetivo-002.test.tsx` | Local (Vitest) | E40 | passou |
| C05 Dependente com conta vinculada | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E35 | passou |
| C05 Dependente com conta vinculada | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo002Test.kt` | Local (JVM, Gradle) | E41 | passou |
| C01 Objetivo de peso | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo002ScreenTest.kt` | Local (JVM, Gradle) | E41 | passou |
| C02 Medida corporal | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo002ScreenTest.kt` | Local (JVM, Gradle) | E41 | passou |
| C03 Desempenho | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo002ScreenTest.kt` | Local (JVM, Gradle) | E41 | passou |
| C04 Alvo igual ao valor atual | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo002ScreenTest.kt` | Local (JVM, Gradle) | E41 | passou |
| C05 Dependente com conta vinculada | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo002ScreenTest.kt` | Local (JVM, Gradle) | E41 | passou |
| C05 Dependente com conta vinculada | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-objetivo-002.test.tsx` | Local (Vitest) | E40 | passou |
| C01 Objetivo de peso | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo002Tests.swift` | Local (swift test, macOS) | E44 | passou |
| C01 Objetivo de peso | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo002ScreenTests.swift` | Local (swift test, macOS) | E44 | passou |
| C01 Objetivo de peso | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E32 | passou |
| C02 Medida corporal | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo002Tests.swift` | Local (swift test, macOS) | E44 | passou |
| C02 Medida corporal | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo002ScreenTests.swift` | Local (swift test, macOS) | E44 | passou |
| C03 Desempenho | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo002Tests.swift` | Local (swift test, macOS) | E44 | passou |
| C03 Desempenho | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo002ScreenTests.swift` | Local (swift test, macOS) | E44 | passou |
| C04 Alvo igual ao valor atual | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo002Tests.swift` | Local (swift test, macOS) | E44 | passou |
| C04 Alvo igual ao valor atual | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo002ScreenTests.swift` | Local (swift test, macOS) | E44 | passou |
| C05 Dependente com conta vinculada | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo002Tests.swift` | Local (swift test, macOS) | E44 | passou |
| C05 Dependente com conta vinculada | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo002ScreenTests.swift` | Local (swift test, macOS) | E44 | passou |
| C06 Outro objetivo da mesma medida | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E35 | passou |
| C06 Outro objetivo da mesma medida | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E35 | passou |
| C06 Outro objetivo da mesma medida | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-objetivo-002.test.tsx` | Local (Vitest) | E40 | passou |
| C06 Outro objetivo da mesma medida | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo002Test.kt` | Local (JVM, Gradle) | E41 | passou |
| C06 Outro objetivo da mesma medida | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo002ScreenTest.kt` | Local (JVM, Gradle) | E41 | passou |
| C06 Outro objetivo da mesma medida | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RodadaR41Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E44 | passou |
| C06 Outro objetivo da mesma medida | ios | mockado (casos de uso + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RodadaR41Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E44 | passou |
| C06 Outro objetivo da mesma medida | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/03-saude-e-exercicios/58-desempenho-e-historico-do-objetivo.yaml` | dev (simulador de iPhone) | E45 | passou |
| C06 Outro objetivo da mesma medida | and | E2E (Maestro caixa preta contra dev) | `codigo/e2e-mobile/flows/03-saude-e-exercicios/58-desempenho-e-historico-do-objetivo.yaml` | dev | E43 | passou |
| C07 Voltar um passo | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo002ScreenTest.kt` | Local (JVM, Gradle) | E41 | passou |
| C07 Voltar um passo | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo002Test.kt` | Local (JVM, Gradle) | E41 | passou |
| C07 Voltar um passo | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo002ScreenTests.swift` | Local (swift test, macOS) | E44 | passou |
| C08 Trocar a medida | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo002ScreenTest.kt` | Local (JVM, Gradle) | E41 | passou |
| C08 Trocar a medida | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo002Test.kt` | Local (JVM, Gradle) | E41 | passou |
| C08 Trocar a medida | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo002ScreenTests.swift` | Local (swift test, macOS) | E44 | passou |
| C07 Voltar um passo | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-objetivo-002.test.tsx` | Local (Vitest) | E40 | passou |
| C08 Trocar a medida | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-objetivo-002.test.tsx` | Local (Vitest) | E40 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest, swift test e JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#256; suítes inteiras de and, ios, sau, web, depois da mudança do Sheet e do ActionDock |
| E4 | 2026-12-17 | `6d8a8ccd9` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#256; web: treinos 164, metas 104 e shell 80 testes; NavigationRail da r15 |
| E5 | 2026-12-17 | `14a35097b` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E6 | 2026-12-17 | `47ebbae5e` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E7 | 2026-12-17 | `e497788ac` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E8 | 2026-12-17 | `9d19388ca` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E9 | 2026-12-17 | `950a3033b` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E10 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E11 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E12 | 2026-12-17 | `ee0a1db28` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#317 (testes de tela de Objetivos e Medidas) |
| E13 | 2026-12-18 | `d47c12ac3` | Local macOS: JVM (Gradle) e Vitest/Chromium | passou | PR titsch-guilherme/my-family-pal#317: app-android unit-jvm 743, web-app goals 104, workouts 248, ui-web 88 |
| E14 | 2026-12-18 | `7f6c61bf0` | Local macOS: JVM (Gradle) e Vitest | passou | PR titsch-guilherme/my-family-pal#317: depois da main com o Card novo; app-android unit-jvm 743, web-app goals 104, ui-web 88 |
| E15 | 2026-12-27 | `df2055b3cb` | Local Linux (nuvem): Vitest (serviço) | passou | PR titsch-guilherme/my-family-pal#906; command-side 324, query-side 183 |
| E16 | 2026-12-27 | `df2055b3cb` | Local (Vitest e captura do web, nuvem) | passou | PR titsch-guilherme/my-family-pal#906; suítes inteiras no web: workouts 485, goals 170, teclado 25; o app avisa quando o comando falha e mantém o que foi digitado (DIV-2180, DIV-2085); 31 capturas refeitas, ≥ 98,7% |
| E17 | 2026-12-27 | `18495538bf` | CI ci-app-android (JVM, na `main`) | passou | [run 52036698685](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52036698685), todos os módulos, já com o PR 894; o app Android não mudou depois |
| E18 | 2026-12-26 | `d42ec084b` | Local (swift test, macOS) | passou | [PR 794](https://github.com/titsch-guilherme/my-family-pal/pull/794): pacote Goals, 105 testes; o pacote não mudou depois; no Core mudaram sessão, navegação e componentes da alimentação, e a suíte não foi repetida |
| E19 | 2026-12-26 | `e51367787` | Local macOS: swift test e xcodebuild (simulador) | passou | PR titsch-guilherme/my-family-pal#821: app-ios goals 165, core 134, snapshots 94; 328 capturas da tela refeitas e comparadas com o protótipo |
| E20 | 2026-12-26 | `e51367787` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#821: servico-saude command-side 302 e query-side 179; o serviço não muda no PR |
| E21 | 2026-12-26 | `e51367787` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#821: web-app goals 128, ui-web 135; capturas web claras da tela refeitas e comparadas com o protótipo; o web não muda no PR |
| E22 | 2026-12-26 | `e51367787` | Local macOS: JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#821: app-android unit-jvm 825, com as capturas Roborazzi da tela; o Android não muda no PR |
| E23 | 2026-12-27 | `89c3d9073f` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#957: servico-saude command-side 328 e query-side 184, com a r41 |
| E24 | 2026-12-27 | `89c3d9073f` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#957: web goals 176; capturas de objetivos e medidas refeitas, de 99% a 100% do protótipo |
| E25 | 2026-12-27 | `a6ac1f49d0` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 955](https://github.com/titsch-guilherme/my-family-pal/pull/955), rodada r41: Core 162, Goals 201, Workouts 583, capturas do 03 137, Core no simulador 35 e 3 fluxos simulados |
| E26 | 2026-12-27 | `c1b5444251` | dev (Maestro, simulador de iPhone) | passou | [PR 955](https://github.com/titsch-guilherme/my-family-pal/pull/955): jornadas 02, 03, 05, 58 e 60 do módulo 03; neste SHA rodou só a 60, e o resto em `e28cdb0f2d`, com o mesmo código do app |
| E27 | 2026-12-27 | `0dd9ad649e` | dev (Maestro, simulador de iPhone) | passou | [PR 955](https://github.com/titsch-guilherme/my-family-pal/pull/955), na árvore do lote com o PR 933 (DEC-2382): jornada 03/60 |
| E28 | 2026-12-28 | `48cdbd4dc4` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#960: app-android unit-jvm 1192 |
| E29 | 2026-12-28 | `51aa3d9a29` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#988: app-android unit-jvm 1206; capturas de objetivos e medidas refeitas, a partir de 95,6% do protótipo |
| E30 | 2026-12-28 | `bfd18e1b2f` | dev (Maestro, emulador Android; app `dev` desse commit) | passou | PR titsch-guilherme/my-family-pal#988: jornadas 02, 05 e 58 do módulo 03; o app não muda depois desse commit |
| E31 | 2026-12-27 | `d3c131ad28` | dev (Maestro, simulador de iPhone) | passou | [PR 987](https://github.com/titsch-guilherme/my-family-pal/pull/987): jornada 03/58; app Dev do lote `83621a4a` (DEC-2435), com o código de Saúde da `main` mais a ligação com o Início |
| E32 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |
| E33 | 2026-12-31 | `a55c371c92` | Local (swift test, macOS e Xcode, simulador de iPhone 18 Pro) | passou | [PR 1081](https://github.com/titsch-guilherme/my-family-pal/pull/1081); Goals 208 e capturas do 03 138, sem falha; jornadas 03/03, 05 e 58 contra dev em `fadafb0699`, mesmo código do app (DIV-2415, DIV-2447) |
| E34 | 2026-12-31 | `8d71f5478f` | Local (Vitest e Chromium, nuvem) | passou | [PR 1096](https://github.com/titsch-guilherme/my-family-pal/pull/1096); web-app: workouts 516, goals 189, ui-web 139; sem falha; "Voltar" recua um passo e a medida trocada apaga o alvo (r42) |
| E35 | 2026-12-31 | `93373951d0` | Local (Vitest, nuvem) | passou | [PR 1096](https://github.com/titsch-guilherme/my-family-pal/pull/1096); servico-saude: command-side 332 e query-side 193, sem falha |
| E36 | 2026-12-31 | `9e28e20984` | Local (JVM, Gradle, nuvem) | passou | [PR 1115](https://github.com/titsch-guilherme/my-family-pal/pull/1115); app-android: treinos, objetivos e design system 1507, sem falha; capturas da rodada r42 refeitas, 95,9% ou mais do protótipo |
| E37 | 2026-12-31 | `96321fb3d0` | Local (JVM, Gradle, nuvem) | passou | [PR 1115](https://github.com/titsch-guilherme/my-family-pal/pull/1115); app-android: treinos, objetivos e design system 1508, sem falha; o voltar do sistema também recua um passo (DIV-2656), visto também no app simulado, no emulador da MMB |
| E38 | 2026-12-31 | `b989212c0c` | Local (swift test no macOS; simuladores iPhone 18 Pro e 18 Pro Max) | passou | [PR 1124](https://github.com/titsch-guilherme/my-family-pal/pull/1124); r42 do 03 no iPhone |
| E39 | 2026-12-31 | `a74b959c1a` | Dev (Maestro, simuladores de iPhone) | passou | [PR 1124](https://github.com/titsch-guilherme/my-family-pal/pull/1124); jornadas 03/02 (objetivos), 03, 05, 58 e 60 contra dev |
| E40 | 2027-01-01 | `a2bbc8a33a` | Local (Vitest e Chromium, nuvem) | passou | [PR 1153](https://github.com/titsch-guilherme/my-family-pal/pull/1153); web: treinos 516, objetivos 189, ui-web 144 e teclado 70, sem falha; o aviso fica acima do botão fixo (r43, DIV-2736); capturas refeitas e comparadas com o protótipo |
| E41 | 2027-01-01 | `6a5f16ec69` | Local (JVM, Gradle, nuvem) | passou | [PR 1151](https://github.com/titsch-guilherme/my-family-pal/pull/1151); app-android: treinos, objetivos e design system 1532, sem falha; o aviso fica acima do botão fixo (r43, DIV-2736); capturas da tela refeitas e comparadas com o protótipo |
| E42 | 2027-01-01 | `04f66e448a` | Dev (Maestro, emulador Android da MMB) | falhou | [PR 1151](https://github.com/titsch-guilherme/my-family-pal/pull/1151); jornada 03/60, duas quedas: na primeira o emulador ficou sem rede na abertura; na segunda a Saúde ainda não sabia que a pessoa tinha entrado na família, respondeu 403 `not-a-family-member` e a tela ficou em "Não foi possível carregar" (DIV-2761, fora deste PR) |
| E43 | 2027-01-01 | `5a54ea1a6d` | Dev (Maestro, emuladores Android do Air e da MMB) | passou | [PR 1151](https://github.com/titsch-guilherme/my-family-pal/pull/1151); jornadas contra dev com o mesmo código de Objetivos: 03/02 em `1c7e1c9c3e` e 03/60 em `5a54ea1a6d` no Air, 03/58 em `04f66e448a` na MMB |
| E44 | 2027-01-01 | `9e46a2c129` | Local (swift test no macOS; simuladores iPhone 18 Pro e 18 Pro Max) | passou | [PR 1157](https://github.com/titsch-guilherme/my-family-pal/pull/1157); app-ios: objetivos 212, sem falha; o aviso fica acima do botão fixo (r43, DIV-2736); capturas da tela comparadas com o protótipo |
| E45 | 2027-01-01 | `1c7e1c9c3e` | dev (simulador iPhone 18 Pro) | passou | [PR 1157](https://github.com/titsch-guilherme/my-family-pal/pull/1157); jornada 03/58 do iPhone num lote de jornadas com o PR 1157 |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04, C05 | — | E2 |
| V2 | 2026-12-16 | Componente `ActionDock` 8b6041c4→d67f7589; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03, C04, C05 | — | E3 |
| V3 | 2026-12-17 | só web: Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03, C04, C05 | — | E4 |
| V4 | 2026-12-17 | só and: Componente `NavigationRail` falta em and, ios | C01, C02, C03, C04, C05 | — | E5 |
| V5 | 2026-12-18 | só and, web: Tela `saude-e-exercicios/Objetivos` 2e5e69d4→3f3266cf; Componente `NavigationRail` falta em ios | C01, C02, C03, C04, C05 | — | E13 |
| V6 | 2026-12-27 | só sau: Contrato `codigo/contratos/health/events/GoalCreated.v1.json` e2a727f0→869ff5bc; Contrato `codigo/contratos/health/events/ProgressRecorded.v1.json` 3d9d807a→568a86a8; Tela `saude-e-exercicios/Objetivos` 3f3266cf→d41b5bf0; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `SessionBar` novo; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03, C04, C05 | — | E15 |
| V7 | 2026-12-27 | só web: Contrato `codigo/contratos/health/events/GoalCreated.v1.json` falta em and, ios, web; Contrato `codigo/contratos/health/events/ProgressRecorded.v1.json` falta em and, ios, web; Tela `saude-e-exercicios/Objetivos` falta em and, ios, web; Componente `Chip` falta em and, ios, web; Componente `NavigationRail` falta em ios; Componente `SessionBar` falta em and, ios, web; Componente `Snackbar` falta em and, ios, web | C01, C02, C03, C04, C05 | — | E16 |
| V8 | 2026-12-27 | só and: Contrato `codigo/contratos/health/events/GoalCreated.v1.json` falta em and, ios; Contrato `codigo/contratos/health/events/ProgressRecorded.v1.json` falta em and, ios; Tela `saude-e-exercicios/Objetivos` falta em and, ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `SessionBar` falta em and, ios; Componente `Snackbar` falta em and, ios | C01, C02, C03, C04, C05 | — | E17 |
| V9 | 2026-12-27 | só ios: Contrato `codigo/contratos/health/events/GoalCreated.v1.json` falta em ios; Contrato `codigo/contratos/health/events/ProgressRecorded.v1.json` falta em ios; Tela `saude-e-exercicios/Objetivos` falta em ios; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `SessionBar` falta em ios; Componente `Snackbar` falta em ios | C01, C02, C03, C04, C05 | — | E18 |
| V10 | 2026-12-27 | só sau: RF `RF-SAU-OBJETIVO-002` f0d541b5→b0781063; Cenário `Outro objetivo da mesma medida` novo; RN `RN-SAU-OBJETIVO-003` 554f7e1a→788cf2ef; Tela `saude-e-exercicios/Objetivos` d41b5bf0→20b03e47 | C01, C02, C03, C04, C05, C06 | — | E23 |
| V11 | 2026-12-27 | só web: RF `RF-SAU-OBJETIVO-002` falta em and, ios, web; Cenário `Outro objetivo da mesma medida` falta em and, ios, web; RN `RN-SAU-OBJETIVO-003` falta em and, ios, web; Tela `saude-e-exercicios/Objetivos` falta em and, ios, web | C01, C02, C03, C04, C05, C06 | — | E24 |
| V12 | 2026-12-27 | só ios: RF `RF-SAU-OBJETIVO-002` falta em and, ios; Cenário `Outro objetivo da mesma medida` falta em and, ios; RN `RN-SAU-OBJETIVO-003` falta em and, ios; Tela `saude-e-exercicios/Objetivos` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E25 |
| V13 | 2026-12-28 | só and: RF `RF-SAU-OBJETIVO-002` falta em and; Cenário `Outro objetivo da mesma medida` falta em and; RN `RN-SAU-OBJETIVO-003` falta em and; Tela `saude-e-exercicios/Objetivos` falta em and | C01, C02, C03, C04, C05, C06 | — | E28 |
| V14 | 2026-12-31 | só web: RF `RF-SAU-OBJETIVO-002` b0781063→b551821b; Cenário `Voltar um passo` novo; Cenário `Trocar a medida` novo; RN `RN-SAU-OBJETIVO-010` novo; Tela `saude-e-exercicios/Objetivos` 20b03e47→f4f3b1cc | C01, C02, C03, C04, C05, C06, C07, C08 | — | E34 |
| V15 | 2026-12-31 | só sau: RF `RF-SAU-OBJETIVO-002` falta em agente, and, ios, sau; Cenário `Voltar um passo` falta em agente, and, ios, sau; Cenário `Trocar a medida` falta em agente, and, ios, sau; RN `RN-SAU-OBJETIVO-010` falta em agente, and, ios, sau; Tela `saude-e-exercicios/Objetivos` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E35 |
| V16 | 2026-12-31 | só agente: RF `RF-SAU-OBJETIVO-002` falta em agente, and, ios; Cenário `Voltar um passo` falta em agente, and, ios; Cenário `Trocar a medida` falta em agente, and, ios; RN `RN-SAU-OBJETIVO-010` falta em agente, and, ios; Tela `saude-e-exercicios/Objetivos` falta em and, ios | — | C01: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C02: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C03: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C04: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C05: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C06: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C07: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C08: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C09: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C10: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C11: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps; C12: a ferramenta do assistente não mudou: a rodada muda só o formulário e os avisos rápidos dos apps | E35 |
| V17 | 2026-12-31 | só and: RF `RF-SAU-OBJETIVO-002` falta em and, ios; Cenário `Voltar um passo` falta em and, ios; Cenário `Trocar a medida` falta em and, ios; RN `RN-SAU-OBJETIVO-010` falta em and, ios; Tela `saude-e-exercicios/Objetivos` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08 | — | E36 |
| V18 | 2026-12-31 | só ios: RF `RF-SAU-OBJETIVO-002` falta em ios; Cenário `Voltar um passo` falta em ios; Cenário `Trocar a medida` falta em ios; RN `RN-SAU-OBJETIVO-010` falta em ios; Tela `saude-e-exercicios/Objetivos` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08 | — | E38 |
| V19 | 2027-01-01 | só web: Tela `saude-e-exercicios/Objetivos` f4f3b1cc→6e857dfc | C01, C02, C03, C04, C05, C06, C07, C08 | — | E40 |
| V20 | 2027-01-01 | só and: Tela `saude-e-exercicios/Objetivos` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08 | — | E41 |
| V21 | 2027-01-01 | só ios: Tela `saude-e-exercicios/Objetivos` 6e857dfc→69ae61ef | C01, C02, C03, C04, C05, C06, C07, C08 | — | E44 |
| V22 | 2027-01-01 | só and, web: Tela `saude-e-exercicios/Objetivos` falta em and, web | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C04: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C05: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C06: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C07: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C08: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E41 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
