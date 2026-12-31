---
id: VAL-RF-SAU-EXECUCAO-016
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: [servico-saude, web-app]
rf: RF-SAU-EXECUCAO-016
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-SAU-EXECUCAO-016 Marcar a série por tempo com cronômetro ou contagem regressiva

Requisito: [RF-SAU-EXECUCAO-016](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-016--marcar-a-série-por-tempo-com-cronômetro-ou-contagem-regressiva) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-016](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-016` | `0edc645b79478c96` | E1 | — |
| Cenário | `Iniciar a contagem regressiva` | `258b8e9cd0d887f1` | E1 | — |
| Cenário | `Contagem chega ao fim` | `a9178a515c0dd8ec` | E1 | — |
| Cenário | `Parar antes do fim` | `4e49484382653aba` | E1 | — |
| Cenário | `Um lado de cada vez` | `0b4ad0708492cc16` | E1 | — |
| Cenário | `Registrar com o cronômetro` | `35c467c3d43b1d90` | E1 | — |
| Cenário | `Cronômetro passa do alvo` | `b2ce00ab669d73c5` | E1 | — |
| Cenário | `Pausar o relógio da série` | `b665744b7388c279` | E1 | — |
| Cenário | `Cancelar sem registrar` | `dbbccccb09f45689` | E1 | — |
| Cenário | `Digitar o tempo` | `35e8162bbea60f6d` | E1 | — |
| Cenário | `Um relógio de série por vez` | `01d107b6e3909769` | E1 | — |
| Cenário | `Fora do app` | `aff7b2f987767372` | E1 | — |
| Cenário | `App fechado durante a contagem` | `b814e649f0bed49f` | E1 | — |
| Cenário | `Leitor de tela` | `1c937066d61e7ffb` | E1 | — |
| RN | `RN-SAU-EXECUCAO-017` | `a497252437f7464b` | E1 | — |
| Contrato | `codigo/contratos/health/queries/GetExercise.v1.json` | `2a82bee5fd2ea246` | E2 | — |
| Contrato | `codigo/contratos/health/commands/LogWorkoutSet.v1.json` | `5af23863735792b7` | E1 | — |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` | `7c1d716116f52b02` | E9 | — |
| Tela | `saude-e-exercicios/ExecucaoTreino` | `a1d889b2e7fa03c2` | E14 | ios, web |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 | — |
| Componente | `Button` | `14619664fcc3d575` | E1 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E1 | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | E1 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E1 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 | — |
| Componente | `RestTimer` | `863e1849bde4e57a` | E1 | — |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E1 | — |
| Componente | `SetTimer` | `d827be00628b4d1f` | E1 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 | — |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E1 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-016` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Iniciar a contagem regressiva | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C01 Iniciar a contagem regressiva | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-016-regras.test.ts` | Local (Vitest) | E9 | passou |
| C01 Iniciar a contagem regressiva | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-016.test.tsx` | Local (Vitest) | E9 | passou |
| C01 Iniciar a contagem regressiva | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E10 | passou |
| C02 Contagem chega ao fim | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-contrato.test.ts` | Local (Vitest) | E9 | passou |
| C02 Contagem chega ao fim | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-016-regras.test.ts` | Local (Vitest) | E9 | passou |
| C02 Contagem chega ao fim | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-016.test.tsx` | Local (Vitest) | E9 | passou |
| C02 Contagem chega ao fim | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E10 | passou |
| C03 Parar antes do fim | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-contrato.test.ts` | Local (Vitest) | E9 | passou |
| C03 Parar antes do fim | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-016-regras.test.ts` | Local (Vitest) | E9 | passou |
| C03 Parar antes do fim | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-016.test.tsx` | Local (Vitest) | E9 | passou |
| C04 Um lado de cada vez | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C04 Um lado de cada vez | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-016-regras.test.ts` | Local (Vitest) | E9 | passou |
| C04 Um lado de cada vez | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-016.test.tsx` | Local (Vitest) | E9 | passou |
| C04 Um lado de cada vez | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E10 | passou |
| C05 Registrar com o cronômetro | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-contrato.test.ts` | Local (Vitest) | E9 | passou |
| C05 Registrar com o cronômetro | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-016-regras.test.ts` | Local (Vitest) | E9 | passou |
| C05 Registrar com o cronômetro | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-016.test.tsx` | Local (Vitest) | E9 | passou |
| C05 Registrar com o cronômetro | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E10 | passou |
| C06 Cronômetro passa do alvo | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C06 Cronômetro passa do alvo | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-016-regras.test.ts` | Local (Vitest) | E9 | passou |
| C06 Cronômetro passa do alvo | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-016.test.tsx` | Local (Vitest) | E9 | passou |
| C06 Cronômetro passa do alvo | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E10 | passou |
| C07 Pausar o relógio da série | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C07 Pausar o relógio da série | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-016-regras.test.ts` | Local (Vitest) | E9 | passou |
| C07 Pausar o relógio da série | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-016.test.tsx` | Local (Vitest) | E9 | passou |
| C07 Pausar o relógio da série | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E10 | passou |
| C08 Cancelar sem registrar | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C08 Cancelar sem registrar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-016.test.tsx` | Local (Vitest) | E9 | passou |
| C09 Digitar o tempo | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-contrato.test.ts` | Local (Vitest) | E9 | passou |
| C09 Digitar o tempo | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-016.test.tsx` | Local (Vitest) | E9 | passou |
| C09 Digitar o tempo | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E10 | passou |
| C10 Um relógio de série por vez | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C10 Um relógio de série por vez | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-016.test.tsx` | Local (Vitest) | E9 | passou |
| C11 Fora do app | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C11 Fora do app | web | — | N/A — aviso fora do app só no Android e no iOS; a tabela de casos de teste não pede o web | — | — | — |
| C12 App fechado durante a contagem | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C12 App fechado durante a contagem | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-016-regras.test.ts` | Local (Vitest) | E9 | passou |
| C12 App fechado durante a contagem | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-016.test.tsx` | Local (Vitest) | E9 | passou |
| C13 Leitor de tela | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C13 Leitor de tela | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-016.test.tsx` | Local (Vitest) | E9 | passou |
| C01 Iniciar a contagem regressiva | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016Test.kt` | Local (JVM, Gradle) | E14 | passou |
| C02 Contagem chega ao fim | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016Test.kt` | Local (JVM, Gradle) | E14 | passou |
| C03 Parar antes do fim | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016Test.kt` | Local (JVM, Gradle) | E14 | passou |
| C04 Um lado de cada vez | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016Test.kt` | Local (JVM, Gradle) | E14 | passou |
| C05 Registrar com o cronômetro | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016Test.kt` | Local (JVM, Gradle) | E14 | passou |
| C06 Cronômetro passa do alvo | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016Test.kt` | Local (JVM, Gradle) | E14 | passou |
| C07 Pausar o relógio da série | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016Test.kt` | Local (JVM, Gradle) | E14 | passou |
| C08 Cancelar sem registrar | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016Test.kt` | Local (JVM, Gradle) | E14 | passou |
| C09 Digitar o tempo | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016Test.kt` | Local (JVM, Gradle) | E14 | passou |
| C10 Um relógio de série por vez | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016Test.kt` | Local (JVM, Gradle) | E14 | passou |
| C12 App fechado durante a contagem | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016Test.kt` | Local (JVM, Gradle) | E14 | passou |
| C01 Iniciar a contagem regressiva | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016ScreenTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C02 Contagem chega ao fim | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016ScreenTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C03 Parar antes do fim | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016ScreenTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C04 Um lado de cada vez | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016ScreenTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C05 Registrar com o cronômetro | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016ScreenTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C06 Cronômetro passa do alvo | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016ScreenTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C07 Pausar o relógio da série | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016ScreenTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C08 Cancelar sem registrar | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016ScreenTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C09 Digitar o tempo | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016ScreenTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C10 Um relógio de série por vez | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016ScreenTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C12 App fechado durante a contagem | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016ScreenTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C13 Leitor de tela | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao016ScreenTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C11 Fora do app | and | mockado (Robolectric, sem tela) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RestAlertsTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C01 Iniciar a contagem regressiva | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (JVM, Gradle) | E14 | passou |
| C02 Contagem chega ao fim | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (JVM, Gradle) | E14 | passou |
| C04 Um lado de cada vez | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (JVM, Gradle) | E14 | passou |
| C05 Registrar com o cronômetro | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (JVM, Gradle) | E14 | passou |
| C06 Cronômetro passa do alvo | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (JVM, Gradle) | E14 | passou |
| C07 Pausar o relógio da série | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (JVM, Gradle) | E14 | passou |
| C09 Digitar o tempo | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (JVM, Gradle) | E14 | passou |
| C11 Fora do app | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (JVM, Gradle) | E14 | passou |
| C01 Iniciar a contagem regressiva | ios | unitário (regras do relógio da série, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao016Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C02 Contagem chega ao fim | ios | unitário (regras do relógio da série, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao016Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C03 Parar antes do fim | ios | unitário (regras do relógio da série, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao016Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C04 Um lado de cada vez | ios | unitário (regras do relógio da série, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao016Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C05 Registrar com o cronômetro | ios | unitário (regras do relógio da série, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao016Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C06 Cronômetro passa do alvo | ios | unitário (regras do relógio da série, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao016Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C07 Pausar o relógio da série | ios | unitário (regras do relógio da série, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao016Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C12 App fechado durante a contagem | ios | unitário (regras do relógio da série, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao016Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C01 Iniciar a contagem regressiva | ios | mockado (modelos de tela + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao016Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C02 Contagem chega ao fim | ios | mockado (modelos de tela + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao016Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C03 Parar antes do fim | ios | mockado (modelos de tela + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao016Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C04 Um lado de cada vez | ios | mockado (modelos de tela + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao016Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C05 Registrar com o cronômetro | ios | mockado (modelos de tela + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao016Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C06 Cronômetro passa do alvo | ios | mockado (modelos de tela + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao016Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C07 Pausar o relógio da série | ios | mockado (modelos de tela + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao016Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C08 Cancelar sem registrar | ios | mockado (modelos de tela + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao016Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C09 Digitar o tempo | ios | mockado (modelos de tela + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao016Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C10 Um relógio de série por vez | ios | mockado (modelos de tela + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao016Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C11 Fora do app | ios | mockado (modelos de tela + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao016Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C12 App fechado durante a contagem | ios | mockado (modelos de tela + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao016Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C13 Leitor de tela | ios | mockado (modelos de tela + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao016Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C01 Iniciar a contagem regressiva | ios | screenshot (simulador de iPhone) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Xcode, simulador de iPhone) | E12 | passou |
| C02 Contagem chega ao fim | ios | screenshot (simulador de iPhone) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Xcode, simulador de iPhone) | E12 | passou |
| C04 Um lado de cada vez | ios | screenshot (simulador de iPhone) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Xcode, simulador de iPhone) | E12 | passou |
| C05 Registrar com o cronômetro | ios | screenshot (simulador de iPhone) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Xcode, simulador de iPhone) | E12 | passou |
| C06 Cronômetro passa do alvo | ios | screenshot (simulador de iPhone) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Xcode, simulador de iPhone) | E12 | passou |
| C07 Pausar o relógio da série | ios | screenshot (simulador de iPhone) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Xcode, simulador de iPhone) | E12 | passou |
| C11 Fora do app | ios | screenshot (simulador de iPhone) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Xcode, simulador de iPhone) | E12 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `5ec42e8bb` | Local Linux (nuvem): Vitest (serviço: command-side 259, query-side 119; web-app: workouts 335, goals 116, ui-web 115), teclado e capturas no Chromium | passou | PR my-family-pal#516 |
| E2 | 2026-12-24 | `e78e94d5b` | Local Linux (nuvem): Vitest (serviço: command-side 279, query-side 148; web-app: workouts 380, goals 119, ui-web 133; api-agente 606), teclado e 73 capturas no Chromium (as capturas em `f4604019a`, sem mudança no web depois) | passou | PR my-family-pal#516 |
| E3 | 2026-12-26 | `6dec92556` | Local Linux (nuvem): JVM (Gradle, Roborazzi) e Vitest | passou | [PR 816](https://github.com/titsch-guilherme/my-family-pal/pull/816); app-android unit-jvm 882; servico-saude 302+179, web-app workouts 411, goals 128 |
| E4 | 2026-12-26 | `6b1f637e6` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | [PR 816](https://github.com/titsch-guilherme/my-family-pal/pull/816), com as correções da revisão; app-android unit-jvm 888; 164 capturas iguais, pixel a pixel, às de `6dec92556` |
| E5 | 2026-12-26 | `86bbe0b06` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | [PR 816](https://github.com/titsch-guilherme/my-family-pal/pull/816), com a `main` e as correções das duas revisões; app-android unit-jvm 892; 164 capturas refeitas |
| E6 | 2026-12-26 | `ab510aaa96` | Local (Vitest) | passou | código da `main` com o PR 808, rodado na revisão do [PR 815](https://github.com/titsch-guilherme/my-family-pal/pull/815): servico-saude 304 e 181, web-app workouts 418, api-agente `workout.test.ts` |
| E7 | 2026-12-26 | `86bbe0b067` | Local (Chromium) | passou | [PR 816](https://github.com/titsch-guilherme/my-family-pal/pull/816): as 9 telas do relógio no web refeitas contra o protótipo aprovado na r38 e na r39 (músculos e ícone novos), de 97,0% a 99,9% |
| E8 | 2026-12-26 | `60fbb07014` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | [PR 816](https://github.com/titsch-guilherme/my-family-pal/pull/816), com a `main` do PR 842 (campo opcional `replaced`, que este app ainda não envia): app-android unit-jvm 892 |
| E9 | 2026-12-26 | `53f761217a` | Local (Vitest, nuvem) | passou | código da `main` com o PR 842, rodado na revisão do [PR 842](https://github.com/titsch-guilherme/my-family-pal/pull/842): servico-saude 308 e 183, web-app workouts 446 |
| E10 | 2026-12-26 | `53f761217a` | Local (Chromium, nuvem) | passou | as 9 telas do relógio no web, refeitas no [PR 842](https://github.com/titsch-guilherme/my-family-pal/pull/842) e aprovadas contra o protótipo na revisão dele |
| E11 | 2026-12-27 | `b02424cd9d` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | app-ios sobre a junção do [PR 908](https://github.com/titsch-guilherme/my-family-pal/pull/908): Core 151, Workouts 435, Goals 169 e capturas do 03 126 |
| E12 | 2026-12-27 | `240fb0ba80` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 912](https://github.com/titsch-guilherme/my-family-pal/pull/912), com as correções da revisão: Core 152, Workouts 452, Goals 169, capturas do 03 130 e 3 fluxos simulados |
| E13 | 2026-12-28 | `3eb90341c9` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#950: app-android unit-jvm 1182 |
| E14 | 2026-12-31 | `9e28e20984` | Local (JVM, Gradle, nuvem) | passou | [PR 1115](https://github.com/titsch-guilherme/my-family-pal/pull/1115); app-android: treinos, objetivos e design system 1507, sem falha; capturas da rodada r42 refeitas, 95,9% ou mais do protótipo |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-24 | validação inicial | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E1 |
| V2 | 2026-12-24 | só sau, web: Contrato `codigo/contratos/health/queries/GetExercise.v1.json` 13623855→2a82bee5; Tela `saude-e-exercicios/ExecucaoTreino` ab4aadcd→ba7ab227 | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E2 |
| V3 | 2026-12-26 | só and: Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` dd2b310f→2e7190b6; Tela `saude-e-exercicios/ExecucaoTreino` ba7ab227→bf699a3a | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E5 |
| V4 | 2026-12-26 | só sau, web: Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em sau, web; Tela `saude-e-exercicios/ExecucaoTreino` falta em web | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E6 |
| V5 | 2026-12-26 | só and: Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` 2e7190b6→7c1d7161 | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E8 |
| V6 | 2026-12-26 | só sau, web: Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em sau, web | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E9 |
| V7 | 2026-12-28 | só and: Tela `saude-e-exercicios/ExecucaoTreino` bf699a3a→25a27224 | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E13 |
| V8 | 2026-12-28 | só ios, web: Tela `saude-e-exercicios/ExecucaoTreino` falta em ios, web | — | C01: o protótipo só esconde Remover série com uma série só, como o app já faz; C02: o protótipo só esconde Remover série com uma série só, como o app já faz; C03: o protótipo só esconde Remover série com uma série só, como o app já faz; C04: o protótipo só esconde Remover série com uma série só, como o app já faz; C05: o protótipo só esconde Remover série com uma série só, como o app já faz; C06: o protótipo só esconde Remover série com uma série só, como o app já faz; C07: o protótipo só esconde Remover série com uma série só, como o app já faz; C08: o protótipo só esconde Remover série com uma série só, como o app já faz; C09: o protótipo só esconde Remover série com uma série só, como o app já faz; C10: o protótipo só esconde Remover série com uma série só, como o app já faz; C11: o protótipo só esconde Remover série com uma série só, como o app já faz; C12: o protótipo só esconde Remover série com uma série só, como o app já faz; C13: o protótipo só esconde Remover série com uma série só, como o app já faz | E13 |
| V9 | 2026-12-31 | só and: Tela `saude-e-exercicios/ExecucaoTreino` 25a27224→a1d889b2 | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E14 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
