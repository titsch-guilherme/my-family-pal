---
id: VAL-RF-SAU-EXECUCAO-005
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app]
rf: RF-SAU-EXECUCAO-005
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-26
---

# Validação — RF-SAU-EXECUCAO-005 Navegar, trocar, adicionar e pular exercícios durante a sessão

Requisito: [RF-SAU-EXECUCAO-005](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-005--navegar-trocar-adicionar-e-pular-exercícios-durante-a-sessão) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-005` | `915f8b12d6c6db8f` | E18 |
| Cenário | `Ir para outro exercício` | `502eb6abeab6167e` | E2 |
| Cenário | `Trocar na hora` | `bf023e9f50a8b423` | E2 |
| Cenário | `Adicionar exercício na hora` | `c453e6a012e31502` | E2 |
| Cenário | `Pular exercício` | `a52fe29ab2332601` | E18 |
| Cenário | `Deslizar entre exercícios` | `75ae0813fde8a34b` | E18 |
| Cenário | `Exercício com registro e não concluído` | `e41b8386af8a975a` | E18 |
| Cenário | `Mudar o superset na sessão` | `64668f9a523f4534` | E18 |
| Cenário | `Ver o detalhe do exercício` | `ebe3a1b57aac84c5` | E18 |
| Cenário | `Trocar com séries já feitas` | `79a8dfec035c39d0` | E29 |
| Cenário | `Trocar com todas as séries feitas` | `e445a7a0bcd1b9de` | E29 |
| Cenário | `Voltar ao exercício trocado` | `8bd2b1172d123704` | E29 |
| Cenário | `Exercício trocado que ficou na sessão` | `5345fe234080fd41` | E29 |
| RN | `RN-SAU-EXECUCAO-006` | `39b6ba4396569e47` | E29 |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` | `dd2b310f53b78514` | E23 |
| Tela | `saude-e-exercicios/ExecucaoTreino` | `bf699a3a9f545954` | E29 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E21 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E17 |
| Componente | `RestTimer` | `863e1849bde4e57a` | E17 |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E17 |
| Componente | `SetTimer` | `d827be00628b4d1f` | E25 |
| Componente | `Sheet` | `3bc0c698c67722db` | E17 |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E17 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |
| Fluxo | `saude-e-exercicios/02-fazer-treino-guiado` | `7c5fc2e98682dd63` | E17 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ir para outro exercício | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E29 | passou |
| C01 Ir para outro exercício | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao005Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C01 Ir para outro exercício | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-005.test.tsx` | Local (Vitest) | E29 | passou |
| C02 Trocar na hora | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E29 | passou |
| C02 Trocar na hora | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao005Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C02 Trocar na hora | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-005.test.tsx` | Local (Vitest) | E29 | passou |
| C03 Adicionar exercício na hora | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E29 | passou |
| C03 Adicionar exercício na hora | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao005Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C03 Adicionar exercício na hora | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-005.test.tsx` | Local (Vitest) | E29 | passou |
| C02 Trocar na hora | web | unitário (regras da sessão, sem tela) | `codigo/apps/web-app/modules/workouts/tests/session-rules.test.ts` | Local (Vitest) | E29 | passou |
| C03 Adicionar exercício na hora | web | unitário (regras da sessão, sem tela) | `codigo/apps/web-app/modules/workouts/tests/session-rules.test.ts` | Local (Vitest) | E29 | passou |
| C04 Pular exercício | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E29 | passou |
| C04 Pular exercício | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao005Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C04 Pular exercício | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-005.test.tsx` | Local (Vitest) | E29 | passou |
| C01 Ir para outro exercício | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` | Local (swift test, macOS) | E23 | passou |
| C01 Ir para outro exercício | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` | Local (swift test, macOS) | E23 | passou |
| C02 Trocar na hora | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` | Local (swift test, macOS) | E23 | passou |
| C02 Trocar na hora | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` | Local (swift test, macOS) | E23 | passou |
| C03 Adicionar exercício na hora | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` | Local (swift test, macOS) | E23 | passou |
| C03 Adicionar exercício na hora | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` | Local (swift test, macOS) | E23 | passou |
| C04 Pular exercício | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` | Local (swift test, macOS) | E23 | passou |
| C04 Pular exercício | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` | Local (swift test, macOS) | E23 | passou |
| C02 Trocar na hora | ios | unitário (modelo + serviço em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/SessionWithoutNetworkTests.swift` | Local (swift test, macOS) | E23 | passou |
| C05 Deslizar entre exercícios | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C05 Deslizar entre exercícios | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-005.test.tsx` | Local (Vitest) | E29 | passou |
| C05 Deslizar entre exercícios | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` | Local (swift test, macOS) | E23 | passou |
| C06 Exercício com registro e não concluído | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C06 Exercício com registro e não concluído | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-005.test.tsx` | Local (Vitest) | E29 | passou |
| C06 Exercício com registro e não concluído | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` | Local (swift test, macOS) | E23 | passou |
| C06 Exercício com registro e não concluído | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` | Local (swift test, macOS) | E23 | passou |
| C07 Mudar o superset na sessão | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C07 Mudar o superset na sessão | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-005.test.tsx` | Local (Vitest) | E29 | passou |
| C07 Mudar o superset na sessão | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` | Local (swift test, macOS) | E23 | passou |
| C07 Mudar o superset na sessão | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` | Local (swift test, macOS) | E23 | passou |
| C08 Ver o detalhe do exercício | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C08 Ver o detalhe do exercício | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-005.test.tsx` | Local (Vitest) | E29 | passou |
| C08 Ver o detalhe do exercício | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` | Local (swift test, macOS) | E23 | passou |
| C06 Exercício com registro e não concluído | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/session-rules.test.ts` | Local (Vitest) | E29 | passou |
| C07 Mudar o superset na sessão | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/session-rules.test.ts` | Local (Vitest) | E29 | passou |
| C01 Ir para outro exercício | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C02 Trocar na hora | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C03 Adicionar exercício na hora | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C04 Pular exercício | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C05 Deslizar entre exercícios | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C06 Exercício com registro e não concluído | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionRulesUnitTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C06 Exercício com registro e não concluído | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C07 Mudar o superset na sessão | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionRulesUnitTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C07 Mudar o superset na sessão | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C08 Ver o detalhe do exercício | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C09 Trocar com séries já feitas | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C09 Trocar com séries já feitas | and | unidade, mockado e E2E | N/A — regra nova da r38 (DEC-2070), ainda sem código neste app (DIV-1584); pendente | — | — | pendente |
| C09 Trocar com séries já feitas | web | unidade, mockado e E2E | N/A — regra nova da r38 (DEC-2070), ainda sem código neste app (DIV-1584); pendente | — | — | pendente |
| C09 Trocar com séries já feitas | ios | unidade, mockado e E2E | N/A — regra nova da r38 (DEC-2070), ainda sem código neste app (DIV-1584); pendente | — | — | pendente |
| C10 Trocar com todas as séries feitas | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C10 Trocar com todas as séries feitas | and | unidade | N/A — regra nova da r39 (DEC-2072), ainda sem código neste app (DIV-1584); pendente | — | — | pendente |
| C10 Trocar com todas as séries feitas | web | unidade | N/A — regra nova da r39 (DEC-2072), ainda sem código neste app (DIV-1584); pendente | — | — | pendente |
| C10 Trocar com todas as séries feitas | ios | unidade | N/A — regra nova da r39 (DEC-2072), ainda sem código neste app (DIV-1584); pendente | — | — | pendente |
| C11 Voltar ao exercício trocado | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C11 Voltar ao exercício trocado | and | unidade e E2E | N/A — regra nova da r39 (DEC-2072), ainda sem código neste app (DIV-1584); pendente | — | — | pendente |
| C11 Voltar ao exercício trocado | web | unidade e E2E | N/A — regra nova da r39 (DEC-2072), ainda sem código neste app (DIV-1584); pendente | — | — | pendente |
| C11 Voltar ao exercício trocado | ios | unidade e E2E | N/A — regra nova da r39 (DEC-2072), ainda sem código neste app (DIV-1584); pendente | — | — | pendente |
| C12 Exercício trocado que ficou na sessão | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C12 Exercício trocado que ficou na sessão | and | unidade e mockado | N/A — regra nova da r39 (DEC-2072), ainda sem código neste app (DIV-1584); pendente | — | — | pendente |
| C12 Exercício trocado que ficou na sessão | web | unidade e mockado | N/A — regra nova da r39 (DEC-2072), ainda sem código neste app (DIV-1584); pendente | — | — | pendente |
| C12 Exercício trocado que ficou na sessão | ios | unidade e mockado | N/A — regra nova da r39 (DEC-2072), ainda sem código neste app (DIV-1584); pendente | — | — | pendente |
| C01 Ir para outro exercício | agente | unidade | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E29 | passou |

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
| E8 | 2026-12-17 | `3228952b4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E9 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E10 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E11 | 2026-12-17 | `a290e7dd1` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E12 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E13 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E14 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E15 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E16 | 2026-12-19 | `fcfa6792e` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E17 | 2026-12-19 | `9835f2dcc` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E18 | 2026-12-19 | `9835f2dcc` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#384 |
| E19 | 2026-12-20 | `4878eda03` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E20 | 2026-12-20 | `553ad3d64` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#384 |
| E21 | 2026-12-23 | `8e6e2b2d5` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#384 |
| E22 | 2026-12-23 | `51b781613` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E23 | 2026-12-24 | `dbccb5e13` | Local (swift test, macOS) | passou | [PR 598](https://github.com/titsch-guilherme/my-family-pal/pull/598); Workouts 262; PR dos padrões de série no iPhone, em que o exercício adicionado na hora continua com os valores de sempre |
| E24 | 2026-12-24 | `dccfbd3a4` | Local (JVM, Gradle) | passou | [PR 561](https://github.com/titsch-guilherme/my-family-pal/pull/561), com a mesma execução de treino desta branch; unit-jvm do 03 com 798 testes |
| E25 | 2026-12-24 | `a9e18c865` | Local (Vitest) | passou | [PR 598](https://github.com/titsch-guilherme/my-family-pal/pull/598); workouts 327 |
| E26 | 2026-12-24 | `e78e94d5b` | Local Linux (nuvem): Vitest (serviço: command-side 279, query-side 148; web-app: workouts 380, goals 119, ui-web 133; api-agente 606), teclado e 73 capturas no Chromium (as capturas em `f4604019a`, sem mudança no web depois) | passou | PR my-family-pal#516 |
| E27 | 2026-12-24 | `7c85a85ac` | Local (Vitest) | passou | [PR 650](https://github.com/titsch-guilherme/my-family-pal/pull/650), já com a main; workouts 388; troca entre repetição e tempo (`DIV-1584`) |
| E28 | 2026-12-25 | `8b25080ea` | Local (Vitest e capturas do web, nuvem) | passou | PR titsch-guilherme/my-family-pal#765; deslizar para a direita não sai mais da execução (DIV-2015): workouts 406, ui-web 135, teclado 16 |
| E29 | 2026-12-26 | `e2c1df03e2` | Local (Vitest) | passou | código da `main`, que este PR de documentos não muda: servico-saude 302 e 179, web-app workouts 411, api-agente `workout.test.ts` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04 | — | E2 |
| V2 | 2026-12-16 | Tela `saude-e-exercicios/ExecucaoTreino` d6f14731→c76bdd42 | C01, C02, C03, C04 | — | E4 |
| V3 | 2026-12-17 | só web: RF `RF-SAU-EXECUCAO-005` bba4fbf0→915f8b12; Cenário `Pular exercício` 8e6bf54a→a52fe29a; Cenário `Deslizar entre exercícios` novo; Cenário `Exercício com registro e não concluído` novo; Cenário `Mudar o superset na sessão` novo; Cenário `Ver o detalhe do exercício` novo; RN `RN-SAU-EXECUCAO-006` 2e982da6→7d9bb3ea; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` 9cb2d868→fb45a089; Tela `saude-e-exercicios/ExecucaoTreino` c76bdd42→a8eae146; Componente `RestTimer` 14d6d037→863e1849; Componente `SetRow` 9b27b89f→7ca14cad; Componente `StepProgress` 84ba4408→31f51219; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` b75e6d90→7c5fc2e9 | C01, C02, C03, C04, C05, C06, C07, C08 | — | E9 |
| V4 | 2026-12-17 | só web: RF `RF-SAU-EXECUCAO-005` falta em and, ios, sau; Cenário `Pular exercício` falta em and, ios, sau; Cenário `Deslizar entre exercícios` falta em and, ios, sau; Cenário `Exercício com registro e não concluído` falta em and, ios, sau; Cenário `Mudar o superset na sessão` falta em and, ios, sau; Cenário `Ver o detalhe do exercício` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-006` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `NavigationRail` 4feab192→6018bfc4; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` d93df143→3bc0c698; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08 | — | E10 |
| V5 | 2026-12-17 | só web: RF `RF-SAU-EXECUCAO-005` falta em and, ios, sau; Cenário `Pular exercício` falta em and, ios, sau; Cenário `Deslizar entre exercícios` falta em and, ios, sau; Cenário `Exercício com registro e não concluído` falta em and, ios, sau; Cenário `Mudar o superset na sessão` falta em and, ios, sau; Cenário `Ver o detalhe do exercício` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-006` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` a8eae146→312d0c84; Componente `NavigationRail` falta em and, ios; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08 | — | E12 |
| V6 | 2026-12-17 | só and: RF `RF-SAU-EXECUCAO-005` falta em and, ios, sau; Cenário `Pular exercício` falta em and, ios, sau; Cenário `Deslizar entre exercícios` falta em and, ios, sau; Cenário `Exercício com registro e não concluído` falta em and, ios, sau; Cenário `Mudar o superset na sessão` falta em and, ios, sau; Cenário `Ver o detalhe do exercício` falta em and, ios, sau; RN `RN-SAU-EXECUCAO-006` falta em and, ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `RestTimer` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios; Componente `StepProgress` falta em and, ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08 | — | E14 |
| V7 | 2026-12-19 | só ios: RF `RF-SAU-EXECUCAO-005` falta em ios, sau; Cenário `Pular exercício` falta em ios, sau; Cenário `Deslizar entre exercícios` falta em ios, sau; Cenário `Exercício com registro e não concluído` falta em ios, sau; Cenário `Mudar o superset na sessão` falta em ios, sau; Cenário `Ver o detalhe do exercício` falta em ios, sau; RN `RN-SAU-EXECUCAO-006` falta em ios, sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em ios, sau; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios; Componente `NavigationRail` falta em ios; Componente `RestTimer` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `StepProgress` falta em ios; Fluxo `saude-e-exercicios/02-fazer-treino-guiado` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08 | — | E17 |
| V8 | 2026-12-19 | só sau: RF `RF-SAU-EXECUCAO-005` falta em sau; Cenário `Pular exercício` falta em sau; Cenário `Deslizar entre exercícios` falta em sau; Cenário `Exercício com registro e não concluído` falta em sau; Cenário `Mudar o superset na sessão` falta em sau; Cenário `Ver o detalhe do exercício` falta em sau; RN `RN-SAU-EXECUCAO-006` falta em sau; Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em sau | C01, C02, C03, C04 | C05: acontece no aparelho, o serviço não tem caso; C06: acontece no aparelho, o serviço não tem caso; C07: acontece no aparelho, o serviço não tem caso; C08: acontece no aparelho, o serviço não tem caso | E18 |
| V9 | 2026-12-20 | só ios: Tela `saude-e-exercicios/ExecucaoTreino` 312d0c84→287139c1; Componente `Chip` e8dd6477→7b4bc821 | C01, C02, C03, C04, C05, C06, C07, C08 | — | E19 |
| V10 | 2026-12-20 | só web: Tela `saude-e-exercicios/ExecucaoTreino` falta em and, web; Componente `Chip` falta em and, web | C01, C02, C03, C04, C05, C06, C07, C08 | — | E20 |
| V11 | 2026-12-23 | só and: Tela `saude-e-exercicios/ExecucaoTreino` falta em and; Componente `Chip` falta em and | C01, C02, C03, C04, C05, C06, C07, C08 | — | E21 |
| V12 | 2026-12-24 | só ios: Tela `saude-e-exercicios/ExecucaoTreino` 287139c1→ab4aadcd; Componente `SetTimer` novo | C01, C02, C03, C04, C05, C06, C07, C08 | — | E23 |
| V13 | 2026-12-24 | só and: Tela `saude-e-exercicios/ExecucaoTreino` falta em and, web; Componente `SetTimer` falta em and, web | C01, C02, C03, C04, C05, C06, C07, C08 | — | E24 |
| V14 | 2026-12-24 | só web: Tela `saude-e-exercicios/ExecucaoTreino` falta em web; Componente `SetTimer` falta em web | C01, C02, C03, C04, C05, C06, C07, C08 | — | E25 |
| V15 | 2026-12-24 | só web: Tela `saude-e-exercicios/ExecucaoTreino` ab4aadcd→ba7ab227 | — | C01: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C02: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C03: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C04: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C05: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C06: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C07: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C08: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código | E25 |
| V16 | 2026-12-24 | só and: Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios | — | C01: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C02: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C03: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C04: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C05: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C06: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C07: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C08: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código | E24 |
| V17 | 2026-12-24 | só ios: Tela `saude-e-exercicios/ExecucaoTreino` falta em ios | — | C01: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C02: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C03: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C04: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C05: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C06: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C07: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código; C08: a tela só mudou em estados corrigidos para o que os apps já fazem (DEC-1020), sem mudança de código | E23 |
| V18 | 2026-12-24 | só agente, sau, web: Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` fb45a089→dd2b310f | C01, C02, C03, C04, C05, C06, C07, C08 | — | E26 |
| V19 | 2026-12-24 | só and: Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em and, ios | — | C01: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C02: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C03: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C04: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C05: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C06: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C07: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C08: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma | E24 |
| V20 | 2026-12-24 | só ios: Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` falta em ios | — | C01: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C02: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C03: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C04: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C05: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C06: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C07: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C08: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma | E23 |
| V21 | 2026-12-26 | só agente, sau, web: Cenário `Trocar com séries já feitas` novo; Cenário `Trocar com todas as séries feitas` novo; Cenário `Voltar ao exercício trocado` novo; Cenário `Exercício trocado que ficou na sessão` novo; RN `RN-SAU-EXECUCAO-006` 7d9bb3ea→39b6ba43; Tela `saude-e-exercicios/ExecucaoTreino` ba7ab227→bf699a3a | C01, C02, C03, C04, C05, C06, C07, C08 | C09: pendente, regra nova, ainda sem código (DIV-1584); C10: pendente, regra nova, ainda sem código (DIV-1584); C11: pendente, regra nova, ainda sem código (DIV-1584); C12: pendente, regra nova, ainda sem código (DIV-1584) | E29 |
| V22 | 2026-12-26 | só and: Cenário `Trocar com séries já feitas` falta em and, ios; Cenário `Trocar com todas as séries feitas` falta em and, ios; Cenário `Voltar ao exercício trocado` falta em and, ios; Cenário `Exercício trocado que ficou na sessão` falta em and, ios; RN `RN-SAU-EXECUCAO-006` falta em and, ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em and, ios | — | C01: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12, pendentes) e a tela só o ícone e a linha do exercício por tempo; C02: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12, pendentes) e a tela só o ícone e a linha do exercício por tempo; C03: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12, pendentes) e a tela só o ícone e a linha do exercício por tempo; C04: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12, pendentes) e a tela só o ícone e a linha do exercício por tempo; C05: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12, pendentes) e a tela só o ícone e a linha do exercício por tempo; C06: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12, pendentes) e a tela só o ícone e a linha do exercício por tempo; C07: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12, pendentes) e a tela só o ícone e a linha do exercício por tempo; C08: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12, pendentes) e a tela só o ícone e a linha do exercício por tempo; C09: pendente, regra nova, ainda sem código (DIV-1584); C10: pendente, regra nova, ainda sem código (DIV-1584); C11: pendente, regra nova, ainda sem código (DIV-1584); C12: pendente, regra nova, ainda sem código (DIV-1584) | E29 |
| V23 | 2026-12-26 | só ios: Cenário `Trocar com séries já feitas` falta em ios; Cenário `Trocar com todas as séries feitas` falta em ios; Cenário `Voltar ao exercício trocado` falta em ios; Cenário `Exercício trocado que ficou na sessão` falta em ios; RN `RN-SAU-EXECUCAO-006` falta em ios; Tela `saude-e-exercicios/ExecucaoTreino` falta em ios | — | C01: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12, pendentes) e a tela só o ícone e a linha do exercício por tempo; C02: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12, pendentes) e a tela só o ícone e a linha do exercício por tempo; C03: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12, pendentes) e a tela só o ícone e a linha do exercício por tempo; C04: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12, pendentes) e a tela só o ícone e a linha do exercício por tempo; C05: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12, pendentes) e a tela só o ícone e a linha do exercício por tempo; C06: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12, pendentes) e a tela só o ícone e a linha do exercício por tempo; C07: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12, pendentes) e a tela só o ícone e a linha do exercício por tempo; C08: o cenário não mudou, nem o código deste app, a regra ganha só a troca com séries feitas (C09 a C12, pendentes) e a tela só o ícone e a linha do exercício por tempo; C09: pendente, regra nova, ainda sem código (DIV-1584); C10: pendente, regra nova, ainda sem código (DIV-1584); C11: pendente, regra nova, ainda sem código (DIV-1584); C12: pendente, regra nova, ainda sem código (DIV-1584) | E29 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
