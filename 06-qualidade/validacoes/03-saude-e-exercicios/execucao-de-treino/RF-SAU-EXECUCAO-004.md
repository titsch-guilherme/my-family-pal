---
id: VAL-RF-SAU-EXECUCAO-004
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-EXECUCAO-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-SAU-EXECUCAO-004 Timer de descanso

Requisito: [RF-SAU-EXECUCAO-004](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-004--timer-de-descanso) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-004` | `c4007f1a7378bedb` | E42 |
| Cenário | `Descanso automático` | `5c091002548e7adf` | E2 |
| Cenário | `Ajustar e pular` | `8cfe6ac8f9f67c64` | E2 |
| Cenário | `Fim do descanso com o app em segundo plano` | `e8c1ae93e9f63df0` | E2 |
| Cenário | `Treino visível fora do app (apps mobile)` | `c8d7e05ea2b6f749` | E2 |
| Cenário | `Web sem segundo plano` | `b95d2a432de9d8ad` | E2 |
| Cenário | `Superset` | `4281e618b46e6849` | E2 |
| Cenário | `Som nos últimos 3 segundos` | `37b608fc1ca09a5e` | E23 |
| Cenário | `Movimento reduzido` | `e46f7749ccfcb04d` | E2 |
| Cenário | `Pausar o descanso` | `d9f3193d15e4c36c` | E18 |
| Cenário | `Guardar o novo descanso` | `5a9173c7aaaf7388` | E18 |
| Cenário | `Som com o aparelho no silencioso` | `24fcd4ebe5cf52f1` | E18 |
| Cenário | `Som desligado` | `1c21b6e60f452903` | E18 |
| Cenário | `Celular deitado` | `faafba682393ddf3` | E42 |
| RN | `RN-SAU-EXECUCAO-005` | `c201ba7b9285ec37` | E18 |
| RN | `RN-SAU-EXECUCAO-013` | `19e87315a39b2e01` | E23 |
| RN | `RN-SAU-EXECUCAO-014` | `85164c36ce624b8d` | E18 |
| RN | `RN-SAU-EXECUCAO-019` | `3168fc1693fe7836` | E43 |
| Tela | `saude-e-exercicios/ExecucaoTreino` | `6c55526e00036aff` | E43 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E21 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E18 |
| Componente | `RestTimer` | `06d85409af4bef0c` | E43 |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E18 |
| Componente | `SetTimer` | `d827be00628b4d1f` | E23 |
| Componente | `Sheet` | `3bc0c698c67722db` | E18 |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E18 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |
| Fluxo | `saude-e-exercicios/02-fazer-treino-guiado` | `7c5fc2e98682dd63` | E18 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Descanso automático | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E41 | passou |
| C01 Descanso automático | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao004Test.kt` | Local (JVM, Gradle) | E39 | passou |
| C01 Descanso automático | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-004.test.tsx` | Local (Vitest) | E40 | passou |
| C02 Ajustar e pular | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao004Test.kt` | Local (JVM, Gradle) | E39 | passou |
| C02 Ajustar e pular | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-004.test.tsx` | Local (Vitest) | E40 | passou |
| C03 Fim do descanso com o app em segundo plano | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao004Test.kt` | Local (JVM, Gradle) | E39 | passou |
| C03 Fim do descanso com o app em segundo plano | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-004.test.tsx` | Local (Vitest) | E40 | passou |
| C04 Treino visível fora do app (apps mobile) | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E41 | passou |
| C04 Treino visível fora do app (apps mobile) | and | mockado (Robolectric: a notificação do Android) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao004Test.kt` | Local (JVM, Gradle) | E39 | passou |
| C04 Treino visível fora do app (apps mobile) | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-004.test.tsx` | Local (Vitest) | E40 | passou |
| C05 Web sem segundo plano | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E41 | passou |
| C05 Web sem segundo plano | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao004Test.kt` | Local (JVM, Gradle) | E39 | passou |
| C05 Web sem segundo plano | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-004.test.tsx` | Local (Vitest) | E40 | passou |
| C06 Superset | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E41 | passou |
| C06 Superset | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/capturas/sessao/SessionScreenshotTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C06 Superset | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-004.test.tsx` | Local (Vitest) | E40 | passou |
| C07 Som nos últimos 3 segundos | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao004Test.kt` | Local (JVM, Gradle) | E39 | passou |
| C07 Som nos últimos 3 segundos | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-004.test.tsx` | Local (Vitest) | E40 | passou |
| C08 Movimento reduzido | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao004Test.kt` | Local (JVM, Gradle) | E39 | passou |
| C08 Movimento reduzido | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-004.test.tsx` | Local (Vitest) | E40 | passou |
| C02 Ajustar e pular | sau | — | N/A — timer de descanso roda no aparelho, sem command nem contrato no serviço (ADR-0039; spec servico-saude §3) | — | — | — |
| C03 Fim do descanso com o app em segundo plano | sau | — | N/A — aviso em segundo plano é local do aparelho, sem command nem contrato no serviço (ADR-0039; spec servico-saude §3) | — | — | — |
| C07 Som nos últimos 3 segundos | sau | — | N/A — som do fim do descanso é tocado no aparelho, sem command nem contrato no serviço (RN-SAU-EXECUCAO-013; spec servico-saude §3) | — | — | — |
| C08 Movimento reduzido | sau | — | N/A — movimento reduzido é preferência de interface do aparelho, sem efeito no serviço (spec servico-saude §3) | — | — | — |
| C02 Ajustar e pular | sau | — | N/A — timer de descanso roda no aparelho, sem command nem contrato no serviço (ADR-0039; spec servico-saude §3) | — | — | — |
| C03 Fim do descanso com o app em segundo plano | sau | — | N/A — aviso em segundo plano é local do aparelho, sem command nem contrato no serviço (ADR-0039; spec servico-saude §3) | — | — | — |
| C07 Som nos últimos 3 segundos | sau | — | N/A — som do fim do descanso é tocado no aparelho, sem command nem contrato no serviço (RN-SAU-EXECUCAO-013; spec servico-saude §3) | — | — | — |
| C08 Movimento reduzido | sau | — | N/A — movimento reduzido é preferência de interface do aparelho, sem efeito no serviço (spec servico-saude §3) | — | — | — |
| C01 Descanso automático | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao004Tests.swift` | Local (swift test, macOS) | E43 | passou |
| C01 Descanso automático | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao004Tests.swift` | Local (swift test, macOS) | E43 | passou |
| C02 Ajustar e pular | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao004Tests.swift` | Local (swift test, macOS) | E43 | passou |
| C02 Ajustar e pular | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao004Tests.swift` | Local (swift test, macOS) | E43 | passou |
| C03 Fim do descanso com o app em segundo plano | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao004Tests.swift` | Local (swift test, macOS) | E43 | passou |
| C03 Fim do descanso com o app em segundo plano | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao004Tests.swift` | Local (swift test, macOS) | E43 | passou |
| C04 Treino visível fora do app (apps mobile) | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao004Tests.swift` | Local (swift test, macOS) | E43 | passou |
| C04 Treino visível fora do app (apps mobile) | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao004Tests.swift` | Local (swift test, macOS) | E43 | passou |
| C05 Web sem segundo plano | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao004Tests.swift` | Local (swift test, macOS) | E43 | passou |
| C06 Superset | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao004Tests.swift` | Local (swift test, macOS) | E43 | passou |
| C06 Superset | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao004Tests.swift` | Local (swift test, macOS) | E43 | passou |
| C07 Som nos últimos 3 segundos | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao004Tests.swift` | Local (swift test, macOS) | E43 | passou |
| C07 Som nos últimos 3 segundos | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao004Tests.swift` | Local (swift test, macOS) | E43 | passou |
| C07 Som nos últimos 3 segundos | ios | mockado (sessão de áudio do sistema, no simulador) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E43 | passou |
| C08 Movimento reduzido | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao004Tests.swift` | Local (swift test, macOS) | E43 | passou |
| C08 Movimento reduzido | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao004Tests.swift` | Local (swift test, macOS) | E43 | passou |
| C01 Descanso automático | and | unitário (view model + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionWithoutNetworkTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C06 Superset | and | unitário (view model + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionWithoutNetworkTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C09 Pausar o descanso | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C09 Pausar o descanso | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-004.test.tsx` | Local (Vitest) | E40 | passou |
| C09 Pausar o descanso | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao004Tests.swift` | Local (swift test, macOS) | E43 | passou |
| C09 Pausar o descanso | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao004Tests.swift` | Local (swift test, macOS) | E43 | passou |
| C09 Pausar o descanso | ios | mockado (tela real no simulador, repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (simulador de iPhone, macOS) | E43 | passou |
| C10 Guardar o novo descanso | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C10 Guardar o novo descanso | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-004.test.tsx` | Local (Vitest) | E40 | passou |
| C10 Guardar o novo descanso | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao004Tests.swift` | Local (swift test, macOS) | E43 | passou |
| C10 Guardar o novo descanso | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao004Tests.swift` | Local (swift test, macOS) | E43 | passou |
| C10 Guardar o novo descanso | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/SessionScreenSheetsTests.swift` | Local (swift test, macOS) | E43 | passou |
| C11 Som com o aparelho no silencioso | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C11 Som com o aparelho no silencioso | ios | mockado (sessão de áudio do sistema, no simulador) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E43 | passou |
| C12 Som desligado | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C12 Som desligado | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao004Tests.swift` | Local (swift test, macOS) | E43 | passou |
| C09 Pausar o descanso | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/session-rules.test.ts` | Local (Vitest) | E40 | passou |
| C10 Guardar o novo descanso | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/session-rules.test.ts` | Local (Vitest) | E40 | passou |
| C11 Som com o aparelho no silencioso | web | — | N/A — só nos apps, como na tabela de casos de teste; no web a opção de desligar o som é provada no C07 | — | — | — |
| C12 Som desligado | web | — | N/A — só nos apps, como na tabela de casos de teste; no web a opção de desligar o som é provada no C07 | — | — | — |
| C06 Superset | and | screenshot (Roborazzi, comparado ao protótipo) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/capturas/sessao/SessionScreenshotTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C01 Descanso automático | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionRulesUnitTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C01 Descanso automático | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C01 Descanso automático | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E42 | passou |
| C02 Ajustar e pular | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C03 Fim do descanso com o app em segundo plano | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RestAlertsTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C06 Superset | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao004Test.kt` | Local (JVM, Gradle) | E39 | passou |
| C06 Superset | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C07 Som nos últimos 3 segundos | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C07 Som nos últimos 3 segundos | and | mockado (Robolectric: sinal final do som, r29) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RestAlertsTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C07 Som nos últimos 3 segundos | web | mockado (sinal final do som, r29) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-004.test.tsx` | Local (Vitest) | E40 | passou |
| C08 Movimento reduzido | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C09 Pausar o descanso | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionRulesUnitTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C09 Pausar o descanso | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C10 Guardar o novo descanso | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionRulesUnitTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C10 Guardar o novo descanso | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C11 Som com o aparelho no silencioso | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RestAlertsTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C12 Som desligado | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RestAlertsTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C12 Som desligado | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C13 Celular deitado | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/LowSessionTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C13 Celular deitado | and | screenshot (Roborazzi, comparado ao protótipo) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/capturas/sessao/SessionScreenshotTest.kt` | Local (JVM, Gradle) | E39 | passou |
| C13 Celular deitado | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Core/Tests/MFPDesignSystemTests/SheetAndKeyboardTests.swift` | Local (swift test, macOS) | E43 | passou |
| C13 Celular deitado | ios | screenshot (swift-snapshot-testing, comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (simulador iPhone 18 Pro Max) | E43 | passou |
| C13 Celular deitado | ios | mockado (XCUITest no app Mock) | `codigo/apps/app-ios/MyFamilyPalMockUITests/KeyboardAndSheetUITests.swift` | Local (simulador iPhone 18 Pro) | E43 | passou |
| C13 Celular deitado | web | — | N/A — só nos apps, como na tabela de casos de teste | — | — | — |
| C13 Celular deitado | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |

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
| E7 | 2026-12-17 | `59386656a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E8 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E9 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E10 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E11 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E12 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E13 | 2026-12-17 | `28979a486` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E14 | 2026-12-17 | `5124bd9be` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E15 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E16 | 2026-12-19 | `35f09d567` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E17 | 2026-12-19 | `9835f2dcc` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#384 |
| E18 | 2026-12-20 | `a0e28a725` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E19 | 2026-12-20 | `553ad3d64` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#384 |
| E20 | 2026-12-23 | `8e6e2b2d5` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#384 |
| E21 | 2026-12-23 | `a6141a2fd` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E22 | 2026-12-23 | `51b781613` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E23 | 2026-12-26 | `e2c1df03e2` | Local (Vitest) | passou | código da `main`, que este PR de documentos não muda: servico-saude 302 e 179, web-app workouts 411 |
| E24 | 2026-12-26 | `23d6be6926` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | [PR 836](https://github.com/titsch-guilherme/my-family-pal/pull/836): app-android unit-jvm 923 no 03, 1455 no 00 e 3034 no 01; o som para quando o descanso é pulado, ajustado ou pausado, e vai até o sinal final quando ele acaba (DIV-2097) |
| E25 | 2026-12-26 | `ee61f12e74` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | PR titsch-guilherme/my-family-pal#848: app-android unit-jvm 1048 (03); o descanso guardado vai com o treino salvo (DIV-230) |
| E26 | 2026-12-26 | `e7166d9ae` | Local (swift test e simulador, macOS) | passou | PR titsch-guilherme/my-family-pal#822; relógio do treino que parava na tela (`DIV-527`), com a main em `94836c261`: Core 139, Workouts 269, Goals 105 e capturas 93 |
| E27 | 2026-12-26 | `a839b5f83` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 837](https://github.com/titsch-guilherme/my-family-pal/pull/837); app-ios: Core 132, Workouts 273, capturas do 03 94; o som de 4 s, cancelado ao pular, ajustar ou pausar, a música de volta ao volume dela, o som desligado e o modo silencioso |
| E28 | 2026-12-27 | `130cc6617` | Local (swift test, macOS) | passou | app-ios: Workouts 487 (Core 158 e Goals 191 em `8d6dc2324`, sem mudança depois), no PR titsch-guilherme/my-family-pal#933; os testes de tela do iPhone das DIV-2305 e DIV-2306 |
| E29 | 2026-12-28 | `cc986b4cc5` | CI ci-app-android (JVM, na `main`) | passou | [run 52204035401](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52204035401); o PR 933 não muda o Android. Local, em `86df9ba54b` (PR 960, com a main e o 933): 03 unit-jvm 1195/0 e 136 capturas de ExecucaoTreino e TreinosPlano contra os protótipos atuais, mínimo de 95,1% |
| E30 | 2026-12-28 | `56fcabdd43` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#957; web e serviço depois da r41 (DIV-2117, DIV-2187): workouts 505, goals 176, ui-web 135, command-side 329, query-side 184 |
| E31 | 2026-12-28 | `ffd3225ee2` | Local (swift test, macOS e simulador) | passou | PR titsch-guilherme/my-family-pal#933, com a r41 do PR 955: Core 176, Workouts 608 e Goals 201; no simulador, 138 testes de tela do 03 e 35 do Core. Nenhuma falha |
| E32 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |
| E33 | 2026-12-31 | `a55c371c92` | Local (swift test, macOS e Xcode, simulador de iPhone 18 Pro) | passou | [PR 1081](https://github.com/titsch-guilherme/my-family-pal/pull/1081); Workouts 635, Core 207 e 52 no simulador, capturas do 03 138, sem falha. O descanso em uma linha com o teclado aberto (DIV-2449) |
| E34 | 2026-12-31 | `ba10a8394a` | Local (swift test, macOS e Xcode, simulador de iPhone 18 Pro) | passou | [PR 1097](https://github.com/titsch-guilherme/my-family-pal/pull/1097); Workouts 637, Core 207 e 64 no simulador, capturas do 03 138, sem falha. Para onde vai o leitor de tela no fim do descanso (DIV-2414); não ouvido num iPhone de verdade |
| E35 | 2026-12-31 | `ba10a8394a` | Dev (Maestro, simulador de iPhone 18 Pro) | passou | [PR 1097](https://github.com/titsch-guilherme/my-family-pal/pull/1097); jornada 03/07 contra dev, de primeira |
| E36 | 2026-12-31 | `9e28e20984` | Local (JVM, Gradle, nuvem) | passou | [PR 1115](https://github.com/titsch-guilherme/my-family-pal/pull/1115); app-android: treinos, objetivos e design system 1507, sem falha; capturas da rodada r42 refeitas, 95,9% ou mais do protótipo |
| E37 | 2026-12-31 | `c338705602` | Local (swift test no macOS; simuladores iPhone 18 Pro e 18 Pro Max) | passou | [PR 1124](https://github.com/titsch-guilherme/my-family-pal/pull/1124); r42 do 03 no iPhone; testes de tela no app Mock em `fa2ed524f3` |
| E38 | 2026-12-31 | `fa2ed524f3` | Dev (Maestro, simuladores de iPhone) | passou | [PR 1124](https://github.com/titsch-guilherme/my-family-pal/pull/1124); jornadas 03/07 e 57 contra dev |
| E39 | 2027-01-01 | `f2e5d35cfb` | Local (JVM, Gradle, nuvem) | passou | [PR 1159](https://github.com/titsch-guilherme/my-family-pal/pull/1159); app-android: treinos, objetivos e design system 1569, sem falha; rodada r45 do 03 no Android; capturas das telas refeitas e comparadas com o protótipo |
| E40 | 2027-01-01 | `6dbf0960b9` | Local (Vitest e Chromium, nuvem) | passou | [PR 1159](https://github.com/titsch-guilherme/my-family-pal/pull/1159); web: treinos 518, objetivos 195, ui-web 144 e shell 252, sem falha; rodada r45 do 03 no web; capturas das telas refeitas em `200426cdf5` e comparadas com o protótipo |
| E41 | 2027-01-01 | `e8546fb697` | Local (Vitest, nuvem) | passou | [PR 1159](https://github.com/titsch-guilherme/my-family-pal/pull/1159); servico-saude: command-side 332 e query-side 193, sem falha; o serviço não mudou nesta rodada |
| E42 | 2027-01-01 | `e8546fb697` | Local (Vitest, nuvem) | passou | [PR 1159](https://github.com/titsch-guilherme/my-family-pal/pull/1159); api-agente: 800 testes, sem falha; o assistente não mudou nesta rodada |
| E43 | 2027-01-01 | `c3a70b084d` | Local (swift test no macOS; simuladores de iPhone) | passou | [PR 1159](https://github.com/titsch-guilherme/my-family-pal/pull/1159); app-ios: Core 208, Treinos 645 e Objetivos 215 em `68059fd62b`, capturas do 03 146, sem falha; app Mock 83 em `68059fd62b`, e o teste da busca deitada (C13 do RF-SAU-EXECUCAO-005) sozinho em `c3a70b084d`, sem falha; rodada r45 do 03 no iPhone; busca deitada também conferida à mão no simulador; o código do app é o mesmo nos dois SHAs |
| E44 | 2027-01-01 | `68059fd62b` | Dev (Maestro, simuladores de iPhone) | passou | [PR 1159](https://github.com/titsch-guilherme/my-family-pal/pull/1159); jornada 03/07 contra dev |
| E45 | 2027-01-01 | `f2e5d35cfb` | Dev (Maestro, emulador Android) | passou | [PR 1159](https://github.com/titsch-guilherme/my-family-pal/pull/1159); jornadas 03/07 e 49 contra dev; no app Mock, os fluxos `fazer-treino-guiado` e `segundo-plano`, todas na primeira tentativa |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04, C05, C06, C07, C08 | — | E2 |
| V2 | 2026-12-16 | Tela `saude-e-exercicios/ExecucaoTreino` d6f14731→c76bdd42 | C01, C02, C03, C04, C05, C06, C07, C08 | — | E4 |
| V3 | 2026-12-17 | só web: Cenário `Pausar o descanso` novo; Cenário `Guardar o novo descanso` novo; Cenário `Som com o aparelho no silencioso` novo; Cenário `Som desligado` novo; RN `RN-SAU-EXECUCAO-005` 21943306→c201ba7b; RN `RN-SAU-EXECUCAO-013` aa6ac98b→0ed508fb; RN `RN-SAU-EXECUCAO-014` novo; Tela `saude-e-exercicios/ExecucaoTreino` c76bdd42→a8eae146; Componente `RestTimer` 14d6d037→863e1849; Componente `SetRow` 9b27b89f→7ca14cad; Componente `StepProgress` 84ba4408→31f51219; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` b75e6d90→7c5fc2e9 | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12 | — | E8 |
| V4 | 2026-12-17 | só web: Cenário `Pausar o descanso` falta em and, ios, sau; Cenário `Guardar o novo descanso` falta em and, ios, sau; Cenário `Som com o aparelho no silencioso` falta em and, ios, sau; Cenário `Som desligado` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-005` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-013` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-014` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `NavigationRail` 4feab192→6018bfc4; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` d93df143→3bc0c698; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12 | — | E9 |
| V5 | 2026-12-17 | só web: Cenário `Pausar o descanso` falta em and, ios, sau; Cenário `Guardar o novo descanso` falta em and, ios, sau; Cenário `Som com o aparelho no silencioso` falta em and, ios, sau; Cenário `Som desligado` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-005` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-013` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-014` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` a8eae146→312d0c84; Componente `NavigationRail` falta em and, ios; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12 | — | E10 |
| V6 | 2026-12-17 | só and: Cenário `Pausar o descanso` falta em and, ios, sau; Cenário `Guardar o novo descanso` falta em and, ios, sau; Cenário `Som com o aparelho no silencioso` falta em and, ios, sau; Cenário `Som desligado` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-005` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-013` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-014` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12 | — | E13 |
| V7 | 2026-12-19 | só sau: Cenário `Pausar o descanso` falta em ios, sau; Cenário `Guardar o novo descanso` falta em ios, sau; Cenário `Som com o aparelho no silencioso` falta em ios, sau; Cenário `Som desligado` falta em ios, sau; RN `RN-SAU-EXECUCAO-005` falta em ios, sau; RN `RN-SAU-EXECUCAO-013` falta em ios, sau; RN `RN-SAU-EXECUCAO-014` falta em ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C04, C05, C06 | C02: acontece no aparelho, o serviço não tem caso; C03: acontece no aparelho, o serviço não tem caso; C07: acontece no aparelho, o serviço não tem caso; C08: acontece no aparelho, o serviço não tem caso; C09: acontece no aparelho, o serviço não tem caso; C10: acontece no aparelho, o serviço não tem caso; C11: acontece no aparelho, o serviço não tem caso; C12: acontece no aparelho, o serviço não tem caso | E17 |
| V8 | 2026-12-19 | só ios: Cenário `Pausar o descanso` falta em ios; Cenário `Guardar o novo descanso` falta em ios; Cenário `Som com o aparelho no silencioso` falta em ios; Cenário `Som desligado` falta em ios; RN `RN-SAU-EXECUCAO-005` falta em ios; RN `RN-SAU-EXECUCAO-013` falta em ios; RN `RN-SAU-EXECUCAO-014` falta em ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10 | C11: som com o aparelho no silencioso adiado no iPhone para o PR do som do descanso (DEC-653); C12: som desligado adiado no iPhone para o PR do som do descanso (DEC-653) | E18 |
| V9 | 2026-12-20 | só web: Tela `saude-e-exercicios/ExecucaoTreino` 312d0c84→287139c1; Componente `Chip` e8dd6477→7b4bc821 | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10 | C11: N/A no web, só nos apps; C12: N/A no web, só nos apps | E19 |
| V10 | 2026-12-23 | só and: Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `Chip` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12 | — | E20 |
| V11 | 2026-12-23 | só ios: Tela `saude-e-exercicios/ExecucaoTreino` falta em ios; Componente `Chip` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10 | C11: som com o aparelho no silencioso adiado no iPhone para o PR do som do descanso (DEC-653); C12: som desligado adiado no iPhone para o PR do som do descanso (DEC-653) | E21 |
| V12 | 2026-12-26 | só sau, web: Cenário `Som nos últimos 3 segundos` 0f32fd5d→37b608fc; RN `RN-SAU-EXECUCAO-013` 0ed508fb→19e87315; Tela `saude-e-exercicios/ExecucaoTreino` 287139c1→bf699a3a; Componente `SetTimer` novo | C01, C02, C03, C04, C05, C06, C08, C09, C10 | C07: os três pulsos seguem provados, e o sinal final da r29 está pendente até o PR 618; C11: N/A no web e no serviço, só nos apps; C12: N/A no web e no serviço, só nos apps | E23 |
| V13 | 2026-12-26 | só and: Cenário `Som nos últimos 3 segundos` falta em and, ios; RN `RN-SAU-EXECUCAO-013` falta em and, ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `SetTimer` falta em and, ios | — | C01: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016; C02: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016; C03: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016; C04: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016; C05: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016; C06: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016; C07: os três pulsos seguem provados, e o sinal final da r29 está pendente até o PR 618; C08: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016; C09: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016; C10: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016; C11: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016; C12: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016 | E23 |
| V14 | 2026-12-26 | só ios: Cenário `Som nos últimos 3 segundos` falta em ios; RN `RN-SAU-EXECUCAO-013` falta em ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios; Componente `SetTimer` falta em ios | — | C01: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016; C02: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016; C03: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016; C04: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016; C05: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016; C06: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016; C07: os três pulsos seguem provados, e o sinal final da r29 está pendente até o PR 618; C08: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016; C09: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016; C10: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016; C11: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016; C12: o cenário não mudou, nem o código deste app, o sinal final do C07 está pendente até o PR 618, e a tela só muda o ícone e a linha do exercício por tempo, com o relógio da série no RF-SAU-EXECUCAO-016 | E23 |
| V15 | 2026-12-27 | só and: Tela `saude-e-exercicios/ExecucaoTreino` bf699a3a→25a27224 | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12 | — | E29 |
| V16 | 2026-12-27 | só sau, web: Tela `saude-e-exercicios/ExecucaoTreino` falta em ios, web | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12 | — | E30 |
| V17 | 2026-12-27 | só ios: Tela `saude-e-exercicios/ExecucaoTreino` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12 | — | E31 |
| V18 | 2026-12-31 | só and: RF `RF-SAU-EXECUCAO-004` 0d4b1993→c4007f1a; Cenário `Celular deitado` novo; RN `RN-SAU-EXECUCAO-019` novo; Tela `saude-e-exercicios/ExecucaoTreino` 25a27224→a1d889b2 | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E36 |
| V19 | 2026-12-31 | só ios: RF `RF-SAU-EXECUCAO-004` falta em agente, ios, sau, web; Cenário `Celular deitado` falta em agente, ios, sau, web; RN `RN-SAU-EXECUCAO-019` falta em agente, ios, sau, web; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios, web | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E37 |
| V20 | 2027-01-01 | só and: RF `RF-SAU-EXECUCAO-004` falta em agente, sau, web; Cenário `Celular deitado` falta em agente, sau, web; RN `RN-SAU-EXECUCAO-019` 7fdcca18→3168fc16; Tela `saude-e-exercicios/ExecucaoTreino` a1d889b2→6c55526e; Componente `RestTimer` 863e1849→06d85409 | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E39 |
| V21 | 2027-01-01 | só web: RF `RF-SAU-EXECUCAO-004` falta em agente, sau, web; Cenário `Celular deitado` falta em agente, sau, web; RN `RN-SAU-EXECUCAO-019` falta em agente, ios, sau, web; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios, web; Componente `RestTimer` falta em ios, web | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12 | — | E40 |
| V22 | 2027-01-01 | só sau: RF `RF-SAU-EXECUCAO-004` falta em agente, sau; Cenário `Celular deitado` falta em agente, sau; RN `RN-SAU-EXECUCAO-019` falta em agente, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios; Componente `RestTimer` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E41 |
| V23 | 2027-01-01 | só agente: RF `RF-SAU-EXECUCAO-004` falta em agente; Cenário `Celular deitado` falta em agente; RN `RN-SAU-EXECUCAO-019` falta em agente, ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios; Componente `RestTimer` falta em ios | C01 | — | E42 |
| V24 | 2027-01-01 | só ios: RN `RN-SAU-EXECUCAO-019` falta em ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios; Componente `RestTimer` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E43 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

- `servico-saude`: C02, C03, C07 e C08 são `N/A`. O timer de descanso, o aviso em segundo plano, o som dos últimos 3 s e o movimento reduzido rodam só no aparelho; a spec do serviço não tem contrato para este RF ("timer no aparelho", ADR-0039). Os cenários são provados no web-app e no app-android (e, quando integrado, no app-ios).
