---
id: VAL-RF-SAU-TREINO-001
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-TREINO-001
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-SAU-TREINO-001 Listar os treinos do membro

Requisito: [RF-SAU-TREINO-001](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-001--listar-os-treinos-do-membro) · capacidade `treinos` · matriz: [RF-SAU-TREINO-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-TREINO-001` | `b5b57f6d2417275c` | E2 |
| Cenário | `Lista` | `c5c2a1479b5ca836` | E2 |
| Cenário | `Sem treinos` | `320f24b7574cd192` | E2 |
| Cenário | `Outro adulto` | `7b76e6d774946310` | E2 |
| Cenário | `Abrir sem conexão e sem nada guardado` | `be7bf29ddf58e48d` | E33 |
| RN | `RN-SAU-TREINO-001` | `e685180e084c1b63` | E2 |
| RN | `RN-SAU-TREINO-002` | `410fd4833ab72c1b` | E2 |
| Contrato | `codigo/contratos/health/queries/ListWorkouts.v1.json` | `7eb3bb681f21bbe8` | E12 |
| Tela | `saude-e-exercicios/TreinosPlano` | `1330f4c1b0f6ec69` | E33 |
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
| Fluxo | `saude-e-exercicios/01-montar-plano` | `4255142c4160cce7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-TREINO-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Lista | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-treinos-execucao.test.ts` | Local (Vitest) | E14 | passou |
| C01 Lista | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino001Test.kt` | Local (JVM, Gradle) | E25 | passou |
| C01 Lista | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-001.test.tsx` | Local (Vitest) | E32 | passou |
| C02 Sem treinos | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-treinos-execucao.test.ts` | Local (Vitest) | E14 | passou |
| C02 Sem treinos | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino001Test.kt` | Local (JVM, Gradle) | E25 | passou |
| C02 Sem treinos | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-001.test.tsx` | Local (Vitest) | E32 | passou |
| C03 Outro adulto | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-treinos-execucao.test.ts` | Local (Vitest) | E14 | passou |
| C03 Outro adulto | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino001Test.kt` | Local (JVM, Gradle) | E25 | passou |
| C03 Outro adulto | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-001.test.tsx` | Local (Vitest) | E32 | passou |
| C01 Lista | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino001Tests.swift` | Local (swift test, macOS) | E33 | passou |
| C02 Sem treinos | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino001Tests.swift` | Local (swift test, macOS) | E33 | passou |
| C03 Outro adulto | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino001Tests.swift` | Local (swift test, macOS) | E33 | passou |
| C01 Lista | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino001ScreenTests.swift` | Local (swift test, macOS) | E33 | passou |
| C02 Sem treinos | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino001ScreenTests.swift` | Local (swift test, macOS) | E33 | passou |
| C03 Outro adulto | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino001ScreenTests.swift` | Local (swift test, macOS) | E33 | passou |
| C01 Lista | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E25 | passou |
| C02 Sem treinos | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E25 | passou |
| C03 Outro adulto | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/WorkoutsScreenTest.kt` | Local (JVM, Gradle) | E25 | passou |
| C03 Outro adulto | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E19 | passou |
| C01 Lista | and | mockado (cliente HTTP com respostas gravadas) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/PlanFirstLoadTest.kt` | Local (JVM, Gradle) | E25 | passou |
| C01 Lista | web | mockado (adaptador HTTP com respostas gravadas) | `codigo/apps/web-app/modules/workouts/tests/http-library-gateway.test.ts` | Local (Vitest) | E32 | passou |
| C01 Lista | ios | mockado (adaptador HTTP com respostas gravadas) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/FirstLoadOfTheWorkoutsTests.swift` | Local (swift test, macOS) | E33 | passou |
| C04 Abrir sem conexão e sem nada guardado | and | mockado (Compose UI no Robolectric, store em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/LoadFailedScreenTest.kt` | Local (JVM, Gradle) | E25 | passou |
| C04 Abrir sem conexão e sem nada guardado | and | screenshot (Roborazzi, comparado ao protótipo) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/capturas/plano/PlanScreenshotTest.kt` | Local (JVM, Gradle) | E25 | passou |
| C04 Abrir sem conexão e sem nada guardado | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-001.test.tsx` | Local (Vitest) | E32 | passou |
| C04 Abrir sem conexão e sem nada guardado | web | screenshot (Chromium, comparado ao protótipo) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E32 | passou |
| C04 Abrir sem conexão e sem nada guardado | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C04 Abrir sem conexão e sem nada guardado | and | E2E (Maestro, emulador, contra dev) | `codigo/e2e-mobile/flows/03-saude-e-exercicios/73-telas-da-saude-sem-conexao.yaml` | dev (Maestro, emulador Android) | E29 | passou |
| C04 Abrir sem conexão e sem nada guardado | ios | mockado (SwiftUI em janela, conexão e gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino001OfflineTests.swift` | Local (swift test, macOS) | E33 | passou |
| C04 Abrir sem conexão e sem nada guardado | ios | screenshot (swift-snapshot-testing, comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E33 | passou |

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
| E10 | 2026-12-26 | `25452ffe5` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#803 |
| E11 | 2026-12-26 | `eeea483bd` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#803 |
| E12 | 2026-12-26 | `ae789bd29` | Local (swift test, macOS 27.0, MacBook Air M5) | passou | PR titsch-guilherme/my-family-pal#803; pacote Workouts inteiro: 267 testes, 0 falhas, rodado na `main` pela thread do iPhone |
| E13 | 2026-12-26 | `e2c1df03e` | Local (swift test, macOS) | passou | [PR 802](https://github.com/titsch-guilherme/my-family-pal/pull/802), `main` em `e2c1df03e`: Workouts 267, Goals 105 |
| E14 | 2026-12-26 | `9ff8eae78` | Local Linux (nuvem): JVM (Gradle, Roborazzi) e Vitest | passou | [PR 810](https://github.com/titsch-guilherme/my-family-pal/pull/810); app-android unit-jvm 882; serviço de saúde 302 e 179, web-app workouts 411 |
| E15 | 2026-12-26 | `3d527115f8` | Local (swift test, macOS) | passou | [PR 911](https://github.com/titsch-guilherme/my-family-pal/pull/911), com o PR 908: Workouts 489 testes, 0 falhas; C01 a C03 na tela (pendência da DEC-2040) |
| E16 | 2026-12-30 | `610699a451` | Local (Vitest e capturas no Chromium) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: web-app: workouts 506, goals 180, ui-web 138, sem falha; capturas refeitas em `2cde7b2646` e, na tela `treinos-plano-visao-geral`, em `fc0be0b754`, em 97% ou mais; o código dessas telas não mudou até `610699a451` |
| E17 | 2026-12-30 | `610699a451` | Local (JVM, Gradle e capturas Roborazzi) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-android: 1.219 testes, sem falha; capturas refeitas no PR 1008 |
| E18 | 2026-12-30 | `610699a451` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-ios: Core 197, Workouts 623, Goals 204 e capturas do 03 138 testes, sem falha; capturas refeitas neste PR |
| E19 | 2026-12-30 | `9242a4904c` | Local (Vitest) | passou | [PR 1037](https://github.com/titsch-guilherme/my-family-pal/pull/1037); api-agente: 741 testes, sem falha |
| E20 | 2027-01-02 | `470492f0f6` | Local Linux (nuvem): Vitest e Chromium | passou | [PR 1277](https://github.com/titsch-guilherme/my-family-pal/pull/1277) (`DIV-2931`); web-app: workouts 576, goals 199, ui-web 144 e teclado 70, sem falha; 21 capturas refeitas no Chromium. A aba Treino e um treino abertos também contra dev, com o site local |
| E21 | 2027-01-02 | `229ea9133d` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | [PR 1282](https://github.com/titsch-guilherme/my-family-pal/pull/1282) (`DIV-2932`); app-android unit-jvm do 03: 1585, sem falha; 10 capturas do plano refeitas, de 96,9% a 99,4% do protótipo |
| E22 | 2027-01-02 | `ac23e02bc2` | Dev (Maestro, emulador Android) | passou | [PR 1282](https://github.com/titsch-guilherme/my-family-pal/pull/1282) (`DIV-2932`); jornadas 03/02, 45 e 55 contra dev e suíte Mock do 03. A 03/55 passou na segunda vez. A primeira tentativa parou no convite porque o link de convite do emulador estava entregue ao app Mock, por erro de preparo da rodada. Com o link no app dev, passou (causa corrigida no PR 1293; antes o registro culpava uma publicação em dev) |
| E23 | 2027-01-02 | `db7319a0de` | Local (swift test no macOS; simulador iPhone 18 Pro, iOS 27.2) | passou | [PR 1295](https://github.com/titsch-guilherme/my-family-pal/pull/1295) (`DIV-2931`, `DIV-2910`); Workouts 659, Core 220, capturas do 03 147 testes, sem falha. Das 740 capturas de Treinos, 736 são iguais às de antes do PR 1270, e as quatro que mudam, `execucao-treino-sugestao-carga`, são desse PR. Do toque em "Saúde" ao plano na tela, mediana de 2,4 s para 0,6 s (simulador contra dev, sete aberturas de cada versão) |
| E24 | 2027-01-02 | `db7319a0de` | Dev (Maestro, simulador de iPhone 18 Pro Max) | passou | [PR 1295](https://github.com/titsch-guilherme/my-family-pal/pull/1295) (`DIV-2931`, `DIV-2910`); jornadas 03/01, 02, 45, 50 e 54 contra dev, de primeira, e os três fluxos do build Mock; a 54 sem espera nova prova a `DIV-2910` |
| E25 | 2027-01-02 | `b370c89171` | Local (JVM, Gradle e Roborazzi, nuvem) | passou | PR da rodada r48, branch `claude/r48-saude-ja-esta-no-treino-1798860367`; app-android: treinos, objetivos e design system 1610, sem falha; capturas destes casos refeitas e comparadas com o protótipo |
| E26 | 2027-01-02 | `b370c89171` | Local (Vitest e Chromium, nuvem) | passou | PR da rodada r48, branch `claude/r48-saude-ja-esta-no-treino-1798860367`; web-app: treinos 583, objetivos 203 e ui-web 144, sem falha; capturas destes casos refeitas e comparadas com o protótipo |
| E27 | 2027-01-02 | `03df6b5227` | dev (Maestro, emulador Android) | passou | PR da rodada r48, branch `claude/r48-saude-ja-esta-no-treino-1798860367`; jornada 03/73 contra dev, na primeira tentativa; o código de treinos mudou depois dela |
| E28 | 2027-01-02 | `8f75989769` | dev (Playwright, Chromium, nuvem) | passou | [PR 1293](https://github.com/titsch-guilherme/my-family-pal/pull/1293); as 14 jornadas web do 03 contra dev, com o módulo de treinos desta branch servido no lugar do publicado, sem falha |
| E29 | 2027-01-02 | `c9c949c1f7` | dev (Maestro, emulador Android) | passou | [PR 1293](https://github.com/titsch-guilherme/my-family-pal/pull/1293); jornadas 03/02, 45 e 73 contra dev e suíte Mock do 03 (2 fluxos), de primeira |
| E30 | 2027-01-02 | `c9c949c1f7` | dev (Maestro, emulador Android) | falhou | [PR 1293](https://github.com/titsch-guilherme/my-family-pal/pull/1293); jornada 03/55, duas tentativas: pararam no convite porque o link de convite do emulador estava entregue ao app Mock, por erro de preparo da rodada |
| E31 | 2027-01-02 | `c9c949c1f7` | dev (Maestro, emulador Android) | passou | [PR 1293](https://github.com/titsch-guilherme/my-family-pal/pull/1293); jornada 03/55 contra dev, com o link de convite no app dev |
| E32 | 2027-01-02 | `a60def5223` | Local Linux (nuvem): Vitest e Chromium | passou | [PR 1298](https://github.com/titsch-guilherme/my-family-pal/pull/1298) (`DIV-2934`); web-app: workouts 588, goals 203, ui-web 144 e teclado 70, sem falha; 7 capturas do plano refeitas, de 98,7% a 99,5% do protótipo |
| E33 | 2027-01-02 | `0c9c82cdea` | Local (swift test no macOS; simuladores de iPhone, iOS 27.2) | passou | [PR 1310](https://github.com/titsch-guilherme/my-family-pal/pull/1310), rodada r48 no iPhone (DEC-2940); app-ios: core 224, treinos 665, objetivos 218 e testes do app Mock 44, sem falha; 150 testes de captura do 03, com as 24 capturas novas comparadas com o protótipo, de 97,4% a 99,7% |
| E34 | 2027-01-02 | `a9e2f582b0` | Dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | [PR 1310](https://github.com/titsch-guilherme/my-family-pal/pull/1310); jornadas 03/01, 02 e 45 contra dev. A rodada anterior, no mesmo SHA, não valeu: o app instalado estava sem assinatura e parou na tela de entrada |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-16 | Tela `saude-e-exercicios/TreinosPlano` 82701b1a→08eaf45a | C01, C02, C03 | — | E3 |
| V3 | 2026-12-17 | só web: Componente `SetRow` 9b27b89f→7ca14cad | C01, C02, C03 | — | E4 |
| V4 | 2026-12-17 | só web: Componente `ActionDock` 8b6041c4→d67f7589; Componente `NavigationRail` 4feab192→6018bfc4; Componente `SetRow` falta em and, ios; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03 | — | E5 |
| V5 | 2026-12-17 | só web: Tela `saude-e-exercicios/TreinosPlano` 08eaf45a→b6970de6; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02, C03 | — | E6 |
| V6 | 2026-12-17 | só and: Tela `saude-e-exercicios/TreinosPlano` falta em and, ios; Componente `ActionDock` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `SetRow` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02, C03 | — | E8 |
| V7 | 2026-12-26 | só and: Contrato `codigo/contratos/health/queries/ListWorkouts.v1.json` e97b21aa→7eb3bb68; Tela `saude-e-exercicios/TreinosPlano` b6970de6→ae9fbef8; Componente `ActionDock` falta em ios; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03 | — | E10 |
| V8 | 2026-12-26 | só sau, web: Contrato `codigo/contratos/health/queries/ListWorkouts.v1.json` falta em ios, sau, web; Tela `saude-e-exercicios/TreinosPlano` falta em ios, web; Componente `ActionDock` falta em ios; Componente `Chip` falta em ios, web; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em ios, web | C01, C02, C03 | — | E11 |
| V9 | 2026-12-26 | só ios: Contrato `codigo/contratos/health/queries/ListWorkouts.v1.json` falta em ios; Tela `saude-e-exercicios/TreinosPlano` falta em ios; Componente `ActionDock` falta em ios; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `SetRow` falta em ios; Componente `Sheet` falta em ios; Componente `Snackbar` falta em ios | C01, C02, C03 | — | E12 |
| V10 | 2026-12-30 | só web: Tela `saude-e-exercicios/TreinosPlano` ae9fbef8→7ef133d3 | C01, C02, C03 | — | E16 |
| V11 | 2026-12-30 | só and: Tela `saude-e-exercicios/TreinosPlano` falta em and, ios | C01, C02, C03 | — | E17 |
| V12 | 2026-12-30 | só ios: Tela `saude-e-exercicios/TreinosPlano` falta em ios | C01, C02, C03 | — | E18 |
| V13 | 2027-01-01 | Tela `saude-e-exercicios/TreinosPlano` 7ef133d3→dc8a5ff9 | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E18 |
| V14 | 2027-01-02 | só web: Cenário `Abrir sem conexão e sem nada guardado` novo; Tela `saude-e-exercicios/TreinosPlano` dc8a5ff9→4e0ec8c9 | C01, C02, C03, C04 | — | E26 |
| V15 | 2027-01-02 | só and: Cenário `Abrir sem conexão e sem nada guardado` falta em agente, and, ios, sau; Tela `saude-e-exercicios/TreinosPlano` falta em and, ios | C01, C02, C03, C04 | — | E25 |
| V16 | 2027-01-02 | só agente, sau: Cenário `Abrir sem conexão e sem nada guardado` falta em agente, ios, sau; Tela `saude-e-exercicios/TreinosPlano` falta em ios | — | C01: acontece na tela do aparelho (busca e aviso de falta de conexão), e o serviço e o assistente não mudaram; C02: acontece na tela do aparelho (busca e aviso de falta de conexão), e o serviço e o assistente não mudaram; C03: acontece na tela do aparelho (busca e aviso de falta de conexão), e o serviço e o assistente não mudaram; C04: acontece na tela do aparelho (busca e aviso de falta de conexão), e o serviço e o assistente não mudaram | E26 |
| V17 | 2027-01-02 | só and: Cenário `Abrir sem conexão e sem nada guardado` falta em ios; Tela `saude-e-exercicios/TreinosPlano` 4e0ec8c9→1330f4c1 | — | C01: este cenário não abre o estado sem conexão; C02: este cenário não abre o estado sem conexão; C03: este cenário não abre o estado sem conexão; C04: o Android já mostra o botão em todos os tamanhos e o web em nenhum (DEC-2942), e as capturas compact são iguais | E25 |
| V18 | 2027-01-02 | só web: Cenário `Abrir sem conexão e sem nada guardado` falta em ios; Tela `saude-e-exercicios/TreinosPlano` falta em ios, web | — | C01: este cenário não abre o estado sem conexão; C02: este cenário não abre o estado sem conexão; C03: este cenário não abre o estado sem conexão; C04: o Android já mostra o botão em todos os tamanhos e o web em nenhum (DEC-2942), e as capturas compact são iguais | E26 |
| V19 | 2027-01-02 | só ios: Cenário `Abrir sem conexão e sem nada guardado` falta em ios; Tela `saude-e-exercicios/TreinosPlano` falta em ios | C01, C02, C03, C04 | — | E33 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
