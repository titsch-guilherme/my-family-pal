---
id: VAL-RF-SAU-EXERCICIO-004
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-EXERCICIO-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-30
---

# Validação — RF-SAU-EXERCICIO-004 Editar e excluir exercício personalizado

Requisito: [RF-SAU-EXERCICIO-004](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario/README.md#rf-sau-exercicio-004--editar-e-excluir-exercício-personalizado) · capacidade `exercicios` · matriz: [RF-SAU-EXERCICIO-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXERCICIO-004` | `923a976aa38d23f3` | E2 |
| Cenário | `Editar` | `8f6f0720d6a2cc62` | E2 |
| Cenário | `Excluir em uso` | `646dd7cbb7907744` | E2 |
| Cenário | `Exercício base não é editável` | `3c476fb22ef01e28` | E2 |
| Cenário | `Excluir o único exercício de um treino` | `6295858eb82e1740` | E17 |
| RN | `RN-SAU-EXERCICIO-003` | `5f598b980bc66eed` | E2 |
| RN | `RN-SAU-EXERCICIO-005` | `83c268add8316e49` | E17 |
| Contrato | `codigo/contratos/health/events/CustomExerciseDeleted.v1.json` | `020f394088319d59` | E2 |
| Contrato | `codigo/contratos/health/events/CustomExerciseUpdated.v1.json` | `44dba8968fe56eb5` | E2 |
| Contrato | `codigo/contratos/health/commands/DeleteCustomExercise.v1.json` | `2880b87dbf47fd3c` | E2 |
| Contrato | `codigo/contratos/health/commands/UpdateCustomExercise.v1.json` | `69ccebd1562c1fed` | E14 |
| Tela | `saude-e-exercicios/BibliotecaExercicios` | `055145cdb1055049` | E25 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E14 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `45548f5420e11dbb` | E14 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E14 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E14 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `MuscleMap` | `e811b723aa42df93` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E14 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 |
| Componente | `Sheet` | `3bc0c698c67722db` | E14 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |
| Fluxo | `saude-e-exercicios/01-montar-plano` | `4255142c4160cce7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXERCICIO-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Editar | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E17 | passou |
| C01 Editar | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio004Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C01 Editar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-004.test.tsx` | Local (Vitest) | E23 | passou |
| C02 Excluir em uso | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E17 | passou |
| C02 Excluir em uso | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio004Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C02 Excluir em uso | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-004.test.tsx` | Local (Vitest) | E23 | passou |
| C03 Exercício base não é editável | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E17 | passou |
| C03 Exercício base não é editável | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio004Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C03 Exercício base não é editável | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-004.test.tsx` | Local (Vitest) | E23 | passou |
| C01 Editar | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio004Tests.swift` | Local (swift test, macOS) | E25 | passou |
| C01 Editar | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio004ScreenTests.swift` | Local (swift test, macOS) | E25 | passou |
| C02 Excluir em uso | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio004Tests.swift` | Local (swift test, macOS) | E25 | passou |
| C02 Excluir em uso | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio004ScreenTests.swift` | Local (swift test, macOS) | E25 | passou |
| C03 Exercício base não é editável | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio004Tests.swift` | Local (swift test, macOS) | E25 | passou |
| C03 Exercício base não é editável | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio004ScreenTests.swift` | Local (swift test, macOS) | E25 | passou |
| C01 Editar | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/ExerciseScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C01 Editar | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E22 | passou |
| C02 Excluir em uso | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/ExerciseScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C03 Exercício base não é editável | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/ExerciseScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C04 Excluir o único exercício de um treino | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E17 | passou |
| C04 Excluir o único exercício de um treino | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/NotDoneScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C04 Excluir o único exercício de um treino | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio004ScreenTests.swift` | Local (swift test, macOS) | E25 | passou |
| C04 Excluir o único exercício de um treino | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-004.test.tsx` | Local (Vitest) | E23 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-16 | `6cea1580` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois da aprovação da r22 e do merge da main. Suítes: serviço 207+89, web-app 150+101+61, Android 436 JVM (200 capturas Roborazzi), iOS 86+145+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E4 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E5 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E6 | 2026-12-17 | `a290e7dd1` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E7 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E8 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E9 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E10 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E11 | 2026-12-25 | `d0bde4fb0` | Local (Vitest e captura do web, nuvem) | passou | PR titsch-guilherme/my-family-pal#767; o toque em "Excluir" durante a contagem não se perde (DIV-2016): workouts 407, ui-web 135, teclado 16 |
| E12 | 2026-12-25 | `d0bde4fb0` | Local Linux (nuvem): Vitest (serviço) | passou | PR titsch-guilherme/my-family-pal#767; command-side 300 |
| E13 | 2026-12-25 | `41ff5dcc4` | CI ci-app-android (JVM, na `main`) | passou | [run 51693362647](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51693362647); anterior só ao campo opcional `timerMode` no contrato de editar (PR 516), que este app não precisa mandar; protótipo e componentes da tela sem mudança desde então |
| E14 | 2026-12-24 | `dbccb5e13` | Local (swift test, macOS) | passou | [PR 598](https://github.com/titsch-guilherme/my-family-pal/pull/598); Workouts 262; anterior só ao campo opcional `timerMode` no contrato de editar (PR 516), que este app não precisa mandar; protótipo e componentes da tela sem mudança desde então |
| E15 | 2026-12-25 | `325a22391` | Local (Vitest e captura do web, nuvem) | passou | PR titsch-guilherme/my-family-pal#774; sem a contagem de treinos, "Excluir" avisa do erro em vez de dizer que o exercício não está em nenhum treino (DIV-2018): workouts 409, ui-web 135, teclado 16 |
| E16 | 2026-12-25 | `347e081e3` | Local Linux (nuvem): JVM, Gradle, com capturas Roborazzi | passou | PR titsch-guilherme/my-family-pal#776; sem a contagem de treinos, "Excluir" avisa do erro em vez de dizer que o exercício não está em nenhum treino (DIV-2019): treinos, metas e design system 821 |
| E17 | 2026-12-26 | `66b043a24` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#868; o serviço recusa excluir o único exercício de um treino (C04, rodada r40): command-side 324 |
| E18 | 2026-12-27 | `df2055b3cb` | Local (Vitest e captura do web, nuvem) | passou | PR titsch-guilherme/my-family-pal#906; suítes inteiras no web: workouts 485, goals 170, teclado 25; o app avisa quando o comando falha e mantém o que foi digitado (DIV-2180, DIV-2085); 31 capturas refeitas, ≥ 98,7%; C04 com o texto próprio |
| E19 | 2026-12-26 | `8b537d1c1` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | PR titsch-guilherme/my-family-pal#874; o app diz que o exercício é o único de um treino (C04, rodada r40): suíte do 03, 1120 |
| E20 | 2026-12-26 | `e9f555219` | Local (swift test, macOS) | passou | [PR 911](https://github.com/titsch-guilherme/my-family-pal/pull/911), branch `claude/editar-exercicio-ios`; editar, duplicar pelo formulário e excluir na página do exercício (DIV-2158): app-ios workouts 311 testes; a jornada 09 ainda não rodou no iPhone |
| E21 | 2026-12-26 | `5666e3508` | Local (swift test, macOS) | passou | [PR 911](https://github.com/titsch-guilherme/my-family-pal/pull/911), branch `claude/editar-exercicio-ios`, com a main; o texto do C04 (DIV-2159) e o segundo toque em "Excluir" (DIV-2182): app-ios workouts 313 testes; a jornada 09 ainda não rodou no iPhone |
| E22 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |
| E23 | 2026-12-30 | `610699a451` | Local (Vitest e capturas no Chromium) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: web-app: workouts 506, goals 180, ui-web 138, sem falha; capturas refeitas em `2cde7b2646` e, na tela `treinos-plano-visao-geral`, em `fc0be0b754`, em 97% ou mais; o código dessas telas não mudou até `610699a451` |
| E24 | 2026-12-30 | `610699a451` | Local (JVM, Gradle e capturas Roborazzi) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-android: 1.219 testes, sem falha; capturas refeitas no PR 1008 |
| E25 | 2026-12-30 | `610699a451` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-ios: Core 197, Workouts 623, Goals 204 e capturas do 03 138 testes, sem falha; capturas refeitas neste PR |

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
| V8 | 2026-12-25 | só web: Contrato `codigo/contratos/health/commands/UpdateCustomExercise.v1.json` c40f681f→69ccebd1; Tela `saude-e-exercicios/BibliotecaExercicios` 6186bb39→74642d7f; Componente `ActionDock` falta em ios; Componente `Card` b0220584→45548f54; Componente `Checkbox` falta em ios; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `Sheet` novo | C01, C02, C03 | — | E11 |
| V9 | 2026-12-25 | só sau: Contrato `codigo/contratos/health/commands/UpdateCustomExercise.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Componente `ActionDock` falta em ios; Componente `Card` falta em and, ios; Componente `Checkbox` falta em ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `Sheet` falta em and, ios | C01, C02, C03 | — | E12 |
| V10 | 2026-12-25 | só and: Contrato `codigo/contratos/health/commands/UpdateCustomExercise.v1.json` falta em and, ios; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Componente `ActionDock` falta em ios; Componente `Card` falta em and, ios; Componente `Checkbox` falta em ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `Sheet` falta em and, ios | C01, C02, C03 | — | E13 |
| V11 | 2026-12-25 | só ios: Contrato `codigo/contratos/health/commands/UpdateCustomExercise.v1.json` falta em ios; Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios; Componente `ActionDock` falta em ios; Componente `Card` falta em ios; Componente `Checkbox` falta em ios; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `Sheet` falta em ios | C01, C02, C03 | — | E14 |
| V12 | 2026-12-26 | só sau: Cenário `Excluir o único exercício de um treino` novo; RN `RN-SAU-EXERCICIO-005` 433f9b2c→83c268ad | C01, C02, C03, C04 | — | E17 |
| V13 | 2026-12-26 | só and: Cenário `Excluir o único exercício de um treino` falta em and, ios, web; RN `RN-SAU-EXERCICIO-005` falta em and, ios, web | — | C01: o cenário e o código do app não mudaram, e a regra ganha só a recusa do C04, que está pendente; C02: o cenário e o código do app não mudaram, e a regra ganha só a recusa do C04, que está pendente; C03: o cenário e o código do app não mudaram, e a regra ganha só a recusa do C04, que está pendente; C04: cenário novo da r40, pendente neste app (DIV-2159) | E17 |
| V14 | 2026-12-26 | só web: Cenário `Excluir o único exercício de um treino` falta em ios, web; RN `RN-SAU-EXERCICIO-005` falta em ios, web | — | C01: o cenário e o código do app não mudaram, e a regra ganha só a recusa do C04, que está pendente; C02: o cenário e o código do app não mudaram, e a regra ganha só a recusa do C04, que está pendente; C03: o cenário e o código do app não mudaram, e a regra ganha só a recusa do C04, que está pendente; C04: cenário novo da r40, pendente neste app (DIV-2159) | E17 |
| V15 | 2026-12-26 | só ios: Cenário `Excluir o único exercício de um treino` falta em ios; RN `RN-SAU-EXERCICIO-005` falta em ios | — | C01: o cenário e o código do app não mudaram, e a regra ganha só a recusa do C04, que está pendente; C02: o cenário e o código do app não mudaram, e a regra ganha só a recusa do C04, que está pendente; C03: o cenário e o código do app não mudaram, e a regra ganha só a recusa do C04, que está pendente; C04: cenário novo da r40, pendente neste app (DIV-2159) | E17 |
| V16 | 2026-12-30 | só web: Tela `saude-e-exercicios/BibliotecaExercicios` 74642d7f→055145cd | C01, C02, C03, C04 | — | E23 |
| V17 | 2026-12-30 | só and: Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios | C01, C02, C03, C04 | — | E24 |
| V18 | 2026-12-30 | só ios: Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios | C01, C02, C03, C04 | — | E25 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
