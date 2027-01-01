---
id: VAL-RF-SAU-EXECUCAO-009
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-EXECUCAO-009
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-SAU-EXECUCAO-009 Retomar sessão interrompida

Requisito: [RF-SAU-EXECUCAO-009](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-009--retomar-sessão-interrompida) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-009](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-009` | `c6660d760f6fb5c2` | E2 | — |
| Cenário | `App fechado` | `fba0e7818bebb815` | E2 | — |
| Cenário | `Sem rede` | `288c3a3422316df4` | E2 | — |
| Cenário | `Sessão esquecida` | `b234b8c5984ec928` | E2 | — |
| RN | `RN-SAU-EXECUCAO-010` | `e8a78aa0d13523b6` | E2 | — |
| RN | `RN-SAU-EXECUCAO-014` | `85164c36ce624b8d` | E21 | — |
| Contrato | `codigo/contratos/health/commands/DiscardWorkoutSession.v1.json` | `89f247d70bff0eef` | E2 | — |
| Contrato | `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` | `4c074622ef306f61` | E36 | — |
| Contrato | `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` | `5b6e9f6198de7523` | E36 | — |
| Contrato | `codigo/contratos/health/queries/GetExerciseHistory.v1.json` | `e44dd000b30822d7` | E27 | — |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` | `7c1d716116f52b02` | E31 | — |
| Tela | `saude-e-exercicios/ExecucaoTreino` | `6c55526e00036aff` | E40 | and, ios |
| Tela | `saude-e-exercicios/ResumoTreino` | `6fdf2717650bce56` | E39 | and, ios |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E21 | — |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `Card` | `45548f5420e11dbb` | E21 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E21 | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E2 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 | — |
| Componente | `MuscleMap` | `e811b723aa42df93` | E2 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E21 | — |
| Componente | `RestTimer` | `06d85409af4bef0c` | E40 | and, ios |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E21 | — |
| Componente | `SetTimer` | `d827be00628b4d1f` | E22 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E21 | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | E21 | — |
| Componente | `StatGroup` | `cc5cce7564c42049` | E2 | — |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E21 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 | — |
| Fluxo | `saude-e-exercicios/02-fazer-treino-guiado` | `7c5fc2e98682dd63` | E21 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-009` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 App fechado | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E37 | passou |
| C01 App fechado | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao009Test.kt` | CI ci-app-android (JVM) | E35 | passou |
| C01 App fechado | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-009.test.tsx` | Local (Vitest) | E42 | passou |
| C02 Sem rede | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E37 | passou |
| C02 Sem rede | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao009Test.kt` | CI ci-app-android (JVM) | E35 | passou |
| C02 Sem rede | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-009.test.tsx` | Local (Vitest) | E42 | passou |
| C03 Sessão esquecida | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E37 | passou |
| C03 Sessão esquecida | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao009Test.kt` | CI ci-app-android (JVM) | E35 | passou |
| C03 Sessão esquecida | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-009.test.tsx` | Local (Vitest) | E42 | passou |
| C01 App fechado | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao009Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E36 | passou |
| C02 Sem rede | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao009Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E36 | passou |
| C03 Sessão esquecida | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao009Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E36 | passou |
| C03 Sessão esquecida | ios | mockado (modelo da tela, repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao009Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E36 | passou |
| C02 Sem rede | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-contrato.test.ts` | Local (Vitest) | E37 | passou |
| C02 Sem rede | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/HttpHealthStoreTest.kt` | CI ci-app-android (JVM) | E35 | passou |
| C02 Sem rede | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/FinishBodyContractTests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E36 | passou |
| C01 App fechado | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/http-session-gateway-sau.test.ts` | Local (Vitest) | E42 | passou |
| C02 Sem rede | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/http-session-gateway-sau.test.ts` | Local (Vitest) | E42 | passou |
| C02 Sem rede | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-009-duas-abas.test.ts` | Local (Vitest) | E42 | passou |
| C02 Sem rede | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-009-duas-abas-tela.test.ts` | Local (Vitest) | E42 | passou |
| C02 Sem rede | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-app-dados-003-treino-sem-conexao.test.tsx` | Local (Vitest) | E42 | passou |
| C01 App fechado | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-treinos-execucao.test.ts` | Local (Vitest) | E37 | passou |
| C01 App fechado | and | unitário (view model + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionWithoutNetworkTest.kt` | CI ci-app-android (JVM) | E35 | passou |
| C01 App fechado | ios | unitário (modelo + serviço em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/SessionWithoutNetworkTests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E36 | passou |
| C01 App fechado | ios | mockado (modelo da tela, repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao009Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E36 | passou |
| C02 Sem rede | ios | unitário (modelo + serviço em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/SessionWithoutNetworkTests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E36 | passou |
| C02 Sem rede | ios | mockado (modelo da tela, repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao009Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E36 | passou |
| C01 App fechado | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | CI ci-app-android (JVM) | E35 | passou |
| C01 App fechado | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E38 | passou |
| C02 Sem rede | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SummaryScreenTest.kt` | CI ci-app-android (JVM) | E35 | passou |
| C03 Sessão esquecida | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | CI ci-app-android (JVM) | E35 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-14 | `ff405aa4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | [PR 193](https://github.com/titsch-guilherme/my-family-pal/pull/193), branch `claude/project-thread-84nsux` (correções do code review cr01, grupo 1: SAU-001..017 sem o 012 e CMP-001). Suítes: serviço command-side 207 e query-side 86 (Vitest), web-app módulo workouts 143 (Vitest), Android feature:workouts, feature:family, core:storage e app (dev e mock) JVM Gradle, iOS Features/Workouts 135 e Core swift test; todas passaram. O corpo de exemplo compartilhado (`codigo/contratos/health/fixtures`) passa pelo comando real no serviço. |
| E4 | 2026-12-16 | `b334702e` | Local macOS: Vitest (web-app), Gradle JVM (Android) e swift test (iOS) | passou | branch `claude/project-thread-rpm9r1` (primeira rodada de feedbacks, etapa A do módulo 03, DEC-524); ainda sem PR. Suítes: web-app 154, Android 446 JVM, iOS 151; todas passaram |
| E5 | 2026-12-16 | `adc4e709` | Local macOS: Vitest (web-app), Gradle JVM (Android) e swift test (iOS) | passou | [PR 255](https://github.com/titsch-guilherme/my-family-pal/pull/255) (seis defeitos da sessão de treino, DEC-562). Suítes: web-app módulo workouts 156, Android JVM 452 (264 em `feature:workouts`) e iOS Features/Workouts 156; todas passaram. Sem execução em emulador, simulador ou aparelho |
| E6 | 2026-12-16 | `6cea1580` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois da aprovação da r22 e do merge da main. Suítes: serviço 207+89, web-app 150+101+61, Android 436 JVM (200 capturas Roborazzi), iOS 86+145+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E7 | 2026-12-16 | `0dc525d1` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois do merge da main com o PR 251. Suítes: serviço 207+89, web-app 159+101+61, Android 451 JVM (200 capturas Roborazzi), iOS 86+156+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E8 | 2026-12-16 | `a4df15f9` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois do merge da main com os PRs 251 e 255. Suítes: serviço 207+89, web-app 160+101+61, Android 460 JVM (200 capturas Roborazzi), iOS 86+163+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E9 | 2026-12-17 | `59386656a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E10 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E11 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E12 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E13 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E14 | 2026-12-17 | `1af13be4e` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#293 |
| E15 | 2026-12-17 | `5124bd9be` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E16 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E17 | 2026-12-18 | `cab09b068` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#296 |
| E18 | 2026-12-24 | `34cc4efac` | Local (Vitest) | passou | [PR 488](https://github.com/titsch-guilherme/my-family-pal/pull/488) (quem sai da execução logo depois de começar não é trazido de volta). Suítes: web-app módulo workouts 306, goals 116, ui-web 114; todas passaram |
| E19 | 2026-12-24 | `b43eae8a9` | Local (Vitest) | passou | [PR 488](https://github.com/titsch-guilherme/my-family-pal/pull/488). Suítes: servico-saude command-side 251 e query-side 118; todas passaram |
| E20 | 2026-12-24 | `dccfbd3a4` | Local (JVM, Gradle) | passou | [PR 561](https://github.com/titsch-guilherme/my-family-pal/pull/561), com a mesma execução de treino desta branch; unit-jvm do 03 com 798 testes |
| E21 | 2026-12-24 | `dbccb5e13` | Local (swift test, macOS) | passou | [PR 598](https://github.com/titsch-guilherme/my-family-pal/pull/598); Workouts 262; validação nativa que a DEC-1153 deixou devida |
| E22 | 2026-12-24 | `a9e18c865` | Local (Vitest) | passou | [PR 598](https://github.com/titsch-guilherme/my-family-pal/pull/598); workouts 327 |
| E23 | 2026-12-24 | `0f3b39e8f` | Local (Vitest) | passou | [PR 598](https://github.com/titsch-guilherme/my-family-pal/pull/598), na junção com a `main` feita pela revisão; workouts 340 |
| E24 | 2026-12-26 | `0996a7f8b` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 843](https://github.com/titsch-guilherme/my-family-pal/pull/843); app-ios: Core 131, Workouts 277, Goals 105, capturas do 03 93, Core no simulador 32 |
| E25 | 2026-12-26 | `0996a7f8b` | CI ci-web-app (Vitest) | passou | [run 51915899249](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51915899249), no PR 843, que não muda o web |
| E26 | 2026-12-26 | `b449c53c7` | CI ci-servicos (Vitest) | passou | [run 51914023155](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51914023155), em outra branch; inclui os dois lados do servico-saude, que o PR 843 não muda |
| E27 | 2026-12-26 | `360975661` | CI ci-app-android (JVM, na `main`) | passou | [run 51908778924](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51908778924); todos os módulos; o PR 843 não muda o Android |
| E28 | 2026-12-27 | `07aaef1a6` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | branch `claude/rodada-saude-ios`, os 13 PRs do iPhone juntos (DEC-2100); app-ios: Core 151, Workouts 406, Goals 169, capturas do 03 116, Core no simulador 32 |
| E29 | 2026-12-27 | `636925fbe` | CI ci-web-app (Vitest) | passou | [run 52034957508](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52034957508), no PR 894, com todos os módulos |
| E30 | 2026-12-27 | `636925fbe` | CI ci-servicos (Vitest) | passou | [run 52034957538](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52034957538), no PR 894; inclui os dois lados do servico-saude |
| E31 | 2026-12-27 | `636925fbe` | CI ci-app-android (JVM) | passou | [run 52034957657](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52034957657), no PR 894 |
| E32 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |
| E33 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: servico-saude: command-side 330 e query-side 185, sem falha |
| E34 | 2026-12-30 | `610699a451` | Local (Vitest e capturas no Chromium) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: web-app: workouts 506, goals 180, ui-web 138, sem falha; capturas refeitas em `2cde7b2646` e, na tela `treinos-plano-visao-geral`, em `fc0be0b754`, em 97% ou mais; o código dessas telas não mudou até `610699a451` |
| E35 | 2026-12-30 | `610699a451` | Local (JVM, Gradle e capturas Roborazzi) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-android: 1.219 testes, sem falha; capturas refeitas no PR 1008 |
| E36 | 2026-12-30 | `610699a451` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-ios: Core 197, Workouts 623, Goals 204 e capturas do 03 138 testes, sem falha; capturas refeitas neste PR |
| E37 | 2026-12-30 | `d3ecf846f2` | Local (Vitest, nuvem) | passou | [PR 1046](https://github.com/titsch-guilherme/my-family-pal/pull/1046), DIV-2349: servico-saude command-side 332 e query-side 186; web workouts 507 |
| E38 | 2026-12-30 | `d3ecf846f2` | Local (Vitest, nuvem) | passou | [PR 1046](https://github.com/titsch-guilherme/my-family-pal/pull/1046), DIV-2349: api-agente 741, com o campo opcional novo do contrato |
| E39 | 2027-01-01 | `02deacadda` | Local (Vitest e Chromium, nuvem) | passou | [PR 1200](https://github.com/titsch-guilherme/my-family-pal/pull/1200), DIV-2787: web: workouts 524, goals 190 e ui-web 144, sem falha, com o erro real do cliente do app; capturas do resumo e de retomar refeitas, 98,5% ou mais; séries e treino salvos sem conexão vistos no Chromium com o build de produção e a API simulada |
| E40 | 2027-01-01 | `74b37a4f4e` | Local (Vitest e Chromium, nuvem) | passou | [PR 1218](https://github.com/titsch-guilherme/my-family-pal/pull/1218), DIV-2788 e DIV-2789: web: workouts 553, goals 195 e ui-web 144, sem falha; duas abas no mesmo treino, com 60 ordens sorteadas; capturas do resumo e de retomar refeitas, 99,8% ou mais |
| E41 | 2027-01-01 | `01af67a34c` | Local (Vitest e Chromium, nuvem) | passou | [PR 1232](https://github.com/titsch-guilherme/my-family-pal/pull/1232), DIV-2806: web: treinos 566 e objetivos 199, sem falha; a execução e os resumos abertos sem conexão leem de novo na volta, e a série não enviada vai uma vez só; capturas de retomar e do resumo sem rede refeitas, 99,8% ou mais |
| E42 | 2027-01-01 | `9338d3d6e9` | Local (Vitest e Chromium, nuvem) | passou | [PR 1234](https://github.com/titsch-guilherme/my-family-pal/pull/1234), DIV-2807: web: treinos 568 e objetivos 199, sem falha; capturas de retomar e do resumo sem rede refeitas, 99,8% ou mais |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-14 | Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` 94003f96→969fd7a4 | C01, C02, C03 | — | E3 |
| V3 | 2026-12-16 | Tela `saude-e-exercicios/ExecucaoTreino` d6f14731→c76bdd42 | C01, C02, C03 | — | E6 |
| V4 | 2026-12-17 | só web: RN `RN-SAU-EXECUCAO-014` novo; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 55a1f095→66b64dc0; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` 969fd7a4→e189f1fb; Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` 892e6632→d3b3e902; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` 9cb2d868→fb45a089; Tela `saude-e-exercicios/ExecucaoTreino` c76bdd42→a8eae146; Tela `saude-e-exercicios/ResumoTreino` 2d363f83→2da0fd57; Componente `RestTimer` 14d6d037→863e1849; Componente `SetRow` 9b27b89f→7ca14cad; Componente `StepProgress` 84ba4408→31f51219; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` b75e6d90→7c5fc2e9 | C01, C02, C03 | — | E10 |
| V5 | 2026-12-17 | só web: RN `RN-SAU-EXECUCAO-014` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `ActionDock` 8b6041c4→d67f7589; Componente `NavigationRail` 4feab192→6018bfc4; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` d93df143→3bc0c698; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03 | — | E11 |
| V6 | 2026-12-17 | só web: RN `RN-SAU-EXECUCAO-014` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` a8eae146→312d0c84; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03 | — | E12 |
| V7 | 2026-12-17 | só and: RN `RN-SAU-EXECUCAO-014` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03 | — | E15 |
| V8 | 2026-12-24 | só web: RN `RN-SAU-EXECUCAO-014` falta em ios, sau; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em ios, sau; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` e189f1fb→6f96ab9e; Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` d3b3e902→adb9cccc; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` 312d0c84→287139c1; Tela `saude-e-exercicios/ResumoTreino` 2da0fd57→caf2074f; Componente `ActionDock` falta em ios; Componente `Card` b0220584→45548f54; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` 40edabe7→4043294f; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03 | — | E18 |
| V9 | 2026-12-24 | só sau: RN `RN-SAU-EXECUCAO-014` falta em ios, sau; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em ios, sau; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `ActionDock` falta em ios; Componente `Card` falta em and, ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em and, ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03 | — | E19 |
| V10 | 2026-12-24 | só and: RN `RN-SAU-EXECUCAO-014` falta em ios; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em ios; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and, ios; Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` falta em and, ios; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em ios; Tela `saude-e-exercicios/ExecucaoTreino` 287139c1→ab4aadcd; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `ActionDock` falta em ios; Componente `Card` falta em and, ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `SetTimer` novo; Componente `Sheet` falta em ios; Componente `Snackbar` falta em and, ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03 | — | E20 |
| V11 | 2026-12-24 | só ios: RN `RN-SAU-EXECUCAO-014` falta em ios; Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em ios; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em ios; Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` falta em ios; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios, web; Tela `saude-e-exercicios/ResumoTreino` falta em ios; Componente `ActionDock` falta em ios; Componente `Card` falta em ios; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `SetTimer` falta em ios, web; Componente `Sheet` falta em ios; Componente `Snackbar` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03 | — | E21 |
| V12 | 2026-12-24 | só web: Tela `saude-e-exercicios/ExecucaoTreino` falta em web; Componente `SetTimer` falta em web | C01, C02, C03 | — | E22 |
| V13 | 2026-12-24 | só web: Tela `saude-e-exercicios/ResumoTreino` caf2074f→17ff394d | C01, C02, C03 | — | E23 |
| V14 | 2026-12-24 | só ios: Tela `saude-e-exercicios/ResumoTreino` falta em and, ios | — | C01: a tela só ganhou os estados do treino já salvo (RF-SAU-EXECUCAO-017), e os que este cenário usa não mudaram; C02: a tela só ganhou os estados do treino já salvo (RF-SAU-EXECUCAO-017), e os que este cenário usa não mudaram; C03: a tela só ganhou os estados do treino já salvo (RF-SAU-EXECUCAO-017), e os que este cenário usa não mudaram | E21 |
| V15 | 2026-12-24 | só and: Tela `saude-e-exercicios/ResumoTreino` falta em and | — | C01: a tela só ganhou os estados do treino já salvo (RF-SAU-EXECUCAO-017), e os que este cenário usa não mudaram; C02: a tela só ganhou os estados do treino já salvo (RF-SAU-EXECUCAO-017), e os que este cenário usa não mudaram; C03: a tela só ganhou os estados do treino já salvo (RF-SAU-EXECUCAO-017), e os que este cenário usa não mudaram | E20 |
| V16 | 2026-12-24 | só web: Tela `saude-e-exercicios/ExecucaoTreino` ab4aadcd→ba7ab227; Tela `saude-e-exercicios/ResumoTreino` 17ff394d→3cdc9d50 | — | C01: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C02: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C03: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código | E23 |
| V17 | 2026-12-24 | só and: Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios | — | C01: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C02: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C03: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código | E20 |
| V18 | 2026-12-24 | só ios: Tela `saude-e-exercicios/ExecucaoTreino` falta em ios; Tela `saude-e-exercicios/ResumoTreino` falta em ios | — | C01: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C02: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C03: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código | E21 |
| V19 | 2026-12-26 | só ios: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 66b64dc0→34c7936a; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` 6f96ab9e→b83463a6; Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` adb9cccc→e44dd000; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` fb45a089→2e7190b6; Tela `saude-e-exercicios/ExecucaoTreino` ba7ab227→bf699a3a | C01, C02, C03 | — | E24 |
| V20 | 2026-12-26 | só web: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, sau, web; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and, sau, web; Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` falta em and, sau, web; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and, sau, web; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, web | C01, C02, C03 | — | E25 |
| V21 | 2026-12-26 | só sau: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, sau; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and, sau; Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` falta em and, sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and | C01, C02, C03 | — | E26 |
| V22 | 2026-12-26 | só and: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and; Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` falta em and; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and; Tela `saude-e-exercicios/ExecucaoTreino` falta em and | C01, C02, C03 | — | E27 |
| V23 | 2026-12-26 | só ios: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 34c7936a→3ad63a83; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` b83463a6→6d984d27; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` 2e7190b6→7c1d7161 | C01, C02, C03 | — | E28 |
| V24 | 2026-12-26 | só web: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, sau, web; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and, sau, web; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and, sau, web | C01, C02, C03 | — | E29 |
| V25 | 2026-12-26 | só sau: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, sau; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and, sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and, sau | C01, C02, C03 | — | E30 |
| V26 | 2026-12-26 | só and: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and | C01, C02, C03 | — | E31 |
| V27 | 2026-12-30 | só sau: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 3ad63a83→82987065; Tela `saude-e-exercicios/ExecucaoTreino` bf699a3a→25a27224 | C01, C02, C03 | — | E33 |
| V28 | 2026-12-30 | só web: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em agente, and, ios, web; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios, web | C01, C02, C03 | — | E34 |
| V29 | 2026-12-30 | só and: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em agente, and, ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios | C01, C02, C03 | — | E35 |
| V30 | 2026-12-30 | só agente: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em agente, ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios | C01 | — | E32 |
| V31 | 2026-12-30 | só ios: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios | C01, C02, C03 | — | E36 |
| V32 | 2026-12-31 | só sau, web: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` 82987065→4c074622; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` 6d984d27→5b6e9f61 | C01, C02, C03 | — | E37 |
| V33 | 2026-12-31 | só agente: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em agente, and, ios; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em agente, and, ios | C01 | — | E38 |
| V34 | 2026-12-31 | só and: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em and, ios; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and, ios | — | C01: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349), na leitura, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C02: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349), na leitura, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C03: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349), na leitura, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349) | E35 |
| V35 | 2026-12-31 | só ios: Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` falta em ios; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em ios | — | C01: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349), na leitura, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C02: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349), na leitura, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C03: o cenário não mudou, o contrato só ganhou o campo opcional workoutVersion, que o app ainda não envia, e o serviço sem ele compara as horas como antes (DIV-2349), na leitura, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349) | E36 |
| V36 | 2027-01-01 | só web: Tela `saude-e-exercicios/ExecucaoTreino` 25a27224→991501ab; Tela `saude-e-exercicios/ResumoTreino` 3cdc9d50→6fdf2717 | C01, C02, C03 | — | E39 |
| V37 | 2027-01-01 | só web: Tela `saude-e-exercicios/ExecucaoTreino` 991501ab→6c55526e; Tela `saude-e-exercicios/ResumoTreino` falta em and, ios; Componente `RestTimer` 863e1849→06d85409 | C01, C02, C03 | — | E40 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
