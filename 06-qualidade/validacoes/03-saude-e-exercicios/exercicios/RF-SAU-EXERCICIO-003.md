---
id: VAL-RF-SAU-EXERCICIO-003
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app]
rf: RF-SAU-EXERCICIO-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-30
---

# Validação — RF-SAU-EXERCICIO-003 Criar exercício personalizado da família

Requisito: [RF-SAU-EXERCICIO-003](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario/README.md#rf-sau-exercicio-003--criar-exercício-personalizado-da-família) · capacidade `exercicios` · matriz: [RF-SAU-EXERCICIO-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXERCICIO-003` | `2047fd84120840a2` | E10 |
| Cenário | `Criar` | `98dcb7b7ca98c6f4` | E2 |
| Cenário | `Campos mínimos` | `deda0c591ce1f2da` | E2 |
| Cenário | `Sem grupo muscular` | `2e2ca89f59dc0315` | E2 |
| Cenário | `Atalho na busca (pedido de 2026-12-15, EXR-02)` | `bd6b9eeba099646f` | E3 |
| Cenário | `Exercício por tempo (proposta, 2026-12-24)` | `32647dea4798def9` | E10 |
| RN | `RN-SAU-EXERCICIO-002` | `9395e459b6e348e3` | E10 |
| RN | `RN-SAU-EXERCICIO-003` | `5f598b980bc66eed` | E2 |
| RN | `RN-SAU-EXERCICIO-010` | `5bde15160549fcab` | E10 |
| Contrato | `codigo/contratos/health/commands/CreateCustomExercise.v1.json` | `b6433244ae05df1d` | E3 |
| Contrato | `codigo/contratos/health/events/CustomExerciseCreated.v1.json` | `cf2f43ae2a6d74a6` | E2 |
| Tela | `saude-e-exercicios/BibliotecaExercicios` | `055145cdb1055049` | E20 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E3 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `45548f5420e11dbb` | E3 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E3 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E3 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `MuscleMap` | `e811b723aa42df93` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E3 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 |
| Componente | `Sheet` | `3bc0c698c67722db` | E3 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |
| Fluxo | `saude-e-exercicios/01-montar-plano` | `4255142c4160cce7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXERCICIO-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Criar | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E20 | passou |
| C01 Criar | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio003Test.kt` | Local (JVM, Gradle) | E21 | passou |
| C01 Criar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-003.test.tsx` | Local (Vitest) | E20 | passou |
| C02 Campos mínimos | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E20 | passou |
| C02 Campos mínimos | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio003Test.kt` | Local (JVM, Gradle) | E21 | passou |
| C02 Campos mínimos | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-003.test.tsx` | Local (Vitest) | E20 | passou |
| C03 Sem grupo muscular | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E20 | passou |
| C03 Sem grupo muscular | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio003Test.kt` | Local (JVM, Gradle) | E21 | passou |
| C03 Sem grupo muscular | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-003.test.tsx` | Local (Vitest) | E20 | passou |
| C01 Criar | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio003Tests.swift` | Local (swift test, macOS) | E18 | passou |
| C01 Criar | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio001ScreenTests.swift` | Local (swift test, macOS) | E18 | passou |
| C01 Criar | ios | screenshot (swift-snapshot-testing, simulador) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (simulador iOS) | E18 | passou |
| C02 Campos mínimos | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio003Tests.swift` | Local (swift test, macOS) | E18 | passou |
| C02 Campos mínimos | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio001ScreenTests.swift` | Local (swift test, macOS) | E18 | passou |
| C03 Sem grupo muscular | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio003Tests.swift` | Local (swift test, macOS) | E18 | passou |
| C03 Sem grupo muscular | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio001ScreenTests.swift` | Local (swift test, macOS) | E18 | passou |
| C03 Sem grupo muscular | ios | screenshot (swift-snapshot-testing, simulador) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (simulador iOS) | E18 | passou |
| C01 Criar | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/ExerciseScreenTest.kt` | Local (JVM, Gradle) | E21 | passou |
| C02 Campos mínimos | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/ExerciseScreenTest.kt` | Local (JVM, Gradle) | E21 | passou |
| C03 Sem grupo muscular | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/ExerciseScreenTest.kt` | Local (JVM, Gradle) | E21 | passou |
| C03 Sem grupo muscular | and | mockado (Compose + Robolectric, dados em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SummaryScreenTest.kt` | Local (JVM, Gradle) | E21 | passou |
| C03 Sem grupo muscular | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Roborazzi) | E21 | passou |
| C04 Atalho na busca (pedido de 2026-12-15, EXR-02) | sau | N/A | N/A — sem camada do serviço na tabela de casos: é só da tela | — | — | — |
| C04 Atalho na busca (pedido de 2026-12-15, EXR-02) | and | mockado (Compose + Robolectric, dados em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio001ScreenTest.kt` | Local (JVM, Gradle) | E21 | passou |
| C04 Atalho na busca (pedido de 2026-12-15, EXR-02) | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Roborazzi) | E21 | passou |
| C04 Atalho na busca (pedido de 2026-12-15, EXR-02) | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-003.test.tsx` | Local (Vitest) | E20 | passou |
| C04 Atalho na busca (pedido de 2026-12-15, EXR-02) | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E20 | passou |
| C04 Atalho na busca (pedido de 2026-12-15, EXR-02) | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio001ScreenTests.swift` | Local (swift test, macOS) | E18 | passou |
| C04 Atalho na busca (pedido de 2026-12-15, EXR-02) | ios | screenshot (swift-snapshot-testing, simulador) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (simulador iOS) | E18 | passou |
| C05 Exercício por tempo (proposta, 2026-12-24) | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E20 | passou |
| C05 Exercício por tempo (proposta, 2026-12-24) | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-003.test.tsx` | Local (Vitest) | E20 | passou |
| C05 Exercício por tempo (proposta, 2026-12-24) | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio003Tests.swift` | Local (swift test, macOS) | E18 | passou |
| C05 Exercício por tempo (proposta, 2026-12-24) | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio001ScreenTests.swift` | Local (swift test, macOS) | E18 | passou |
| C05 Exercício por tempo (proposta, 2026-12-24) | ios | screenshot (swift-snapshot-testing, simulador) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (simulador iOS) | E18 | passou |
| C01 Criar | agente | unidade | `codigo/servicos/api-agente/tests/conversations/workouts.test.ts` | Local (Vitest) | E13 | passou |
| C05 Exercício por tempo (proposta, 2026-12-24) | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E20 | passou |
| C05 Exercício por tempo (proposta, 2026-12-24) | agente | unidade | `codigo/servicos/api-agente/tests/conversations/workouts.test.ts` | Local (Vitest) | E13 | passou |
| C05 Exercício por tempo (proposta, 2026-12-24) | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio003Test.kt` | Local (JVM, Gradle) | E21 | passou |
| C05 Exercício por tempo (proposta, 2026-12-24) | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/ExerciseScreenTest.kt` | Local (JVM, Gradle) | E21 | passou |
| C05 Exercício por tempo (proposta, 2026-12-24) | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (JVM, Gradle) | E21 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-16 | `6cea1580` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois da aprovação da r22 e do merge da main. Suítes: serviço 207+89, web-app 150+101+61, Android 436 JVM (200 capturas Roborazzi), iOS 86+145+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E4 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E5 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E6 | 2026-12-17 | `a290e7dd1` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E7 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E8 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E9 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E10 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E11 | 2026-12-23 | `67d4207ed` | Local Linux (nuvem): Vitest (serviço: command-side 241, query-side 100; web-app: workouts 285, goals 115, ui-web 92), teclado e capturas no Chromium | passou | branch `claude/biblioteca-de-exercicios` (EXR-01 e EXR-02 no web); PR a abrir |
| E12 | 2026-12-24 | `bceb79991` | Local (JVM, Gradle; Roborazzi) | passou | [PR 547](https://github.com/titsch-guilherme/my-family-pal/pull/547); unit-jvm do 03: 791; telas da busca, dos filtros, da troca e da busca vazia de 96,7% a 99,3% do protótipo |
| E13 | 2026-12-24 | `e78e94d5b` | Local Linux (nuvem): Vitest (serviço: command-side 279, query-side 148; web-app: workouts 380, goals 119, ui-web 133; api-agente 606), teclado e 73 capturas no Chromium (as capturas em `f4604019a`, sem mudança no web depois) | passou | PR my-family-pal#516 |
| E14 | 2026-12-26 | `e2c1df03e` | Local (swift test, macOS) | passou | [PR 802](https://github.com/titsch-guilherme/my-family-pal/pull/802), `main` em `e2c1df03e`: Workouts 267, Goals 105 |
| E15 | 2026-12-26 | `6dec92556` | Local Linux (nuvem): JVM (Gradle, Roborazzi) e Vitest | passou | [PR 816](https://github.com/titsch-guilherme/my-family-pal/pull/816); app-android unit-jvm 882; servico-saude 302+179, web-app workouts 411, goals 128 |
| E16 | 2026-12-26 | `a44c6e28cf` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | PR titsch-guilherme/my-family-pal#852: app-android unit-jvm 1055 (03), 0 falhas; nada vem escolhido em "Como registrar" e os campos que faltam são destacados (DIV-2149); 198 capturas refeitas, todas ≥ 95% |
| E17 | 2026-12-26 | `fc7ffb407` | Local (swift test, macOS; capturas no simulador iPhone 18 Pro Max) | passou | [PR 850](https://github.com/titsch-guilherme/my-family-pal/pull/850); app-ios workouts 278, snapshots 94, core 131, goals 105 |
| E18 | 2026-12-28 | `ffd3225ee2` | Local (swift test, macOS e simulador) | passou | PR titsch-guilherme/my-family-pal#933, com a r41 do PR 955: Core 176, Workouts 608 e Goals 201; no simulador, 138 testes de tela do 03 e 35 do Core. Nenhuma falha |
| E19 | 2026-12-28 | `cc986b4cc5` | CI ci-app-android (JVM, na `main`) | passou | [run 52204035401](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52204035401); o PR 933 não muda o Android. Local, em `86df9ba54b` (PR 960, com a main e o 933): 03 unit-jvm 1195/0 e 136 capturas de ExecucaoTreino e TreinosPlano contra os protótipos atuais, mínimo de 95,1% |
| E20 | 2026-12-28 | `56fcabdd43` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#957; web e serviço depois da r41 (DIV-2117, DIV-2187): workouts 505, goals 176, ui-web 135, command-side 329, query-side 184 |
| E21 | 2026-12-30 | `610699a451` | Local (JVM, Gradle; Roborazzi) | passou | PR titsch-guilherme/my-family-pal#1008, na nuvem: 03 unit-jvm 1219, nenhuma falha; o resumo de um treino com um exercício sem grupo muscular mostra o exercício na lista e não acende o mapa por ele |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-16 | Tela `saude-e-exercicios/BibliotecaExercicios` 2d2bab5f→05b121d4 | C01, C02, C03 | — | E3 |
| V3 | 2026-12-17 | só web: Tela `saude-e-exercicios/BibliotecaExercicios` 05b121d4→e66aab34; Componente `Checkbox` novo | C01, C02, C03 | — | E4 |
| V4 | 2026-12-17 | só web: Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Componente `ActionDock` 8b6041c4→d67f7589; Componente `Checkbox` falta em and, ios; Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03 | — | E5 |
| V5 | 2026-12-17 | só web: Tela `saude-e-exercicios/BibliotecaExercicios` e66aab34→17035746; Componente `ActionDock` falta em and, ios; Componente `Checkbox` falta em and, ios; Componente `NavigationRail` falta em and, ios | C01, C02, C03 | — | E6 |
| V6 | 2026-12-17 | só web: Tela `saude-e-exercicios/BibliotecaExercicios` 17035746→6186bb39; Componente `ActionDock` falta em and, ios; Componente `Checkbox` falta em and, ios; Componente `NavigationRail` falta em and, ios | C01, C02, C03 | — | E7 |
| V7 | 2026-12-17 | só and: Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `Checkbox` falta em and, ios; Componente `NavigationRail` falta em and, ios | C01, C02, C03 | — | E9 |
| V8 | 2026-12-23 | só web: RF `RF-SAU-EXERCICIO-003` 4355936a→ff1d96d4; Cenário `Atalho na busca (pedido de 2026-12-15, EXR-02)` novo; RN `RN-SAU-EXERCICIO-002` a800938f→c626d49c; Tela `saude-e-exercicios/BibliotecaExercicios` 6186bb39→4daa60d8; Componente `ActionDock` falta em ios; Componente `Card` b0220584→45548f54; Componente `Checkbox` falta em ios; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `Sheet` novo | C01, C02, C03, C04 | — | E11 |
| V9 | 2026-12-23 | só sau: RF `RF-SAU-EXERCICIO-003` falta em and, ios, sau; Cenário `Atalho na busca (pedido de 2026-12-15, EXR-02)` falta em and, ios, sau; RN `RN-SAU-EXERCICIO-002` falta em and, ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Componente `ActionDock` falta em ios; Componente `Card` falta em and, ios; Componente `Checkbox` falta em ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `Sheet` falta em and, ios | C01, C02, C03 | C04: só da tela, sem camada do serviço | E11 |
| V10 | 2026-12-23 | só and: RF `RF-SAU-EXERCICIO-003` falta em and, ios; Cenário `Atalho na busca (pedido de 2026-12-15, EXR-02)` falta em and, ios; RN `RN-SAU-EXERCICIO-002` falta em and, ios; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Componente `ActionDock` falta em ios; Componente `Card` falta em and, ios; Componente `Checkbox` falta em ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `Sheet` falta em and, ios | — | C01: o cenário não mudou, e o código deste app também não, e a tela nova (filtros recolhidos) entra com o PR da plataforma; C02: o cenário não mudou, e o código deste app também não, e a tela nova (filtros recolhidos) entra com o PR da plataforma; C03: o cenário não mudou, e o código deste app também não, e a tela nova (filtros recolhidos) entra com o PR da plataforma; C04: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma | E10 |
| V11 | 2026-12-23 | só ios: RF `RF-SAU-EXERCICIO-003` falta em ios; Cenário `Atalho na busca (pedido de 2026-12-15, EXR-02)` falta em ios; RN `RN-SAU-EXERCICIO-002` falta em ios; Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios; Componente `ActionDock` falta em ios; Componente `Card` falta em ios; Componente `Checkbox` falta em ios; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `Sheet` falta em ios | — | C01: o cenário não mudou, e o código deste app também não, e a tela nova (filtros recolhidos) entra com o PR da plataforma; C02: o cenário não mudou, e o código deste app também não, e a tela nova (filtros recolhidos) entra com o PR da plataforma; C03: o cenário não mudou, e o código deste app também não, e a tela nova (filtros recolhidos) entra com o PR da plataforma; C04: cenário novo da r31 ainda sem código neste app, entra com o PR da plataforma | E3 |
| V12 | 2026-12-24 | só and: RF `RF-SAU-EXERCICIO-003` ff1d96d4→2047fd84; Cenário `Exercício por tempo (proposta, 2026-12-24)` novo; RN `RN-SAU-EXERCICIO-002` c626d49c→9395e459; RN `RN-SAU-EXERCICIO-010` novo; Tela `saude-e-exercicios/BibliotecaExercicios` 4daa60d8→74642d7f | C01, C02, C03, C04 | C05: cenário novo da r35, ainda sem código no Android (DEC-1326), e o teste entra no PR que o implementar | E12 |
| V13 | 2026-12-24 | só web: RF `RF-SAU-EXERCICIO-003` falta em ios, sau, web; Cenário `Exercício por tempo (proposta, 2026-12-24)` falta em ios, sau, web; RN `RN-SAU-EXERCICIO-002` falta em ios, sau, web; RN `RN-SAU-EXERCICIO-010` falta em ios, sau, web; Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios, web | — | C01: o cenário não mudou, nem o código deste componente, e o modo de tempo que a r35 acrescentou só vale para o C05; C02: o cenário não mudou, nem o código deste componente, e o modo de tempo que a r35 acrescentou só vale para o C05; C03: o cenário não mudou, nem o código deste componente, e o modo de tempo que a r35 acrescentou só vale para o C05; C04: o cenário não mudou, nem o código deste componente, e o modo de tempo que a r35 acrescentou só vale para o C05; C05: cenário novo da r35 ainda sem código neste componente, e o teste entra no PR que o implementar | E11 |
| V14 | 2026-12-24 | só sau: RF `RF-SAU-EXERCICIO-003` falta em ios, sau; Cenário `Exercício por tempo (proposta, 2026-12-24)` falta em ios, sau; RN `RN-SAU-EXERCICIO-002` falta em ios, sau; RN `RN-SAU-EXERCICIO-010` falta em ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios | — | C01: o cenário não mudou, nem o código deste componente, e o modo de tempo que a r35 acrescentou só vale para o C05; C02: o cenário não mudou, nem o código deste componente, e o modo de tempo que a r35 acrescentou só vale para o C05; C03: o cenário não mudou, nem o código deste componente, e o modo de tempo que a r35 acrescentou só vale para o C05; C04: o cenário não mudou, nem o código deste componente, e o modo de tempo que a r35 acrescentou só vale para o C05; C05: cenário novo da r35 ainda sem código neste componente, e o teste entra no PR que o implementar | E11 |
| V15 | 2026-12-24 | só ios: RF `RF-SAU-EXERCICIO-003` falta em ios; Cenário `Exercício por tempo (proposta, 2026-12-24)` falta em ios; RN `RN-SAU-EXERCICIO-002` falta em ios; RN `RN-SAU-EXERCICIO-010` falta em ios; Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios | — | C01: o cenário não mudou, nem o código deste componente, e o modo de tempo que a r35 acrescentou só vale para o C05; C02: o cenário não mudou, nem o código deste componente, e o modo de tempo que a r35 acrescentou só vale para o C05; C03: o cenário não mudou, nem o código deste componente, e o modo de tempo que a r35 acrescentou só vale para o C05; C04: cenário da r31 ainda sem código neste app, entra com o PR dos filtros do iPhone; C05: cenário novo da r35 ainda sem código neste componente, e o teste entra no PR que o implementar | E10 |
| V16 | 2026-12-24 | só agente, sau, web: Contrato `codigo/contratos/health/commands/CreateCustomExercise.v1.json` f1e4bf55→b6433244 | C01, C02, C03, C04, C05 | — | E13 |
| V17 | 2026-12-24 | só and: Contrato `codigo/contratos/health/commands/CreateCustomExercise.v1.json` falta em and, ios | — | C01: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C02: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C03: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C04: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C05: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma | E12 |
| V18 | 2026-12-24 | só ios: Contrato `codigo/contratos/health/commands/CreateCustomExercise.v1.json` falta em ios | — | C01: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C02: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C03: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C04: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C05: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma | E3 |
| V19 | 2026-12-27 | só ios: Tela `saude-e-exercicios/BibliotecaExercicios` 74642d7f→055145cd | C01, C02, C03, C04, C05 | — | E18 |
| V20 | 2026-12-27 | só and: Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, web | C01, C02, C03, C04, C05 | — | E19 |
| V21 | 2026-12-27 | só sau, web: Tela `saude-e-exercicios/BibliotecaExercicios` falta em web | C01, C02, C03, C04, C05 | — | E20 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
