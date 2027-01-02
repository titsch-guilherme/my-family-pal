---
id: VAL-RF-SAU-EXECUCAO-001
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-EXECUCAO-001
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-SAU-EXECUCAO-001 Iniciar sessão guiada

Requisito: [RF-SAU-EXECUCAO-001](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-001--iniciar-sessão-guiada) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-001` | `77e6a6468d52e6e7` | E2 | — |
| Cenário | `Iniciar o próximo dia do plano` | `fe356836f3a6def7` | E2 | — |
| Cenário | `Iniciar outro treino` | `5262cf2b15071a1c` | E2 | — |
| Cenário | `Treino livre` | `49d4a0f89f8472b0` | E2 | — |
| Cenário | `Já há uma sessão em andamento` | `f0d730ba9a42f488` | E2 | — |
| Cenário | `Abrir o treino sem iniciar` | `0dd009e9a98ad5f2` | E19 | — |
| Cenário | `Tocar num exercício com o treino em andamento` | `462ff619f7545542` | E19 | — |
| RN | `RN-SAU-EXECUCAO-001` | `b06842825779a6a3` | E19 | — |
| RN | `RN-SAU-EXECUCAO-002` | `39d44eee8738dfa9` | E19 | — |
| Contrato | `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` | `5b6e9f6198de7523` | E32 | — |
| Contrato | `codigo/contratos/health/commands/StartWorkoutSession.v1.json` | `ce795f28c836ae18` | E25 | — |
| Contrato | `codigo/contratos/health/events/WorkoutSessionStarted.v1.json` | `949aae72263508ea` | E2 | — |
| Tela | `saude-e-exercicios/ExecucaoTreino` | `78e98b9e2a9e9fad` | E38 | and, ios |
| Tela | `saude-e-exercicios/TreinosPlano` | `dc8a5ff9b3757f6d` | E38 | and, ios |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E17 | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 | — |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E20 | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E2 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E17 | — |
| Componente | `RestTimer` | `06d85409af4bef0c` | E38 | and, ios |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 | — |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E17 | — |
| Componente | `SetTimer` | `d827be00628b4d1f` | E20 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E17 | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | E20 | — |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E17 | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 | — |
| Fluxo | `saude-e-exercicios/02-fazer-treino-guiado` | `7c5fc2e98682dd63` | E17 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Iniciar o próximo dia do plano | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E34 | passou |
| C01 Iniciar o próximo dia do plano | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao001Test.kt` | Local (JVM, Gradle, nuvem) | E36 | passou |
| C01 Iniciar o próximo dia do plano | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-001.test.tsx` | Local (Vitest) | E38 | passou |
| C02 Iniciar outro treino | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E34 | passou |
| C02 Iniciar outro treino | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao001Test.kt` | Local (JVM, Gradle, nuvem) | E36 | passou |
| C02 Iniciar outro treino | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-001.test.tsx` | Local (Vitest) | E38 | passou |
| C03 Treino livre | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E34 | passou |
| C03 Treino livre | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao001Test.kt` | Local (JVM, Gradle, nuvem) | E36 | passou |
| C03 Treino livre | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-001.test.tsx` | Local (Vitest) | E38 | passou |
| C04 Já há uma sessão em andamento | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E34 | passou |
| C04 Já há uma sessão em andamento | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao001Test.kt` | Local (JVM, Gradle, nuvem) | E36 | passou |
| C04 Já há uma sessão em andamento | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-001.test.tsx` | Local (Vitest) | E38 | passou |
| C01 Iniciar o próximo dia do plano | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao001Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E32 | passou |
| C02 Iniciar outro treino | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao001Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E32 | passou |
| C02 Iniciar outro treino | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao001Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E32 | passou |
| C03 Treino livre | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao001Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E32 | passou |
| C03 Treino livre | ios | mockado (modelo da tela, repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao001Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E32 | passou |
| C04 Já há uma sessão em andamento | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao001Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E32 | passou |
| C04 Já há uma sessão em andamento | ios | mockado (SwiftUI, modelo da tela + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao001Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E32 | passou |
| C04 Já há uma sessão em andamento | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-contrato.test.ts` | Local (Vitest) | E34 | passou |
| C01 Iniciar o próximo dia do plano | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionWithoutNetworkTest.kt` | Local (JVM, Gradle, nuvem) | E36 | passou |
| C01 Iniciar o próximo dia do plano | ios | unitário (modelo + serviço em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/SessionWithoutNetworkTests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E32 | passou |
| C01 Iniciar o próximo dia do plano | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao001Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E32 | passou |
| C05 Abrir o treino sem iniciar | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C05 Abrir o treino sem iniciar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-001.test.tsx` | Local (Vitest) | E38 | passou |
| C05 Abrir o treino sem iniciar | ios | mockado (SwiftUI, modelo da tela + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao001Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E32 | passou |
| C05 Abrir o treino sem iniciar | ios | screenshot (comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E32 | passou |
| C06 Tocar num exercício com o treino em andamento | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C06 Tocar num exercício com o treino em andamento | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-001.test.tsx` | Local (Vitest) | E38 | passou |
| C06 Tocar num exercício com o treino em andamento | ios | mockado (SwiftUI, modelo da tela + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao001Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E32 | passou |
| C01 Iniciar o próximo dia do plano | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle, nuvem) | E36 | passou |
| C01 Iniciar o próximo dia do plano | and | E2E (Maestro caixa preta contra dev) | `codigo/e2e-mobile/flows/03-saude-e-exercicios/57-nota-descanso-e-correcao-na-sessao.yaml` | dev | E37 | passou |
| C02 Iniciar outro treino | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle, nuvem) | E36 | passou |
| C02 Iniciar outro treino | and | E2E (Maestro caixa preta contra dev) | `codigo/e2e-mobile/flows/03-saude-e-exercicios/57-nota-descanso-e-correcao-na-sessao.yaml` | dev | E37 | passou |
| C03 Treino livre | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle, nuvem) | E36 | passou |
| C03 Treino livre | and | E2E (Maestro caixa preta contra dev) | `codigo/e2e-mobile/flows/03-saude-e-exercicios/50-treino-livre-pausa-e-app-fechado.yaml` | dev | E37 | passou |
| C04 Já há uma sessão em andamento | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle, nuvem) | E36 | passou |
| C04 Já há uma sessão em andamento | and | E2E (Maestro caixa preta contra dev) | `codigo/e2e-mobile/flows/03-saude-e-exercicios/54-corrigir-anotar-e-sessao-aberta.yaml` | dev | E37 | passou |
| C04 Já há uma sessão em andamento | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E35 | passou |
| C05 Abrir o treino sem iniciar | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle, nuvem) | E36 | passou |
| C05 Abrir o treino sem iniciar | and | E2E (Maestro caixa preta contra dev) | `codigo/e2e-mobile/flows/03-saude-e-exercicios/54-corrigir-anotar-e-sessao-aberta.yaml` | dev | E37 | passou |
| C06 Tocar num exercício com o treino em andamento | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle, nuvem) | E36 | passou |
| C06 Tocar num exercício com o treino em andamento | and | unitário (JVM, modelo da tela + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExecucao001ReopenTest.kt` | Local (JVM, Gradle) | E36 | passou |
| C06 Tocar num exercício com o treino em andamento | and | E2E (Maestro caixa preta contra dev) | `codigo/e2e-mobile/flows/03-saude-e-exercicios/54-corrigir-anotar-e-sessao-aberta.yaml` | dev | E37 | passou |
| C01 Iniciar o próximo dia do plano | web | mockado (adaptador HTTP com respostas gravadas) | `codigo/apps/web-app/modules/workouts/tests/http-session-gateway.test.ts` | Local (Vitest) | E38 | passou |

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
| E10 | 2026-12-17 | `3228952b4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E11 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E12 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E13 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E14 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E15 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E16 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E17 | 2026-12-26 | `0996a7f8b` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 843](https://github.com/titsch-guilherme/my-family-pal/pull/843); app-ios: Core 131, Workouts 277, Goals 105, capturas do 03 93, Core no simulador 32 |
| E18 | 2026-12-26 | `0996a7f8b` | CI ci-web-app (Vitest) | passou | [run 51915899249](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51915899249), no PR 843, que não muda o web |
| E19 | 2026-12-26 | `b449c53c7` | CI ci-servicos (Vitest) | passou | [run 51914023155](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51914023155), em outra branch; inclui os dois lados do servico-saude, que o PR 843 não muda |
| E20 | 2026-12-26 | `360975661` | CI ci-app-android (JVM, na `main`) | passou | [run 51908778924](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51908778924); todos os módulos; o PR 843 não muda o Android |
| E21 | 2026-12-26 | `7c45e1db6` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 843](https://github.com/titsch-guilherme/my-family-pal/pull/843), com as correções da revisão; app-ios: Core 131, Workouts 280, Goals 105, capturas do 03 93, Core no simulador 32 |
| E22 | 2026-12-27 | `07aaef1a6` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | branch `claude/rodada-saude-ios`, os 13 PRs do iPhone juntos (DEC-2100); app-ios: Core 151, Workouts 406, Goals 169, capturas do 03 116, Core no simulador 32 |
| E23 | 2026-12-27 | `636925fbe` | CI ci-web-app (Vitest) | passou | [run 52034957508](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52034957508), no PR 894, com todos os módulos |
| E24 | 2026-12-27 | `636925fbe` | CI ci-servicos (Vitest) | passou | [run 52034957538](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52034957538), no PR 894; inclui os dois lados do servico-saude |
| E25 | 2026-12-27 | `636925fbe` | CI ci-app-android (JVM) | passou | [run 52034957657](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52034957657), no PR 894 |
| E26 | 2026-12-27 | `d2f1852924` | Local Linux (nuvem): Gradle JVM e Roborazzi (Android) | passou | PR titsch-guilherme/my-family-pal#873, DIV-1615; `:feature:workouts`, `:feature:goals` e `:core:designsystem`, 1.171 testes, nenhum falhou; capturas das telas tocadas refeitas |
| E27 | 2026-12-27 | `c3d8772ca3` | dev (Maestro, emulador Android; app `dev` desse commit) | passou | PR titsch-guilherme/my-family-pal#873; jornadas `03/50`, `03/54` (sem o contorno da DIV-1615) e `03/57`, 3 de 3; na variante mock, os 2 roteiros de `flows/saude-e-exercicios`, repetidos com os roteiros de `b9420d5d7b`, 2 de 2 |
| E28 | 2026-12-27 | `479bcecff5` | Local Linux (nuvem): Gradle JVM e Roborazzi (Android) | passou | PR titsch-guilherme/my-family-pal#873, com a correção da revisão (o dia aberto fecha quando o plano é arquivado ou trocado); `:feature:workouts`, `:feature:goals` e `:core:designsystem`, 1.173 testes, nenhum falhou; capturas das telas tocadas refeitas |
| E29 | 2026-12-27 | `407dbf7a32` | dev (Maestro, emulador Android; app `dev` desse commit) | passou | PR titsch-guilherme/my-family-pal#873, com a correção da revisão; jornadas `03/50`, `03/54` e `03/57`, 3 de 3; na variante mock, os 2 roteiros de `flows/saude-e-exercicios`, 2 de 2 |
| E30 | 2026-12-28 | `9bd1bbddad` | CI ci-app-android (JVM, na `main`) | passou | [run 52226541154](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52226541154); o PR 979 não muda o Android |
| E31 | 2026-12-28 | `7699d9406` | Local Linux (nuvem): Vitest (web-app e servico-saude) | passou | revisão do PR titsch-guilherme/my-family-pal#979, que não muda o web nem o serviço: workouts 505, command-side 330, query-side 185 |
| E32 | 2026-12-28 | `fdeefaf190` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | PR titsch-guilherme/my-family-pal#979, no lote com os PRs 916, 977 e 987 (DEC-2382): Core 178, Workouts 618 e Goals 203; no simulador, 138 testes de tela e os 3 fluxos simulados. Nenhuma falha |
| E33 | 2026-12-30 | `9242a4904c` | Local (Vitest) | passou | [PR 1037](https://github.com/titsch-guilherme/my-family-pal/pull/1037); api-agente: 741 testes, sem falha |
| E34 | 2026-12-30 | `d3ecf846f2` | Local (Vitest, nuvem) | passou | [PR 1046](https://github.com/titsch-guilherme/my-family-pal/pull/1046), DIV-2349: servico-saude command-side 332 e query-side 186; web workouts 507 |
| E35 | 2026-12-30 | `d3ecf846f2` | Local (Vitest, nuvem) | passou | [PR 1046](https://github.com/titsch-guilherme/my-family-pal/pull/1046), DIV-2349: api-agente 741, com o campo opcional novo do contrato |
| E36 | 2026-12-31 | `1e01a87d4d` | Local (JVM, Gradle, nuvem) | passou | [PR 1128](https://github.com/titsch-guilherme/my-family-pal/pull/1128); app-android: treinos, objetivos e design system 1513, sem falha; os atalhos do exercício são falados como botão (DIV-2658), conferido com o TalkBack no emulador do Air |
| E37 | 2026-12-31 | `4b91879721` | dev, emulador Android do Air (Maestro) | passou | [PR 1128](https://github.com/titsch-guilherme/my-family-pal/pull/1128); jornadas 03/50, 54 e 57 no lote dos PRs 1127, 1128 e 1129 (`lote/android-2026-12-31`), as três na primeira vez |
| E38 | 2027-01-02 | `470492f0f6` | Local Linux (nuvem): Vitest e Chromium | passou | [PR 1277](https://github.com/titsch-guilherme/my-family-pal/pull/1277) (`DIV-2931`); web-app: workouts 576, goals 199, ui-web 144 e teclado 70, sem falha; 21 capturas refeitas no Chromium. A aba Treino e um treino abertos também contra dev, com o site local |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04 | — | E2 |
| V2 | 2026-12-14 | Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` 94003f96→969fd7a4 | C01, C02, C03, C04 | — | E3 |
| V3 | 2026-12-16 | Tela `saude-e-exercicios/ExecucaoTreino` d6f14731→c76bdd42; Tela `saude-e-exercicios/TreinosPlano` 82701b1a→08eaf45a | C01, C02, C03, C04 | — | E6 |
| V4 | 2026-12-17 | só web: Cenário `Abrir o treino sem iniciar` novo; Cenário `Tocar num exercício com o treino em andamento` novo; RN `RN-SAU-EXECUCAO-001` 91910af9→b0684282; RN `RN-SAU-EXECUCAO-002` 722e5adc→39d44eee; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` 969fd7a4→e189f1fb; Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` eaa0a11b→509a342b; Tela `saude-e-exercicios/ExecucaoTreino` c76bdd42→a8eae146; Componente `RestTimer` 14d6d037→863e1849; Componente `SetRow` 9b27b89f→7ca14cad; Componente `StepProgress` 84ba4408→31f51219; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` b75e6d90→7c5fc2e9 | C01, C02, C03, C04, C05, C06 | — | E11 |
| V5 | 2026-12-17 | só web: Cenário `Abrir o treino sem iniciar` falta em and, ios, sau; Cenário `Tocar num exercício com o treino em andamento` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-001` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-002` falta em and, ios, sau; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `ActionDock` 8b6041c4→d67f7589; Componente `NavigationRail` 4feab192→6018bfc4; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` d93df143→3bc0c698; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E12 |
| V6 | 2026-12-17 | só web: Cenário `Abrir o treino sem iniciar` falta em and, ios, sau; Cenário `Tocar num exercício com o treino em andamento` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-001` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-002` falta em and, ios, sau; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` a8eae146→312d0c84; Tela `saude-e-exercicios/TreinosPlano` 08eaf45a→b6970de6; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E13 |
| V7 | 2026-12-17 | só and: Cenário `Abrir o treino sem iniciar` falta em and, ios, sau; Cenário `Tocar num exercício com o treino em andamento` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-001` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-002` falta em and, ios, sau; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E15 |
| V8 | 2026-12-26 | só ios: Cenário `Abrir o treino sem iniciar` falta em ios, sau; Cenário `Tocar num exercício com o treino em andamento` falta em ios, sau; RN `RN-SAU-EXECUCAO-001` falta em ios, sau; RN `RN-SAU-EXECUCAO-002` falta em ios, sau; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` e189f1fb→b83463a6; Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` 509a342b→e6dc7951; Tela `saude-e-exercicios/ExecucaoTreino` 312d0c84→bf699a3a; Tela `saude-e-exercicios/TreinosPlano` b6970de6→ae9fbef8; Componente `ActionDock` falta em ios; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `SetTimer` novo; Componente `Sheet` falta em ios; Componente `Snackbar` 40edabe7→4043294f; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03, C04, C05, C06 | — | E17 |
| V9 | 2026-12-26 | só web: Cenário `Abrir o treino sem iniciar` falta em sau; Cenário `Tocar num exercício com o treino em andamento` falta em sau; RN `RN-SAU-EXECUCAO-001` falta em sau; RN `RN-SAU-EXECUCAO-002` falta em sau; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and, sau, web; Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` falta em and, sau, web; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, web; Tela `saude-e-exercicios/TreinosPlano` falta em and, web; Componente `Chip` falta em and, web; Componente `SetTimer` falta em and, web; Componente `Snackbar` falta em and, web | C01, C02, C03, C04, C05, C06 | — | E18 |
| V10 | 2026-12-26 | só sau: Cenário `Abrir o treino sem iniciar` falta em sau; Cenário `Tocar num exercício com o treino em andamento` falta em sau; RN `RN-SAU-EXECUCAO-001` falta em sau; RN `RN-SAU-EXECUCAO-002` falta em sau; Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and, sau; Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` falta em and, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and; Tela `saude-e-exercicios/TreinosPlano` falta em and; Componente `Chip` falta em and; Componente `SetTimer` falta em and; Componente `Snackbar` falta em and | C01, C02, C03, C04, C05, C06 | — | E19 |
| V11 | 2026-12-26 | só and: Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and; Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` falta em and; Tela `saude-e-exercicios/ExecucaoTreino` falta em and; Tela `saude-e-exercicios/TreinosPlano` falta em and; Componente `Chip` falta em and; Componente `SetTimer` falta em and; Componente `Snackbar` falta em and | C01, C02, C03, C04, C05, C06 | — | E20 |
| V12 | 2026-12-26 | só ios: Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` b83463a6→6d984d27; Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` e6dc7951→ce795f28 | C01, C02, C03, C04, C05, C06 | — | E22 |
| V13 | 2026-12-26 | só web: Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and, sau, web; Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` falta em and, sau, web | C01, C02, C03, C04, C05, C06 | — | E23 |
| V14 | 2026-12-26 | só sau: Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and, sau; Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` falta em and, sau | C01, C02, C03, C04, C05, C06 | — | E24 |
| V15 | 2026-12-26 | só and: Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and; Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` falta em and | C01, C02, C03, C04, C05, C06 | — | E25 |
| V16 | 2026-12-28 | só sau, web: Tela `saude-e-exercicios/ExecucaoTreino` bf699a3a→25a27224; Tela `saude-e-exercicios/TreinosPlano` ae9fbef8→7ef133d3 | C01, C02, C03, C04, C05, C06 | — | E31 |
| V17 | 2026-12-28 | só and: Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios | — | C01: o protótipo só muda o próximo dia no estado registrado (DIV-2150) e esconde Remover série com uma série só, o cenário não passa por esses estados, o Android não mudou, e os testes JVM passaram de novo na E30; C02: o protótipo só muda o próximo dia no estado registrado (DIV-2150) e esconde Remover série com uma série só, o cenário não passa por esses estados, o Android não mudou, e os testes JVM passaram de novo na E30; C03: o protótipo só muda o próximo dia no estado registrado (DIV-2150) e esconde Remover série com uma série só, o cenário não passa por esses estados, o Android não mudou, e os testes JVM passaram de novo na E30; C04: o protótipo só muda o próximo dia no estado registrado (DIV-2150) e esconde Remover série com uma série só, o cenário não passa por esses estados, o Android não mudou, e os testes JVM passaram de novo na E30; C05: o protótipo só muda o próximo dia no estado registrado (DIV-2150) e esconde Remover série com uma série só, o cenário não passa por esses estados, o Android não mudou, e os testes JVM passaram de novo na E30; C06: o protótipo só muda o próximo dia no estado registrado (DIV-2150) e esconde Remover série com uma série só, o cenário não passa por esses estados, o Android não mudou, e os testes JVM passaram de novo na E30 | E30 |
| V18 | 2026-12-28 | só ios: Tela `saude-e-exercicios/ExecucaoTreino` falta em ios; Tela `saude-e-exercicios/TreinosPlano` falta em ios | C01, C02, C03, C04, C05, C06 | — | E32 |
| V19 | 2026-12-31 | só sau, web: Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` 6d984d27→5b6e9f61 | C01, C02, C03, C04, C05, C06 | — | E34 |
| V20 | 2026-12-31 | só agente: Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em agente, and, ios | C04 | — | E35 |
| V21 | 2026-12-31 | só and: Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and, ios | — | C01: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C02: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C03: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C04: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C05: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C06: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349) | E30 |
| V22 | 2026-12-31 | só ios: Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em ios | — | C01: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C02: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C03: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C04: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C05: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349); C06: o cenário não mudou, a resposta só ganhou um campo opcional, que o app ainda não lê (DIV-2349) | E32 |
| V23 | 2027-01-01 | só and: Tela `saude-e-exercicios/ExecucaoTreino` 25a27224→a1d889b2 | C01, C02, C03, C04, C05, C06 | — | E36 |
| V24 | 2027-01-02 | só web: Tela `saude-e-exercicios/ExecucaoTreino` a1d889b2→78e98b9e; Tela `saude-e-exercicios/TreinosPlano` 7ef133d3→dc8a5ff9; Componente `RestTimer` 863e1849→06d85409 | C01, C02, C03, C04, C05, C06 | — | E38 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
