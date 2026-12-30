---
id: VAL-RF-SAU-EXECUCAO-012
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: []
rf: RF-SAU-EXECUCAO-012
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-30
---

# Validação — RF-SAU-EXECUCAO-012 Indicação de aumentar, manter ou diminuir a carga

Requisito: [RF-SAU-EXECUCAO-012](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-012--indicação-de-aumentar-manter-ou-diminuir-a-carga) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-012](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-012` | `8727fdab5409fc1a` | E9 |
| Cenário | `Aumentar` | `5a3a5bee6eaf1a7d` | E9 |
| Cenário | `Diminuir` | `8e72ad3c3e986be0` | E9 |
| Cenário | `Manter` | `13b1306fbbc67cbb` | E9 |
| Cenário | `Histórico insuficiente` | `73abb9408956f914` | E9 |
| Cenário | `A sugestão não muda a carga` | `8b393e4b30b26f53` | E9 |
| RN | `RN-SAU-EXECUCAO-015` | `6dadf5a7a15fcc60` | E9 |
| Contrato | `codigo/contratos/health/queries/GetExerciseHistory.v1.json` | `e44dd000b30822d7` | E9 |
| Tela | `saude-e-exercicios/ExecucaoTreino` | `25a2722492bbdc34` | E9 |
| Componente | `Banner` | `ccded58ba9b878c6` | E9 |
| Componente | `Button` | `14619664fcc3d575` | E9 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E9 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E9 |
| Componente | `IconButton` | `9f61e15a74322502` | E9 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E9 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E9 |
| Componente | `RestTimer` | `863e1849bde4e57a` | E9 |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E9 |
| Componente | `SetTimer` | `d827be00628b4d1f` | E9 |
| Componente | `Sheet` | `3bc0c698c67722db` | E9 |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E9 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E9 |
| Fluxo | `saude-e-exercicios/02-fazer-treino-guiado` | `7c5fc2e98682dd63` | E9 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-012` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Aumentar | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C02 Diminuir | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C03 Manter | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C04 Histórico insuficiente | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C05 A sugestão não muda a carga | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C01 Aumentar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-012.test.tsx` | Local (Vitest) | E9 | passou |
| C04 Histórico insuficiente | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-012.test.tsx` | Local (Vitest) | E9 | passou |
| C05 A sugestão não muda a carga | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-012.test.tsx` | Local (Vitest) | E9 | passou |
| C05 A sugestão não muda a carga | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao012Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C01 Aumentar | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/session-rules.test.ts` | Local (Vitest) | E9 | passou |
| C01 Aumentar | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao012Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C01 Aumentar | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao012Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C02 Diminuir | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/session-rules.test.ts` | Local (Vitest) | E9 | passou |
| C02 Diminuir | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao012Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C03 Manter | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/session-rules.test.ts` | Local (Vitest) | E9 | passou |
| C03 Manter | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao012Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C04 Histórico insuficiente | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/session-rules.test.ts` | Local (Vitest) | E9 | passou |
| C04 Histórico insuficiente | ios | unitário (regras da sessão, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao012Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C04 Histórico insuficiente | ios | mockado (SessionModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao012Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C01 Aumentar | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionRulesUnitTest.kt` | Local (JVM, Gradle) | E10 | passou |
| C01 Aumentar | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E10 | passou |
| C02 Diminuir | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionRulesUnitTest.kt` | Local (JVM, Gradle) | E10 | passou |
| C03 Manter | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionRulesUnitTest.kt` | Local (JVM, Gradle) | E10 | passou |
| C04 Histórico insuficiente | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionRulesUnitTest.kt` | Local (JVM, Gradle) | E10 | passou |
| C04 Histórico insuficiente | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E10 | passou |
| C05 A sugestão não muda a carga | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E10 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-17 | `59386656a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E2 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E3 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E4 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E5 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E6 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E7 | 2026-12-19 | `f1997beb8` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E8 | 2026-12-23 | `51b781613` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E9 | 2026-12-30 | `610699a451` | Local (Vitest e capturas no Chromium) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: web-app: workouts 506, goals 180, ui-web 138, sem falha; capturas refeitas em `2cde7b2646`, em 97% ou mais; o código dessas telas não mudou até `610699a451` |
| E10 | 2026-12-30 | `610699a451` | Local (JVM, Gradle e capturas Roborazzi) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-android: 1.219 testes, sem falha; capturas refeitas no PR 1008 |
| E11 | 2026-12-30 | `610699a451` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-ios: Core 197, Workouts 623, Goals 204 e capturas do 03 138 testes, sem falha; capturas refeitas neste PR |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-30 | validação inicial | C01, C02, C03, C04, C05 | — | E9 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
