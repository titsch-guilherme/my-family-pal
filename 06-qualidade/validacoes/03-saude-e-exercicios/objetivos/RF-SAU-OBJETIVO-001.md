---
id: VAL-RF-SAU-OBJETIVO-001
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-OBJETIVO-001
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-SAU-OBJETIVO-001 Listar e ver os objetivos do membro

Requisito: [RF-SAU-OBJETIVO-001](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/historias-de-usuario/README.md#rf-sau-objetivo-001--listar-e-ver-os-objetivos-do-membro) · capacidade `objetivos` · matriz: [RF-SAU-OBJETIVO-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-SAU-OBJETIVO-001` | `e5d4445d790b7500` | E2 | — |
| Cenário | `Lista` | `e5b90bd7dd0bf946` | E2 | — |
| Cenário | `Sem objetivos` | `e772d052ccbc38b9` | E2 | — |
| Cenário | `Outro adulto` | `cb16727002778403` | E2 | — |
| RN | `RN-SAU-OBJETIVO-001` | `12fc1cb159bee827` | E2 | — |
| Contrato | `codigo/contratos/health/queries/ListGoals.v1.json` | `7c6b4a384870e2a9` | E18 | — |
| Tela | `saude-e-exercicios/Objetivos` | `e2bbf301696c3fd3` | E32 | and, web |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E3 | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 | — |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E18 | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E2 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E18 | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E2 | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 | — |
| Componente | `SessionBar` | `87ae3ed87370c64b` | E32 | and, web |
| Componente | `Sheet` | `3bc0c698c67722db` | E3 | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | E18 | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-OBJETIVO-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Lista | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E16 | passou |
| C01 Lista | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo001Test.kt` | Local (JVM, Gradle) | E30 | passou |
| C01 Lista | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-objetivo-001.test.tsx` | Local (Vitest) | E29 | passou |
| C02 Sem objetivos | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E16 | passou |
| C02 Sem objetivos | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo001Test.kt` | Local (JVM, Gradle) | E30 | passou |
| C02 Sem objetivos | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-objetivo-001.test.tsx` | Local (Vitest) | E29 | passou |
| C03 Outro adulto | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E16 | passou |
| C03 Outro adulto | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo001Test.kt` | Local (JVM, Gradle) | E30 | passou |
| C01 Lista | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo001ScreenTest.kt` | Local (JVM, Gradle) | E30 | passou |
| C02 Sem objetivos | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo001ScreenTest.kt` | Local (JVM, Gradle) | E30 | passou |
| C03 Outro adulto | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauObjetivo001ScreenTest.kt` | Local (JVM, Gradle) | E30 | passou |
| C03 Outro adulto | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-objetivo-001.test.tsx` | Local (Vitest) | E29 | passou |
| C01 Lista | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo001Tests.swift` | Local (swift test, macOS) | E32 | passou |
| C01 Lista | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/ObjetivosScreenTests.swift` | Local (swift test, macOS) | E32 | passou |
| C02 Sem objetivos | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo001Tests.swift` | Local (swift test, macOS) | E32 | passou |
| C02 Sem objetivos | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/ObjetivosScreenTests.swift` | Local (swift test, macOS) | E32 | passou |
| C03 Outro adulto | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo001Tests.swift` | Local (swift test, macOS) | E32 | passou |
| C03 Outro adulto | ios | screenshot (swift-snapshot-testing) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (xcodebuild, simulador) | E32 | passou |
| C03 Outro adulto | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/ObjetivosScreenTests.swift` | Local (swift test, macOS) | E32 | passou |
| C03 Outro adulto | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E29 | passou |
| C03 Outro adulto | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E27 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest, swift test e JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#256; suítes inteiras de and, ios, sau, web, depois da mudança do Sheet e do ActionDock |
| E4 | 2026-12-17 | `6d8a8ccd9` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#256; web: treinos 164, metas 104 e shell 80 testes; NavigationRail da r15 |
| E5 | 2026-12-17 | `14a35097b` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E6 | 2026-12-17 | `47ebbae5e` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E7 | 2026-12-17 | `e497788ac` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E8 | 2026-12-17 | `9d19388ca` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E9 | 2026-12-17 | `950a3033b` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E10 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E11 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E12 | 2026-12-17 | `ee0a1db28` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#317 (testes de tela de Objetivos e Medidas) |
| E13 | 2026-12-18 | `d47c12ac3` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#317 (captura web do estado novo da DEC-643, 99%) |
| E14 | 2026-12-18 | `d47c12ac3` | Local macOS: JVM (Gradle) e Vitest/Chromium | passou | PR titsch-guilherme/my-family-pal#317: app-android unit-jvm 743, web-app goals 104, workouts 248, ui-web 88 |
| E15 | 2026-12-18 | `7f6c61bf0` | Local macOS: JVM (Gradle) e Vitest | passou | PR titsch-guilherme/my-family-pal#317: depois da main com o Card novo; app-android unit-jvm 743, web-app goals 104, ui-web 88 |
| E16 | 2026-12-26 | `ccfc001d75` | Local Linux (nuvem): Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#838: serviço de saúde 304 (comandos) e 182 (consultas), web-app goals 152; as telas do web recapturadas e comparadas com o protótipo atual; a pessoa pedida nunca vira quem usa o app (DIV-2144, `membro-do-endereco.test.tsx`) |
| E17 | 2026-12-26 | `ccfc001d75` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | PR titsch-guilherme/my-family-pal#838: `:feature:goals` 253 testes, 0 falhas, sem mudança no app Android; a DIV-2095 (pessoa pedida, no Android) é do PR 829 |
| E18 | 2026-12-26 | `d42ec084b` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#794: pacote Goals do iPhone, 105 testes; desde esse commit não mudaram o requisito, os contratos, a tela, os componentes usados nem o pacote Goals; as capturas do iPhone são do PR 821 |
| E19 | 2026-12-26 | `9ad8b0d25a` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | PR titsch-guilherme/my-family-pal#829: app-android unit-jvm 835 (03) e 1344 (00); a tela não mostra nem grava os dados de quem usa o app no lugar da pessoa pedida, e a criação de um objetivo fecha quando ela saiu da família (DIV-2095, `MembroPedidoTest`) |
| E20 | 2026-12-26 | `e51367787` | Local macOS: swift test e xcodebuild (simulador) | passou | PR titsch-guilherme/my-family-pal#821: app-ios goals 165, core 134, snapshots 94; 328 capturas da tela refeitas e comparadas com o protótipo |
| E21 | 2026-12-26 | `e51367787` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#821: servico-saude command-side 302 e query-side 179; o serviço não muda no PR |
| E22 | 2026-12-26 | `e51367787` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#821: web-app goals 128, ui-web 135; capturas web claras da tela refeitas e comparadas com o protótipo; o web não muda no PR |
| E23 | 2026-12-26 | `e51367787` | Local macOS: JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#821: app-android unit-jvm 825, com as capturas Roborazzi da tela; o Android não muda no PR |
| E24 | 2026-12-30 | `610699a451` | Local (Vitest e capturas no Chromium) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: web-app: workouts 506, goals 180, ui-web 138, sem falha; capturas refeitas em `2cde7b2646` e, na tela `treinos-plano-visao-geral`, em `fc0be0b754`, em 97% ou mais; o código dessas telas não mudou até `610699a451` |
| E25 | 2026-12-30 | `610699a451` | Local (JVM, Gradle e capturas Roborazzi) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-android: 1.219 testes, sem falha; capturas refeitas no PR 1008 |
| E26 | 2026-12-30 | `610699a451` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-ios: Core 197, Workouts 623, Goals 204 e capturas do 03 138 testes, sem falha; capturas refeitas neste PR |
| E27 | 2026-12-30 | `9242a4904c` | Local (Vitest) | passou | [PR 1037](https://github.com/titsch-guilherme/my-family-pal/pull/1037); api-agente: 741 testes, sem falha |
| E28 | 2026-12-31 | `1e01a87d4d` | Local (JVM, Gradle, nuvem) | passou | [PR 1128](https://github.com/titsch-guilherme/my-family-pal/pull/1128); app-android: treinos, objetivos e design system 1513, sem falha; com a letra em 200%, os textos sob a barra de progresso não partem palavra (DIV-2657); visto no emulador do Air; as jornadas 03/02-objetivos e 63 passaram em dev no lote dos PRs 1127, 1128 e 1129 (`lote/android-2026-12-31`), `4b91879721` |
| E29 | 2027-01-01 | `a2bbc8a33a` | Local (Vitest e Chromium, nuvem) | passou | [PR 1153](https://github.com/titsch-guilherme/my-family-pal/pull/1153); web: treinos 516, objetivos 189, ui-web 144 e teclado 70, sem falha; o aviso fica acima do botão fixo (r43, DIV-2736); capturas refeitas e comparadas com o protótipo |
| E30 | 2027-01-01 | `6a5f16ec69` | Local (JVM, Gradle, nuvem) | passou | [PR 1151](https://github.com/titsch-guilherme/my-family-pal/pull/1151); app-android: treinos, objetivos e design system 1532, sem falha; o aviso fica acima do botão fixo (r43, DIV-2736); capturas da tela refeitas e comparadas com o protótipo |
| E31 | 2027-01-01 | `9e46a2c129` | Local (swift test no macOS; simuladores iPhone 18 Pro e 18 Pro Max) | passou | [PR 1157](https://github.com/titsch-guilherme/my-family-pal/pull/1157); app-ios: objetivos 212, sem falha; o aviso fica acima do botão fixo (r43, DIV-2736); capturas da tela comparadas com o protótipo |
| E32 | 2027-01-02 | `0c9c82cdea` | Local (swift test no macOS; simulador de iPhone, iOS 27.2) | passou | [PR 1310](https://github.com/titsch-guilherme/my-family-pal/pull/1310), rodada r48 no iPhone (DIV-2768); app-ios: objetivos 218 e 150 testes de captura do 03, sem falha; a lista aberta sem conexão e sem nada guardado diz que não há conexão e lê sozinha na volta (`SemConexaoTests`); capturas da tela comparadas com o protótipo |
| E33 | 2027-01-02 | `a9e2f582b0` | Dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | [PR 1310](https://github.com/titsch-guilherme/my-family-pal/pull/1310); jornadas 03/02 (objetivos e medidas), 03 e 63 contra dev. A rodada anterior, no mesmo SHA, não valeu: o app instalado estava sem assinatura e parou na tela de entrada |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-16 | Componente `ActionDock` 8b6041c4→d67f7589; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03 | — | E3 |
| V3 | 2026-12-17 | só web: Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03 | — | E4 |
| V4 | 2026-12-17 | só and: Componente `NavigationRail` falta em and, ios | C01, C02, C03 | — | E5 |
| V5 | 2026-12-18 | só and, web: Tela `saude-e-exercicios/Objetivos` 2e5e69d4→3f3266cf; Componente `NavigationRail` falta em ios | C01, C02, C03 | — | E14 |
| V6 | 2026-12-26 | só sau, web: Contrato `codigo/contratos/health/queries/ListGoals.v1.json` b97dc54f→7c6b4a38; Tela `saude-e-exercicios/Objetivos` 3f3266cf→d41b5bf0; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `SessionBar` novo; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03 | — | E16 |
| V7 | 2026-12-26 | só and: Contrato `codigo/contratos/health/queries/ListGoals.v1.json` falta em and, ios; Tela `saude-e-exercicios/Objetivos` falta em and, ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `SessionBar` falta em and, ios; Componente `Snackbar` falta em and, ios | C01, C02, C03 | — | E17 |
| V8 | 2026-12-26 | só ios: Contrato `codigo/contratos/health/queries/ListGoals.v1.json` falta em ios; Tela `saude-e-exercicios/Objetivos` falta em ios; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `SessionBar` falta em ios; Componente `Snackbar` falta em ios | C01, C02, C03 | — | E18 |
| V9 | 2026-12-30 | só web: Tela `saude-e-exercicios/Objetivos` d41b5bf0→20b03e47 | C01, C02, C03 | — | E24 |
| V10 | 2026-12-30 | só and: Tela `saude-e-exercicios/Objetivos` falta em and, ios | C01, C02, C03 | — | E25 |
| V11 | 2026-12-30 | só ios: Tela `saude-e-exercicios/Objetivos` falta em ios | C01, C02, C03 | — | E26 |
| V12 | 2026-12-31 | só and: Tela `saude-e-exercicios/Objetivos` 20b03e47→f4f3b1cc | C01, C02, C03 | — | E28 |
| V13 | 2027-01-01 | só web: Tela `saude-e-exercicios/Objetivos` f4f3b1cc→6e857dfc | C01, C02, C03 | — | E29 |
| V14 | 2027-01-01 | só and: Tela `saude-e-exercicios/Objetivos` falta em and, ios | C01, C02, C03 | — | E30 |
| V15 | 2027-01-01 | só ios: Tela `saude-e-exercicios/Objetivos` 6e857dfc→69ae61ef | C01, C02, C03 | — | E31 |
| V16 | 2027-01-01 | só and, web: Tela `saude-e-exercicios/Objetivos` falta em and, web | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E30 |
| V17 | 2027-01-02 | só ios: Tela `saude-e-exercicios/Objetivos` 69ae61ef→e2bbf301; Componente `SessionBar` ec1771b2→87ae3ed8 | C01, C02, C03 | — | E32 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
