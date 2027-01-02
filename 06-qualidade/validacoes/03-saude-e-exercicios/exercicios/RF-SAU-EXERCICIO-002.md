---
id: VAL-RF-SAU-EXERCICIO-002
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-EXERCICIO-002
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-SAU-EXERCICIO-002 Ver exercício

Requisito: [RF-SAU-EXERCICIO-002](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario/README.md#rf-sau-exercicio-002--ver-exercício) · capacidade `exercicios` · matriz: [RF-SAU-EXERCICIO-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-SAU-EXERCICIO-002` | `0c0136a57d87b05f` | E14 | — |
| Cenário | `Detalhe de um exercício base` | `0530697ad14ed288` | E2 | — |
| Cenário | `Atalho para o histórico` | `8702600e53e8ef90` | E2 | — |
| Cenário | `Como o tempo é contado (proposta, 2026-12-24)` | `efeb151cc1b58cf2` | E14 | — |
| RN | `RN-SAU-EXERCICIO-001` | `ff14aa9fd5757a97` | E2 | — |
| RN | `RN-SAU-EXERCICIO-002` | `9395e459b6e348e3` | E14 | — |
| RN | `RN-SAU-EXERCICIO-010` | `5bde15160549fcab` | E14 | — |
| Contrato | `codigo/contratos/health/queries/GetExercise.v1.json` | `2a82bee5fd2ea246` | E12 | — |
| Tela | `saude-e-exercicios/BibliotecaExercicios` | `e09ac947e40fcf4f` | E22 | ios, web |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E12 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 | — |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `Card` | `45548f5420e11dbb` | E12 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E12 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E13 | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E2 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 | — |
| Componente | `MuscleMap` | `e811b723aa42df93` | E2 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E12 | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E13 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 | — |
| Fluxo | `saude-e-exercicios/01-montar-plano` | `4255142c4160cce7` | E2 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXERCICIO-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Detalhe de um exercício base | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E16 | passou |
| C01 Detalhe de um exercício base | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio002Test.kt` | Local (JVM, Gradle) | E22 | passou |
| C01 Detalhe de um exercício base | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-002.test.tsx` | Local (Vitest) | E21 | passou |
| C02 Atalho para o histórico | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E16 | passou |
| C02 Atalho para o histórico | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio002Test.kt` | Local (JVM, Gradle) | E22 | passou |
| C02 Atalho para o histórico | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-002.test.tsx` | Local (Vitest) | E21 | passou |
| C01 Detalhe de um exercício base | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio002Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C02 Atalho para o histórico | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio002Tests.swift` | Local (swift test, macOS) | E20 | passou |
| C01 Detalhe de um exercício base | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/ExerciseScreenTest.kt` | Local (JVM, Gradle) | E22 | passou |
| C02 Atalho para o histórico | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/ExerciseScreenTest.kt` | Local (JVM, Gradle) | E22 | passou |
| C01 Detalhe de um exercício base | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio002ScreenTests.swift` | Local (swift test, macOS) | E20 | passou |
| C02 Atalho para o histórico | ios | mockado (ViewInspector, dados em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio002ScreenTests.swift` | Local (swift test, macOS) | E20 | passou |
| C02 Atalho para o histórico | agente | unidade | `codigo/servicos/api-agente/tests/conversations/workouts.test.ts` | Local (Vitest) | E16 | passou |
| C03 Como o tempo é contado (proposta, 2026-12-24) | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E16 | passou |
| C03 Como o tempo é contado (proposta, 2026-12-24) | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-002.test.tsx` | Local (Vitest) | E21 | passou |
| C03 Como o tempo é contado (proposta, 2026-12-24) | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/ExerciseScreenTest.kt` | Local (JVM, Gradle) | E22 | passou |
| C03 Como o tempo é contado (proposta, 2026-12-24) | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio002ScreenTests.swift` | Local (swift test, macOS) | E20 | passou |
| C01 Detalhe de um exercício base | and | mockado (cliente HTTP com respostas gravadas) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/LibraryFirstLoadTest.kt` | Local (JVM, Gradle) | E22 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-15 | `27fb4de4` | Local macOS: Vitest (contratos, serviço, web-app), Gradle JVM (Android) e swift test (iOS) | passou | [PR 246](https://github.com/titsch-guilherme/my-family-pal/pull/246): limites de `steps` no `GetExercise.v1` (30 passos de 1.500 caracteres). Suítes: contratos 404 (inclui `exercise-detail.test.ts`, que confere o catálogo inteiro nos dois idiomas), serviço 207+86, web-app treinos 146; Android e iOS só os testes deste RF |
| E4 | 2026-12-16 | `6cea1580` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois da aprovação da r22 e do merge da main. Suítes: serviço 207+89, web-app 150+101+61, Android 436 JVM (200 capturas Roborazzi), iOS 86+145+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E5 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E6 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E7 | 2026-12-17 | `a290e7dd1` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E8 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E9 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E10 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E11 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E12 | 2026-12-19 | `2ef660256` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots no simulador (iOS), Maestro e E2E contra dev (Android e iOS) | passou | PR titsch-guilherme/my-family-pal#356 |
| E13 | 2026-12-23 | `8134625b4` | Local Linux (nuvem): Vitest (contratos 500; serviço: command-side 246, query-side 103; web-app: workouts, goals, ui-web), teclado e capturas no Chromium | passou | branch `claude/video-do-exercicio` (TRE-14, vídeo do exercício no serviço e no web); PR a abrir |
| E14 | 2026-12-24 | `d8ebaf719` | Local Linux (nuvem): Vitest (contratos 596; serviço: command-side 259, query-side 122; web-app: workouts 314, goals 116, ui-web 117) e capturas no Chromium | passou | [PR 439](https://github.com/titsch-guilherme/my-family-pal/pull/439), com a `main` em `141fb32fa` |
| E15 | 2026-12-24 | `b573c3946` | Local Linux (nuvem): Vitest (api-agente) | passou | PR titsch-guilherme/my-family-pal#626 (teste do assistente, DEC-1030) |
| E16 | 2026-12-24 | `e78e94d5b` | Local Linux (nuvem): Vitest (serviço: command-side 279, query-side 148; web-app: workouts 380, goals 119, ui-web 133; api-agente 606), teclado e 73 capturas no Chromium (as capturas em `f4604019a`, sem mudança no web depois) | passou | PR my-family-pal#516 |
| E17 | 2026-12-27 | `b184c9fd3` | Local Linux (nuvem): Gradle JVM (Android, ExerciseScreenTest) | passou | branch `claude/como-o-tempo-e-contado-android`; PR a abrir depois do 894 |
| E18 | 2026-12-26 | `961d0fa405` | Local (swift test, macOS; capturas no simulador iPhone 18 Pro Max) | passou | [PR 911](https://github.com/titsch-guilherme/my-family-pal/pull/911), branch `claude/historico-e-recordes-ios`; app-ios workouts 300, goals 105, core 131, capturas 99 e 3 jornadas simuladas do Maestro |
| E19 | 2026-12-28 | `80cb33c56` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | [PR 960](https://github.com/titsch-guilherme/my-family-pal/pull/960) (`DIV-2309`: "Adicionar ao treino" só na escolha): app-android unit-jvm 1195 no 03 |
| E20 | 2026-12-28 | `ffd3225ee2` | Local (swift test, macOS e simulador) | passou | PR titsch-guilherme/my-family-pal#933, com a r41 do PR 955: Core 176, Workouts 608 e Goals 201; no simulador, 138 testes de tela do 03 e 35 do Core. Nenhuma falha. Rodada depois da mudança da tela (DIV-2117); registrada aqui no PR 960. A folha de filtros (EXERCICIO-001 C07) só tem captura no telefone; os outros tamanhos seguem na DIV-2117 |
| E21 | 2026-12-28 | `56fcabdd43` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#957; web e serviço depois da r41 (DIV-2117, DIV-2187): workouts 505, goals 176, ui-web 135; captura da folha de filtros refeita no Chromium (100%). Rodada depois da mudança da tela; registrada aqui no PR 960 |
| E22 | 2027-01-02 | `ae94d61dc1` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | [PR 1297](https://github.com/titsch-guilherme/my-family-pal/pull/1297) (`DIV-2933`); app-android unit-jvm do 03: 1614, sem falha; 18 capturas da biblioteca refeitas, de 97,0% a 99,5% do protótipo |
| E23 | 2027-01-02 | `5a78ea270b` | dev (Maestro, emulador Android) | passou | [PR 1297](https://github.com/titsch-guilherme/my-family-pal/pull/1297) (`DIV-2933`); jornadas 03/02, 43 e 48 contra dev e suíte Mock do 03 (2 fluxos), de primeira |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02 | — | E2 |
| V2 | 2026-12-15 | Contrato `codigo/contratos/health/queries/GetExercise.v1.json` d48bb75a→62013224 | C01, C02 | — | E3 |
| V3 | 2026-12-16 | Tela `saude-e-exercicios/BibliotecaExercicios` 2d2bab5f→05b121d4 | C01, C02 | — | E4 |
| V4 | 2026-12-17 | só web: Tela `saude-e-exercicios/BibliotecaExercicios` 05b121d4→e66aab34; Componente `Checkbox` novo | C01, C02 | — | E5 |
| V5 | 2026-12-17 | só web: Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Componente `ActionDock` 8b6041c4→d67f7589; Componente `Checkbox` falta em and, ios; Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02 | — | E6 |
| V6 | 2026-12-17 | só web: Tela `saude-e-exercicios/BibliotecaExercicios` e66aab34→17035746; Componente `ActionDock` falta em and, ios; Componente `Checkbox` falta em and, ios; Componente `NavigationRail` falta em and, ios | C01, C02 | — | E7 |
| V7 | 2026-12-17 | só web: Tela `saude-e-exercicios/BibliotecaExercicios` 17035746→6186bb39; Componente `ActionDock` falta em and, ios; Componente `Checkbox` falta em and, ios; Componente `NavigationRail` falta em and, ios | C01, C02 | — | E8 |
| V8 | 2026-12-17 | só and: Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `Checkbox` falta em and, ios; Componente `NavigationRail` falta em and, ios | C01, C02 | — | E10 |
| V9 | 2026-12-18 | só and, ios, sau, web: RN `RN-SAU-EXERCICIO-002` a800938f→c626d49c; Tela `saude-e-exercicios/BibliotecaExercicios` 6186bb39→e447aa18; Componente `ActionDock` falta em ios; Componente `Card` b0220584→45548f54; Componente `Checkbox` falta em ios; Componente `NavigationRail` falta em ios | C01, C02 | — | E12 |
| V10 | 2026-12-23 | só sau, web: Contrato `codigo/contratos/health/queries/GetExercise.v1.json` 62013224→198b3c57; Tela `saude-e-exercicios/BibliotecaExercicios` e447aa18→4daa60d8; Componente `Chip` e8dd6477→7b4bc821; Componente `Sheet` novo | C01, C02 | — | E13 |
| V11 | 2026-12-23 | só and, ios: Contrato `codigo/contratos/health/queries/GetExercise.v1.json` falta em and, ios; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Componente `Chip` falta em and, ios; Componente `Sheet` falta em and, ios | — | C01: o cenário não mudou, e o contrato só ganhou o campo opcional video, que o app ainda não lê; C02: o cenário não mudou, e o código deste app também não | E13 |
| V12 | 2026-12-24 | só sau, web: RF `RF-SAU-EXERCICIO-002` 3cf121e3→0c0136a5; Cenário `Como o tempo é contado (proposta, 2026-12-24)` novo; RN `RN-SAU-EXERCICIO-002` c626d49c→9395e459; RN `RN-SAU-EXERCICIO-010` novo; Tela `saude-e-exercicios/BibliotecaExercicios` 4daa60d8→74642d7f | C01, C02, C03 | — | E14 |
| V13 | 2026-12-24 | só and, ios: RF `RF-SAU-EXERCICIO-002` falta em and, ios; Cenário `Como o tempo é contado (proposta, 2026-12-24)` falta em and, ios; RN `RN-SAU-EXERCICIO-002` falta em and, ios; RN `RN-SAU-EXERCICIO-010` falta em and, ios; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios | — | C01: o cenário não mudou, a r35 só acrescenta o modo de tempo, ainda sem código nos apps (DEC-1326), e este PR não muda código nativo; C02: o cenário não mudou, a r35 só acrescenta o modo de tempo, ainda sem código nos apps (DEC-1326), e este PR não muda código nativo; C03: cenário novo, N/A nos apps até o PR de cada um (DEC-1326) | E14 |
| V14 | 2026-12-24 | só agente, sau, web: Contrato `codigo/contratos/health/queries/GetExercise.v1.json` 198b3c57→2a82bee5 | C01, C02, C03 | — | E16 |
| V15 | 2026-12-24 | só and: Contrato `codigo/contratos/health/queries/GetExercise.v1.json` falta em and, ios | — | C01: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C02: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C03: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma | E12 |
| V16 | 2026-12-24 | só ios: Contrato `codigo/contratos/health/queries/GetExercise.v1.json` falta em ios | — | C01: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C02: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma; C03: o cenário não mudou, e o código deste app também não, o contrato só ganha o modo de tempo, opcional, e um máximo maior, e o relógio da série entra com o PR da plataforma | E12 |
| V17 | 2026-12-28 | só and: Tela `saude-e-exercicios/BibliotecaExercicios` 74642d7f→055145cd | C01, C02, C03 | — | E19 |
| V18 | 2026-12-28 | só ios: Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios, web | C01, C02, C03 | — | E20 |
| V19 | 2026-12-28 | só web: Tela `saude-e-exercicios/BibliotecaExercicios` falta em web | C01, C02, C03 | — | E21 |
| V20 | 2027-01-02 | só and: Tela `saude-e-exercicios/BibliotecaExercicios` 055145cd→e09ac947 | C01, C02, C03 | — | E22 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
