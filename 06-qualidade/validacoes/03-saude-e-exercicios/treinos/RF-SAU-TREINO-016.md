---
id: VAL-RF-SAU-TREINO-016
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-TREINO-016
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-SAU-TREINO-016 Copiar treino ou plano para outro membro da família

Requisito: [RF-SAU-TREINO-016](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-016--copiar-treino-ou-plano-para-outro-membro-da-família) · capacidade `treinos` · matriz: [RF-SAU-TREINO-016](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-TREINO-016` | `3de7e96d0448f727` | E2 |
| Cenário | `Copiar para outro adulto` | `5cda9e674f63175b` | E2 |
| Cenário | `Copiar para um dependente` | `c67d32af645c109e` | E2 |
| Cenário | `Cópia independente` | `99a14272c37515a0` | E2 |
| Cenário | `Sem permissão` | `6707f4101e2130e4` | E2 |
| RN | `RN-SAU-TREINO-016` | `56507409191f6de4` | E18 |
| Contrato | `codigo/contratos/health/commands/CopyWorkout.v1.json` | `9b1baae762ffc6e7` | E2 |
| Contrato | `codigo/contratos/health/events/WorkoutCopied.v1.json` | `1ff08d31e3a23e48` | E2 |
| Contrato | `codigo/contratos/health/events/WorkoutCreated.v1.json` | `0bbd9f08658010e3` | E2 |
| Tela | `saude-e-exercicios/TreinosPlano` | `dc8a5ff9b3757f6d` | E22 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E14 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E14 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E14 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E14 |
| Componente | `Sheet` | `3bc0c698c67722db` | E14 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E14 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |
| Fluxo | `saude-e-exercicios/01-montar-plano` | `4255142c4160cce7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-TREINO-016` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Copiar para outro adulto | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E16 | passou |
| C01 Copiar para outro adulto | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino016Test.kt` | Local (JVM, Gradle) | E21 | passou |
| C01 Copiar para outro adulto | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-016.test.tsx` | Local (Vitest) | E20 | passou |
| C02 Copiar para um dependente | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E16 | passou |
| C02 Copiar para um dependente | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino016Test.kt` | Local (JVM, Gradle) | E21 | passou |
| C02 Copiar para um dependente | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-016.test.tsx` | Local (Vitest) | E20 | passou |
| C03 Cópia independente | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E16 | passou |
| C03 Cópia independente | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino016Test.kt` | Local (JVM, Gradle) | E21 | passou |
| C03 Cópia independente | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-016.test.tsx` | Local (Vitest) | E20 | passou |
| C04 Sem permissão | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E16 | passou |
| C04 Sem permissão | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino016Test.kt` | Local (JVM, Gradle) | E21 | passou |
| C04 Sem permissão | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-016.test.tsx` | Local (Vitest) | E20 | passou |
| C01 Copiar para outro adulto | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino016Tests.swift` | Local (swift test, macOS) | E22 | passou |
| C01 Copiar para outro adulto | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlanScreenTests.swift` | Local (swift test, macOS) | E22 | passou |
| C02 Copiar para um dependente | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino016Tests.swift` | Local (swift test, macOS) | E22 | passou |
| C02 Copiar para um dependente | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlanScreenTests.swift` | Local (swift test, macOS) | E22 | passou |
| C03 Cópia independente | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino016Tests.swift` | Local (swift test, macOS) | E22 | passou |
| C03 Cópia independente | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlanScreenTests.swift` | Local (swift test, macOS) | E22 | passou |
| C04 Sem permissão | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino016Tests.swift` | Local (swift test, macOS) | E22 | passou |
| C04 Sem permissão | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlanScreenTests.swift` | Local (swift test, macOS) | E22 | passou |
| C01 Copiar para outro adulto | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreinoPlanStatesTest.kt` | Local (JVM, Gradle) | E21 | passou |
| C01 Copiar para outro adulto | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E21 | passou |
| C01 Copiar para outro adulto | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E19 | passou |
| C02 Copiar para um dependente | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E21 | passou |
| C03 Cópia independente | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E21 | passou |
| C04 Sem permissão | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E21 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-16 | `6cea1580` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois da aprovação da r22 e do merge da main. Suítes: serviço 207+89, web-app 150+101+61, Android 436 JVM (200 capturas Roborazzi), iOS 86+145+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E4 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E5 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E6 | 2026-12-17 | `563e61b19` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E7 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E8 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E9 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E10 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E11 | 2026-12-26 | `cb7844ef6` | Local Linux (nuvem): Vitest | passou | PR que substitui o #695 (quem montou o plano, quem registrou); command-side 302, query-side 179 |
| E12 | 2026-12-26 | `cb7844ef6` | Local Linux (nuvem): Vitest | passou | PR que substitui o #695 (quem montou o plano, quem registrou); workouts 410, goals 127, ui-web 135; capturas das telas refeitas |
| E13 | 2026-12-26 | `d42ec084b` | CI ci-app-android (JVM, na `main`) | passou | [run 51869303169](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51869303169); todos os módulos, antes deste PR, que não muda o Android |
| E14 | 2026-12-24 | `dbccb5e13` | Local (swift test, macOS) | passou | [PR 598](https://github.com/titsch-guilherme/my-family-pal/pull/598); Workouts 262, Goals 104; os contratos, a tela e os componentes deste RF não mudaram desde então; o app teve só ajustes de leitura (ADR-0078) e não foi rodado de novo |
| E15 | 2026-12-26 | `e2c1df03e` | Local (swift test, macOS) | passou | [PR 802](https://github.com/titsch-guilherme/my-family-pal/pull/802), `main` em `e2c1df03e`: Workouts 267, Goals 105 |
| E16 | 2026-12-26 | `9ff8eae78` | Local Linux (nuvem): JVM (Gradle, Roborazzi) e Vitest | passou | [PR 810](https://github.com/titsch-guilherme/my-family-pal/pull/810); app-android unit-jvm 882; serviço de saúde 302 e 179, web-app workouts 411 |
| E17 | 2026-12-26 | `567e81c57` | Local (swift test, macOS; capturas no simulador iPhone 18 Pro Max) | passou | [PR 839](https://github.com/titsch-guilherme/my-family-pal/pull/839); app-ios workouts 319 testes e 240 capturas da tela de treinos |
| E18 | 2026-12-27 | `8d3d175edd` | Local (swift test, macOS) | passou | [PR 911](https://github.com/titsch-guilherme/my-family-pal/pull/911): Workouts 498 testes, 0 falhas; no C04, o dependente copia o próprio treino para si (`DIV-2290`) |
| E19 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |
| E20 | 2026-12-30 | `610699a451` | Local (Vitest e capturas no Chromium) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: web-app: workouts 506, goals 180, ui-web 138, sem falha; capturas refeitas em `2cde7b2646` e, na tela `treinos-plano-visao-geral`, em `fc0be0b754`, em 97% ou mais; o código dessas telas não mudou até `610699a451` |
| E21 | 2026-12-30 | `610699a451` | Local (JVM, Gradle e capturas Roborazzi) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-android: 1.219 testes, sem falha; capturas refeitas no PR 1008 |
| E22 | 2026-12-30 | `610699a451` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-ios: Core 197, Workouts 623, Goals 204 e capturas do 03 138 testes, sem falha; capturas refeitas neste PR |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04 | — | E2 |
| V2 | 2026-12-16 | Tela `saude-e-exercicios/TreinosPlano` 82701b1a→08eaf45a | C01, C02, C03, C04 | — | E3 |
| V3 | 2026-12-17 | só web: Componente `SetRow` 9b27b89f→7ca14cad | C01, C02, C03, C04 | — | E4 |
| V4 | 2026-12-17 | só web: Componente `ActionDock` 8b6041c4→d67f7589; Componente `NavigationRail` 4feab192→6018bfc4; Componente `SetRow` falta em and, ios; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03, C04 | — | E5 |
| V5 | 2026-12-17 | só web: Tela `saude-e-exercicios/TreinosPlano` 08eaf45a→b6970de6; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02, C03, C04 | — | E7 |
| V6 | 2026-12-17 | só and: Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02, C03, C04 | — | E9 |
| V7 | 2026-12-26 | só web: Tela `saude-e-exercicios/TreinosPlano` b6970de6→ae9fbef8; Componente `ActionDock` falta em ios; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03, C04 | — | E12 |
| V8 | 2026-12-26 | só and: Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `ActionDock` falta em ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em and, ios | C01, C02, C03, C04 | — | E13 |
| V9 | 2026-12-26 | só ios: Tela `saude-e-exercicios/TreinosPlano` falta em ios; Componente `ActionDock` falta em ios; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em ios | C01, C02, C03, C04 | — | E14 |
| V10 | 2026-12-27 | RN `RN-SAU-TREINO-016` 2a217c46→56507409 | — | C01: a RN só escreve que o autor é quem fez a cópia, o que o serviço já grava (DEC-2294), sem mudar a cópia; C02: a RN só escreve que o autor é quem fez a cópia, o que o serviço já grava (DEC-2294), sem mudar a cópia; C03: a RN só escreve que o autor é quem fez a cópia, o que o serviço já grava (DEC-2294), sem mudar a cópia; C04: a RN só escreve que o autor é quem fez a cópia, o que o serviço já grava (DEC-2294), sem mudar a cópia | E18 |
| V11 | 2026-12-30 | só web: Tela `saude-e-exercicios/TreinosPlano` ae9fbef8→7ef133d3 | C01, C02, C03, C04 | — | E20 |
| V12 | 2026-12-30 | só and: Tela `saude-e-exercicios/TreinosPlano` falta em and, ios | C01, C02, C03, C04 | — | E21 |
| V13 | 2026-12-30 | só ios: Tela `saude-e-exercicios/TreinosPlano` falta em ios | C01, C02, C03, C04 | — | E22 |
| V14 | 2027-01-01 | Tela `saude-e-exercicios/TreinosPlano` 7ef133d3→dc8a5ff9 | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C04: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E22 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
