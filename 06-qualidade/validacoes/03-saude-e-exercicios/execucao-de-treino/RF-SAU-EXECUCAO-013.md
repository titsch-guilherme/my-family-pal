---
id: VAL-RF-SAU-EXECUCAO-013
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: []
rf: RF-SAU-EXECUCAO-013
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-30
---

# Validação — RF-SAU-EXECUCAO-013 Carga na unidade do usuário

Requisito: [RF-SAU-EXECUCAO-013](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-013--carga-na-unidade-do-usuário) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-013](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-013` | `2977c1beec0a02fa` | E10 |
| Cenário | `Carga sugerida em libras` | `99600d7d3f7af389` | E10 |
| Cenário | `Registrar em libras` | `f72d9df9ab8f0df7` | E10 |
| Cenário | `Botões de passo em libras` | `9b279f960f1a4015` | E10 |
| Cenário | `Alvo do treino em libras` | `e552fbb939403ee1` | E10 |
| Cenário | `Volume e recordes em libras` | `471be6f94f40490e` | E10 |
| Cenário | `Treino de outro membro na unidade de quem vê` | `65c31527276a9c39` | E10 |
| RN | `RN-SAU-EXECUCAO-016` | `6139a6a01b8b1557` | E10 |
| Tela | `saude-e-exercicios/BibliotecaExercicios` | `055145cdb1055049` | E10 |
| Tela | `saude-e-exercicios/ExecucaoTreino` | `25a2722492bbdc34` | E10 |
| Tela | `saude-e-exercicios/ResumoTreino` | `3cdc9d509be9fcc2` | E10 |
| Tela | `saude-e-exercicios/TreinosPlano` | `7ef133d312f366b2` | E10 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E10 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E10 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E10 |
| Componente | `Banner` | `ccded58ba9b878c6` | E10 |
| Componente | `Button` | `14619664fcc3d575` | E10 |
| Componente | `Card` | `45548f5420e11dbb` | E10 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E10 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E10 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E10 |
| Componente | `Field` | `d52ff7b13a7cc200` | E10 |
| Componente | `IconButton` | `9f61e15a74322502` | E10 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E10 |
| Componente | `MuscleMap` | `e811b723aa42df93` | E10 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E10 |
| Componente | `RestTimer` | `863e1849bde4e57a` | E10 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E10 |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E10 |
| Componente | `SetTimer` | `d827be00628b4d1f` | E10 |
| Componente | `Sheet` | `3bc0c698c67722db` | E10 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E10 |
| Componente | `StatGroup` | `cc5cce7564c42049` | E10 |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E10 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E10 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E10 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-013` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Carga sugerida em libras | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExecucao013Test.kt` | Local (JVM, Gradle) | E11 | passou |
| C01 Carga sugerida em libras | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao013Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C01 Carga sugerida em libras | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-013.test.tsx` | Local (Vitest) | E10 | passou |
| C02 Registrar em libras | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExecucao013Test.kt` | Local (JVM, Gradle) | E11 | passou |
| C02 Registrar em libras | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao013Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C02 Registrar em libras | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-013.test.tsx` | Local (Vitest) | E10 | passou |
| C03 Botões de passo em libras | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExecucao013Test.kt` | Local (JVM, Gradle) | E11 | passou |
| C03 Botões de passo em libras | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao013Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C03 Botões de passo em libras | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-013.test.tsx` | Local (Vitest) | E10 | passou |
| C04 Alvo do treino em libras | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExecucao013Test.kt` | Local (JVM, Gradle) | E11 | passou |
| C04 Alvo do treino em libras | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao013Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C04 Alvo do treino em libras | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-013.test.tsx` | Local (Vitest) | E10 | passou |
| C05 Volume e recordes em libras | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExecucao013Test.kt` | Local (JVM, Gradle) | E11 | passou |
| C05 Volume e recordes em libras | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao013Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C05 Volume e recordes em libras | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-013.test.tsx` | Local (Vitest) | E10 | passou |
| C06 Treino de outro membro na unidade de quem vê | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao013ScreenTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C06 Treino de outro membro na unidade de quem vê | ios | mockado | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao013Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C06 Treino de outro membro na unidade de quem vê | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-013.test.tsx` | Local (Vitest) | E10 | passou |
| C01 Carga sugerida em libras | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao013ScreenTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C02 Registrar em libras | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao013ScreenTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C03 Botões de passo em libras | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao013ScreenTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C04 Alvo do treino em libras | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao013ScreenTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C05 Volume e recordes em libras | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfSauExecucao013ScreenTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C01 Carga sugerida em libras | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-013-unidades.test.ts` | Local (Vitest) | E10 | passou |
| C02 Registrar em libras | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-013-unidades.test.ts` | Local (Vitest) | E10 | passou |
| C03 Botões de passo em libras | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-013-unidades.test.ts` | Local (Vitest) | E10 | passou |
| C04 Alvo do treino em libras | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-013-unidades.test.ts` | Local (Vitest) | E10 | passou |
| C05 Volume e recordes em libras | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-013-unidades.test.ts` | Local (Vitest) | E10 | passou |
| C04 Alvo do treino em libras | ios | mockado (casos de uso + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao013Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C01 Carga sugerida em libras | ios | mockado (SessionModel e SummaryModel + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao013Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C02 Registrar em libras | ios | mockado (SessionModel e SummaryModel + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao013Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C03 Botões de passo em libras | ios | mockado (SessionModel e SummaryModel + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao013Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C05 Volume e recordes em libras | ios | mockado (SessionModel e SummaryModel + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao013Tests.swift` | Local (swift test, macOS) | E12 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-19 | `5cd996321` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#375 |
| E2 | 2026-12-19 | `39aa33f38` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#375 |
| E3 | 2026-12-20 | `4878eda03` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E4 | 2026-12-23 | `51b781613` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#384 |
| E5 | 2026-12-23 | `1cd9593a3` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#444 |
| E6 | 2026-12-23 | `1cd9593a3` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#444 |
| E7 | 2026-12-23 | `2e832ef29` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#444 |
| E8 | 2026-12-24 | `bde4bf257` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#444; depois da main: workouts 346, command-side 268, query-side 143 |
| E9 | 2026-12-25 | `51a8c5bc` | Local (Vitest e capturas do web, nuvem) | passou | PR titsch-guilherme/my-family-pal#750; carga digitada antes de a unidade chegar (DIV-2001): workouts 406, ui-web 135, teclado 16 |
| E10 | 2026-12-30 | `610699a451` | Local (Vitest e capturas no Chromium) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: web-app: workouts 506, goals 180, ui-web 138, sem falha; capturas refeitas em `2cde7b2646`, em 97% ou mais; o código dessas telas não mudou até `610699a451` |
| E11 | 2026-12-30 | `610699a451` | Local (JVM, Gradle e capturas Roborazzi) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-android: 1.219 testes, sem falha; capturas refeitas no PR 1008 |
| E12 | 2026-12-30 | `610699a451` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-ios: Core 197, Workouts 623, Goals 204 e capturas do 03 138 testes, sem falha; capturas refeitas neste PR |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-30 | validação inicial | C01, C02, C03, C04, C05, C06 | — | E10 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
