---
id: VAL-RF-SAU-TREINO-014
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-TREINO-014
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-SAU-TREINO-014 Trocar um exercício do treino por outro equivalente

Requisito: [RF-SAU-TREINO-014](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-014--trocar-um-exercício-do-treino-por-outro-equivalente) · capacidade `treinos` · matriz: [RF-SAU-TREINO-014](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-TREINO-014` | `d9449b29799ae486` | E2 |
| Cenário | `Sugestões de troca` | `07478a0f831c1053` | E3 |
| Cenário | `Troca mantém as séries` | `710f66370e16950f` | E2 |
| Cenário | `Buscar na troca um exercício que o treino já tem` | `3c32cc8c903a2c00` | E28 |
| RN | `RN-SAU-TREINO-014` | `7b51a62dc3f90e21` | E28 |
| Contrato | `codigo/contratos/health/queries/SearchExercises.v1.json` | `dc3dfa5dbe9c081b` | E24 |
| Contrato | `codigo/contratos/health/commands/UpdateWorkout.v1.json` | `836b0155e6692602` | E15 |
| Tela | `saude-e-exercicios/BibliotecaExercicios` | `e09ac947e40fcf4f` | E28 |
| Tela | `saude-e-exercicios/TreinosPlano` | `1330f4c1b0f6ec69` | E28 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E14 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `45548f5420e11dbb` | E14 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E15 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `MuscleMap` | `e811b723aa42df93` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E14 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E14 |
| Componente | `Sheet` | `3bc0c698c67722db` | E14 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E15 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |
| Fluxo | `saude-e-exercicios/01-montar-plano` | `4255142c4160cce7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-TREINO-014` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Sugestões de troca | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E24 | passou |
| C01 Sugestões de troca | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino014Test.kt` | Local (JVM, Gradle) | E25 | passou |
| C01 Sugestões de troca | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-014.test.tsx` | Local (Vitest) | E26 | passou |
| C02 Troca mantém as séries | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E24 | passou |
| C02 Troca mantém as séries | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino014Test.kt` | Local (JVM, Gradle) | E25 | passou |
| C02 Troca mantém as séries | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-014.test.tsx` | Local (Vitest) | E26 | passou |
| C01 Sugestões de troca | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino014Tests.swift` | Local (swift test, macOS) | E28 | passou |
| C01 Sugestões de troca | ios | mockado (SwiftUI com ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino014ScreenTests.swift` | Local (swift test, macOS) | E28 | passou |
| C02 Troca mantém as séries | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino014Tests.swift` | Local (swift test, macOS) | E28 | passou |
| C02 Troca mantém as séries | ios | mockado (SwiftUI com ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino014ScreenTests.swift` | Local (swift test, macOS) | E28 | passou |
| C01 Sugestões de troca | and | mockado (Compose UI no Robolectric, store em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino014ScreenTest.kt` | Local (JVM, Gradle) | E25 | passou |
| C01 Sugestões de troca | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E24 | passou |
| C02 Troca mantém as séries | and | mockado (Compose UI no Robolectric, store em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino014ScreenTest.kt` | Local (JVM, Gradle) | E25 | passou |
| C02 Troca mantém as séries | and | mockado (view models do plano e da biblioteca, store em memória com leitura atrasada) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino014ReopenTest.kt` | Local (JVM, Gradle) | E25 | passou |
| C03 Buscar na troca um exercício que o treino já tem | and | mockado (Compose UI no Robolectric, store em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino014ScreenTest.kt` | Local (JVM, Gradle) | E25 | passou |
| C03 Buscar na troca um exercício que o treino já tem | and | screenshot (Roborazzi, comparado ao protótipo) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/capturas/plano/PlanScreenshotTest.kt` | Local (JVM, Gradle) | E25 | passou |
| C03 Buscar na troca um exercício que o treino já tem | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-014.test.tsx` | Local (Vitest) | E26 | passou |
| C03 Buscar na troca um exercício que o treino já tem | web | screenshot (Chromium, comparado ao protótipo) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E26 | passou |
| C03 Buscar na troca um exercício que o treino já tem | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C03 Buscar na troca um exercício que o treino já tem | ios | mockado (SwiftUI com ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino014ScreenTests.swift` | Local (swift test, macOS) | E28 | passou |
| C03 Buscar na troca um exercício que o treino já tem | ios | screenshot (swift-snapshot-testing, comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E28 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-15 | `5e55f391` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | branch `claude/project-thread-jsutg4` (busca por relevância, ADR-0076, e ordem proposta da troca); ainda sem PR próprio. Suítes: serviço 207+89, web-app 150 (workouts), Android 434 JVM, iOS 143 swift test e 86 snapshots; todas passaram. Serviço e web-app rodaram em `90a1ba31` e iOS em `9c7376f0`; os commits seguintes até `5e55f391` só mudam a tela da Biblioteca no Android. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E4 | 2026-12-16 | `6cea1580` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois da aprovação da r22 e do merge da main. Suítes: serviço 207+89, web-app 150+101+61, Android 436 JVM (200 capturas Roborazzi), iOS 86+145+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E5 | 2026-12-16 | `a4df15f9` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | [PR 244](https://github.com/titsch-guilherme/my-family-pal/pull/244), depois do merge da main com os PRs 251 e 255. Suítes: serviço 207+89, web-app 160+101+61, Android 460 JVM (200 capturas Roborazzi), iOS 86+163+92 swift test e 86 snapshots (682 capturas); todas passaram. Anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E6 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E7 | 2026-12-17 | `e9bb2a9e2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E8 | 2026-12-17 | `a290e7dd1` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E9 | 2026-12-17 | `619df7b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E10 | 2026-12-17 | `e92ea47c4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#287 |
| E11 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E12 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E13 | 2026-12-19 | `9af3705bf` | Local macOS: Gradle JVM (Android, 753 testes) e Vitest (web-app: treinos 248, objetivos 105, ui-web 90) | passou | branch `claude/modulo-03-android-troca-releitura` (troca feita pela biblioteca que sumia ao reabrir o plano no Android, achada pela jornada E2E 03/06 do PR 361) |
| E14 | 2026-12-26 | `e2c1df03e` | Local (swift test, macOS) | passou | [PR 802](https://github.com/titsch-guilherme/my-family-pal/pull/802), `main` em `e2c1df03e`: Workouts 267, Goals 105 |
| E15 | 2026-12-26 | `0607609b6` | Local Linux (nuvem): JVM (Gradle, Roborazzi) e Vitest | passou | [PR 680](https://github.com/titsch-guilherme/my-family-pal/pull/680); app-android unit-jvm 827; servico-saude 302+179, web-app workouts 411, goals 128 |
| E16 | 2026-12-26 | `9fd3b5748` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 857](https://github.com/titsch-guilherme/my-family-pal/pull/857): a troca no plano entre repetição e tempo usa o alvo padrão do novo (DIV-1584); app-ios: Core 131, Workouts 292, Goals 105, capturas do 03 92 e Core no simulador 32 |
| E17 | 2026-12-26 | `46f9289ef` | CI ci-servicos (Vitest) | passou | [run 51929536640](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51929536640), no [PR 857](https://github.com/titsch-guilherme/my-family-pal/pull/857), que não muda o serviço |
| E18 | 2026-12-26 | `46f9289ef` | CI ci-app-android (Gradle JVM) | passou | [run 51929536439](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51929536439), no [PR 857](https://github.com/titsch-guilherme/my-family-pal/pull/857), que não muda o Android |
| E19 | 2026-12-26 | `46f9289ef` | CI ci-web-app (Vitest) | passou | [run 51929536376](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51929536376), no [PR 857](https://github.com/titsch-guilherme/my-family-pal/pull/857), que não muda o web |
| E20 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |
| E21 | 2026-12-30 | `610699a451` | Local (Vitest e capturas no Chromium) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: web-app: workouts 506, goals 180, ui-web 138, sem falha; capturas refeitas em `2cde7b2646` e, na tela `treinos-plano-visao-geral`, em `fc0be0b754`, em 97% ou mais; o código dessas telas não mudou até `610699a451` |
| E22 | 2026-12-30 | `610699a451` | Local (JVM, Gradle e capturas Roborazzi) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-android: 1.219 testes, sem falha; capturas refeitas no PR 1008 |
| E23 | 2026-12-30 | `610699a451` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-ios: Core 197, Workouts 623, Goals 204 e capturas do 03 138 testes, sem falha; capturas refeitas neste PR |
| E24 | 2026-12-31 | `97b618a2f` | Local Linux (nuvem): Vitest | passou | PR do filtro `curated` (DEC-2537), branch `claude/project-thread-cfag2e`; serviço de saúde 332 e 188, api-agente 793, web-app workouts 507, contratos 638, sem falha |
| E25 | 2027-01-02 | `b370c89171` | Local (JVM, Gradle e Roborazzi, nuvem) | passou | PR da rodada r48, branch `claude/r48-saude-ja-esta-no-treino-1798860367`; app-android: treinos, objetivos e design system 1610, sem falha; capturas destes casos refeitas e comparadas com o protótipo |
| E26 | 2027-01-02 | `b370c89171` | Local (Vitest e Chromium, nuvem) | passou | PR da rodada r48, branch `claude/r48-saude-ja-esta-no-treino-1798860367`; web-app: treinos 583, objetivos 203 e ui-web 144, sem falha; capturas destes casos refeitas e comparadas com o protótipo |
| E27 | 2027-01-02 | `c9c949c1f7` | dev (Maestro, emulador Android) | passou | [PR 1293](https://github.com/titsch-guilherme/my-family-pal/pull/1293); jornadas 03/06 e 52 contra dev e suíte Mock do 03 (2 fluxos), de primeira |
| E28 | 2027-01-02 | `0c9c82cdea` | Local (swift test no macOS; simuladores de iPhone, iOS 27.2) | passou | [PR 1310](https://github.com/titsch-guilherme/my-family-pal/pull/1310), rodada r48 no iPhone (DEC-2940); app-ios: core 224, treinos 665, objetivos 218 e testes do app Mock 44, sem falha; 150 testes de captura do 03, com as 24 capturas novas comparadas com o protótipo, de 97,4% a 99,7%; em `a9e2f582b0`, treinos 666, com o teste de que a marca e "Trocar" vão para o primeiro exercício livre |
| E29 | 2027-01-02 | `a9e2f582b0` | Dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | [PR 1310](https://github.com/titsch-guilherme/my-family-pal/pull/1310); jornadas 03/06 e 52 contra dev. A rodada anterior, no mesmo SHA, não valeu: o app instalado estava sem assinatura e parou na tela de entrada |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02 | — | E2 |
| V2 | 2026-12-15 | Cenário `Sugestões de troca` f407ff10→07478a0f; RN `RN-SAU-TREINO-014` d67291d0→b12206f8; Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` 87ffae86→cc753e7e; Tela `saude-e-exercicios/BibliotecaExercicios` 2d2bab5f→05b121d4; Tela `saude-e-exercicios/TreinosPlano` 82701b1a→08eaf45a | C01, C02 | — | E3 |
| V3 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` c4869c53→a7987878; Tela `saude-e-exercicios/BibliotecaExercicios` 05b121d4→e66aab34; Componente `SetRow` 9b27b89f→7ca14cad | C01, C02 | — | E6 |
| V4 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Componente `ActionDock` 8b6041c4→d67f7589; Componente `NavigationRail` 4feab192→6018bfc4; Componente `SetRow` falta em and, ios; Componente `Sheet` d93df143→3bc0c698 | C01, C02 | — | E7 |
| V5 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` e66aab34→17035746; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02 | — | E8 |
| V6 | 2026-12-17 | só web: Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` 17035746→6186bb39; Tela `saude-e-exercicios/TreinosPlano` 08eaf45a→b6970de6; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02 | — | E9 |
| V7 | 2026-12-17 | só and: Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02 | — | E11 |
| V8 | 2026-12-19 | só and, web: Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios; Tela `saude-e-exercicios/TreinosPlano` falta em ios; Componente `ActionDock` falta em ios; Componente `Card` b0220584→45548f54; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios | C01, C02 | — | E13 |
| V9 | 2026-12-26 | só ios: Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` cc753e7e→544a27ae; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` a7987878→836b0155; Tela `saude-e-exercicios/BibliotecaExercicios` 6186bb39→74642d7f; Tela `saude-e-exercicios/TreinosPlano` b6970de6→ae9fbef8; Componente `ActionDock` falta em ios; Componente `Card` falta em ios; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` 40edabe7→4043294f | C01, C02 | — | E14 |
| V10 | 2026-12-26 | só and, sau, web: Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` falta em and, sau, web; Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` falta em and, sau, web; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, web; Tela `saude-e-exercicios/TreinosPlano` falta em and, web; Componente `Chip` falta em and, web; Componente `Snackbar` falta em and, web | C01, C02 | — | E15 |
| V11 | 2026-12-30 | só web: Tela `saude-e-exercicios/BibliotecaExercicios` 74642d7f→055145cd; Tela `saude-e-exercicios/TreinosPlano` ae9fbef8→7ef133d3 | C01, C02 | — | E21 |
| V12 | 2026-12-30 | só and: Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios | C01, C02 | — | E22 |
| V13 | 2026-12-30 | só ios: Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios; Tela `saude-e-exercicios/TreinosPlano` falta em ios | C01, C02 | — | E23 |
| V14 | 2026-12-31 | só agente, sau: Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` 544a27ae→dc3dfa5d | C01, C02 | — | E24 |
| V15 | 2026-12-31 | só and: Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` falta em and, ios, web | — | C01: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram; C02: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram | E24 |
| V16 | 2026-12-31 | só ios: Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` falta em ios, web | — | C01: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram; C02: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram | E24 |
| V17 | 2026-12-31 | só web: Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` falta em web | — | C01: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram; C02: o contrato só ganha o filtro opcional curated, que este app não envia, e o código e a tela não mudaram | E24 |
| V18 | 2027-01-02 | só web: Cenário `Buscar na troca um exercício que o treino já tem` novo; RN `RN-SAU-TREINO-014` b12206f8→7b51a62d; Tela `saude-e-exercicios/BibliotecaExercicios` 055145cd→e09ac947; Tela `saude-e-exercicios/TreinosPlano` 7ef133d3→4e0ec8c9 | C01, C02, C03 | — | E26 |
| V19 | 2027-01-02 | só and: Cenário `Buscar na troca um exercício que o treino já tem` falta em agente, and, ios, sau; RN `RN-SAU-TREINO-014` falta em agente, and, ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios | C01, C02, C03 | — | E25 |
| V20 | 2027-01-02 | só agente, sau: Cenário `Buscar na troca um exercício que o treino já tem` falta em agente, ios, sau; RN `RN-SAU-TREINO-014` falta em agente, ios, sau; Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios; Tela `saude-e-exercicios/TreinosPlano` falta em ios | — | C01: acontece na tela do aparelho (busca e aviso de falta de conexão), e o serviço e o assistente não mudaram; C02: acontece na tela do aparelho (busca e aviso de falta de conexão), e o serviço e o assistente não mudaram; C03: acontece na tela do aparelho (busca e aviso de falta de conexão), e o serviço e o assistente não mudaram | E26 |
| V21 | 2027-01-02 | só and: Cenário `Buscar na troca um exercício que o treino já tem` falta em ios; RN `RN-SAU-TREINO-014` falta em ios; Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios; Tela `saude-e-exercicios/TreinosPlano` 4e0ec8c9→1330f4c1 | — | C01: só mudou o protótipo do estado sem conexão, que este cenário não abre; C02: só mudou o protótipo do estado sem conexão, que este cenário não abre; C03: só mudou o protótipo do estado sem conexão, que este cenário não abre | E25 |
| V22 | 2027-01-02 | só web: Cenário `Buscar na troca um exercício que o treino já tem` falta em ios; RN `RN-SAU-TREINO-014` falta em ios; Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios; Tela `saude-e-exercicios/TreinosPlano` falta em ios, web | — | C01: só mudou o protótipo do estado sem conexão, que este cenário não abre; C02: só mudou o protótipo do estado sem conexão, que este cenário não abre; C03: só mudou o protótipo do estado sem conexão, que este cenário não abre | E26 |
| V23 | 2027-01-02 | só ios: Cenário `Buscar na troca um exercício que o treino já tem` falta em ios; RN `RN-SAU-TREINO-014` falta em ios; Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios; Tela `saude-e-exercicios/TreinosPlano` falta em ios | C01, C02, C03 | — | E28 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
