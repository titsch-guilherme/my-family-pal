---
id: VAL-RF-SAU-TREINO-005
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-TREINO-005
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-SAU-TREINO-005 Excluir treino

Requisito: [RF-SAU-TREINO-005](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-005--excluir-treino) · capacidade `treinos` · matriz: [RF-SAU-TREINO-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-TREINO-005` | `51d4eab9f1c6d7d6` | E2 |
| Cenário | `Exclusão` | `8def0e08320f74f6` | E2 |
| RN | `RN-SAU-TREINO-007` | `a8242ce047d94c9b` | E2 |
| Contrato | `codigo/contratos/health/commands/DeleteWorkout.v1.json` | `3fab19966d718983` | E2 |
| Contrato | `codigo/contratos/health/events/WorkoutDeleted.v1.json` | `e3a39c2d39a8c945` | E2 |
| Tela | `saude-e-exercicios/TreinosPlano` | `dc8a5ff9b3757f6d` | E22 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E12 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E12 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E12 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E12 |
| Componente | `Sheet` | `3bc0c698c67722db` | E12 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E12 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-TREINO-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Exclusão | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E3 | passou |
| C01 Exclusão | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino005Test.kt` | Local (JVM, Gradle) | E20 | passou |
| C01 Exclusão | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-005.test.tsx` | Local (Vitest) | E19 | passou |
| C01 Exclusão | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino005Tests.swift` | Local (swift test, macOS) | E22 | passou |
| C01 Exclusão | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreinoEditScreenTests.swift` | Local (swift test, macOS) | E22 | passou |
| C01 Exclusão | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreinoPlanStatesTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C01 Exclusão | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C01 Exclusão | and | unitário (JVM, modelo da tela + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExecucao001ReopenTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C01 Exclusão | and | E2E (Maestro caixa preta contra dev) | `codigo/e2e-mobile/flows/03-saude-e-exercicios/59-sessao-do-treino-excluido.yaml` | dev | E21 | passou |
| C01 Exclusão | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E18 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-16 | `6cea1580` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois da aprovação da r22 e do merge da main. Suítes: serviço 207+89, web-app 150+101+61, Android 436 JVM (200 capturas Roborazzi), iOS 86+145+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E4 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E5 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E6 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E7 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E8 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E9 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E10 | 2026-12-25 | `dd9e379d85` | Local Linux (nuvem): Vitest (web-app: workouts 392, goals 119, ui-web 134), teclado e capturas no Chromium | passou | [PR 670](https://github.com/titsch-guilherme/my-family-pal/pull/670): web-app `workouts` 392/392, com quem sai da tela (da lista ou do editor) antes de a exclusão responder ficando onde está; 47 capturas do web com 97,8% ou mais |
| E11 | 2026-12-25 | `41ff5dcc4` | CI ci-app-android (JVM, na `main`) | passou | [run 51693362647](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51693362647); protótipo e componentes da tela sem mudança desde então |
| E12 | 2026-12-24 | `dbccb5e13` | Local (swift test, macOS) | passou | [PR 598](https://github.com/titsch-guilherme/my-family-pal/pull/598); Workouts 262; protótipo e componentes da tela sem mudança desde então |
| E13 | 2026-12-26 | `4ec01b8a08` | Local (swift test, macOS) | passou | [PR 911](https://github.com/titsch-guilherme/my-family-pal/pull/911): Workouts 497 testes, 0 falhas; os casos na tela em `RfSauTreinoEditScreenTests` |
| E14 | 2026-12-27 | `d2f1852924` | Local Linux (nuvem): Gradle JVM e Roborazzi (Android) | passou | PR titsch-guilherme/my-family-pal#873, DIV-1615; `:feature:workouts`, `:feature:goals` e `:core:designsystem`, 1.171 testes, nenhum falhou; capturas das telas tocadas refeitas |
| E15 | 2026-12-27 | `c3d8772ca3` | dev (Maestro, emulador Android; app `dev` desse commit) | passou | PR titsch-guilherme/my-family-pal#873; jornada `03/59-sessao-do-treino-excluido` |
| E16 | 2026-12-27 | `479bcecff5` | Local Linux (nuvem): Gradle JVM e Roborazzi (Android) | passou | PR titsch-guilherme/my-family-pal#873, com a correção da revisão (o dia aberto fecha quando o plano é arquivado ou trocado); `:feature:workouts`, `:feature:goals` e `:core:designsystem`, 1.173 testes, nenhum falhou; capturas das telas tocadas refeitas |
| E17 | 2026-12-27 | `407dbf7a32` | dev (Maestro, emulador Android; app `dev` desse commit) | passou | PR titsch-guilherme/my-family-pal#873, com a correção da revisão; jornada `03/59-sessao-do-treino-excluido` |
| E18 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |
| E19 | 2026-12-30 | `610699a451` | Local (Vitest e capturas no Chromium) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: web-app: workouts 506, goals 180, ui-web 138, sem falha; capturas refeitas em `2cde7b2646` e, na tela `treinos-plano-visao-geral`, em `fc0be0b754`, em 97% ou mais; o código dessas telas não mudou até `610699a451` |
| E20 | 2026-12-30 | `610699a451` | Local (JVM, Gradle e capturas Roborazzi) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-android: 1.219 testes, sem falha; capturas refeitas no PR 1008 |
| E21 | 2026-12-30 | `610699a451` | dev (Maestro, emulador Android; app `dev` desse commit) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: jornada `03/59-sessao-do-treino-excluido` |
| E22 | 2026-12-30 | `610699a451` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-ios: Core 197, Workouts 623, Goals 204 e capturas do 03 138 testes, sem falha; capturas refeitas neste PR |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01 | — | E2 |
| V2 | 2026-12-16 | Tela `saude-e-exercicios/TreinosPlano` 82701b1a→08eaf45a | C01 | — | E3 |
| V3 | 2026-12-17 | só web: Componente `SetRow` 9b27b89f→7ca14cad | C01 | — | E4 |
| V4 | 2026-12-17 | só web: Componente `ActionDock` 8b6041c4→d67f7589; Componente `NavigationRail` 4feab192→6018bfc4; Componente `SetRow` falta em and, ios; Componente `Sheet` d93df143→3bc0c698 | C01 | — | E5 |
| V5 | 2026-12-17 | só web: Tela `saude-e-exercicios/TreinosPlano` 08eaf45a→b6970de6; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01 | — | E6 |
| V6 | 2026-12-17 | só and: Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01 | — | E8 |
| V7 | 2026-12-25 | só web: Tela `saude-e-exercicios/TreinosPlano` b6970de6→ae9fbef8; Componente `ActionDock` falta em ios; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` 40edabe7→4043294f | C01 | — | E10 |
| V8 | 2026-12-25 | só and: Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `ActionDock` falta em ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em and, ios | C01 | — | E11 |
| V9 | 2026-12-25 | só ios: Tela `saude-e-exercicios/TreinosPlano` falta em ios; Componente `ActionDock` falta em ios; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em ios | C01 | — | E12 |
| V10 | 2026-12-30 | só web: Tela `saude-e-exercicios/TreinosPlano` ae9fbef8→7ef133d3 | C01 | — | E19 |
| V11 | 2026-12-30 | só and: Tela `saude-e-exercicios/TreinosPlano` falta em and, ios | C01 | — | E20 |
| V12 | 2026-12-30 | só ios: Tela `saude-e-exercicios/TreinosPlano` falta em ios | C01 | — | E22 |
| V13 | 2027-01-01 | Tela `saude-e-exercicios/TreinosPlano` 7ef133d3→dc8a5ff9 | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E22 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
