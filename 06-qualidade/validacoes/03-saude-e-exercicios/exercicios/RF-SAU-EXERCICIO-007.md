---
id: VAL-RF-SAU-EXERCICIO-007
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-EXERCICIO-007
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-30
---

# Validação — RF-SAU-EXERCICIO-007 Vídeo de execução do exercício (link do YouTube da família)

Requisito: [RF-SAU-EXERCICIO-007](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario/README.md#rf-sau-exercicio-007--vídeo-de-execução-do-exercício) · capacidade `exercicios` · matriz: [RF-SAU-EXERCICIO-007](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXERCICIO-007` | `684dd675e3cb594a` | E1 |
| Cenário | `Adicionar o vídeo` | `716d502dfde5ab36` | E1 |
| Cenário | `Só a família vê` | `8671eae7709faed8` | E1 |
| Cenário | `Link que não é do YouTube` | `b9a683db9a58cda1` | E1 |
| Cenário | `Abrir o vídeo` | `3b052c88d368df90` | E1 |
| Cenário | `Trocar ou tirar o vídeo` | `162b7eb08a2ef015` | E1 |
| Cenário | `Na execução` | `cf2808fed919a093` | E1 |
| RN | `RN-SAU-EXERCICIO-009` | `5558b2a077f233a0` | E1 |
| Contrato | `codigo/contratos/health/events/ExerciseVideoSet.v1.json` | `d2bd049d7b64ffc8` | E1 |
| Contrato | `codigo/contratos/health/queries/GetExercise.v1.json` | `2a82bee5fd2ea246` | E7 |
| Contrato | `codigo/contratos/health/commands/SetExerciseVideo.v1.json` | `53b7ce2c6af98d08` | E1 |
| Tela | `saude-e-exercicios/BibliotecaExercicios` | `055145cdb1055049` | E11 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E1 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `Card` | `45548f5420e11dbb` | E1 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E1 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E1 |
| Componente | `Field` | `d52ff7b13a7cc200` | E1 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 |
| Componente | `MuscleMap` | `e811b723aa42df93` | E1 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E1 |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXERCICIO-007` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Adicionar o vídeo | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E4 | passou |
| C01 Adicionar o vídeo | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E4 | passou |
| C01 Adicionar o vídeo | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-007.test.tsx` | Local (Vitest) | E9 | passou |
| C01 Adicionar o vídeo | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E9 | passou |
| C01 Adicionar o vídeo | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio007Test.kt` | Local (JVM, Gradle) | E10 | passou |
| C01 Adicionar o vídeo | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio007Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C01 Adicionar o vídeo | ios | screenshot (swift-snapshot-testing, comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (simulador iPhone 18 Pro Max) | E11 | passou |
| C01 Adicionar o vídeo | agente | unidade | `codigo/servicos/api-agente/tests/conversations/workouts.test.ts` | Local (Vitest) | E6 | passou |
| C02 Só a família vê | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E4 | passou |
| C02 Só a família vê | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E4 | passou |
| C02 Só a família vê | web | N/A | N/A — sem camada do web na tabela de casos: quem separa as famílias é o serviço | — | — | — |
| C02 Só a família vê | and | N/A | N/A — sem camada do app na tabela de casos: quem separa as famílias é o serviço | — | — | — |
| C02 Só a família vê | ios | N/A | N/A — sem camada do app na tabela de casos: quem separa as famílias é o serviço | — | — | — |
| C03 Link que não é do YouTube | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E4 | passou |
| C03 Link que não é do YouTube | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-007.test.tsx` | Local (Vitest) | E9 | passou |
| C03 Link que não é do YouTube | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio007Test.kt` | Local (JVM, Gradle) | E10 | passou |
| C03 Link que não é do YouTube | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio007Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C03 Link que não é do YouTube | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio007Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C03 Link que não é do YouTube | ios | screenshot (swift-snapshot-testing, comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/WorkoutsSnapshotTests.swift` | Local (simulador iPhone 18 Pro Max) | E11 | passou |
| C04 Abrir o vídeo | sau | N/A | N/A — sem camada do serviço na tabela de casos: é só da tela | — | — | — |
| C04 Abrir o vídeo | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-007.test.tsx` | Local (Vitest) | E9 | passou |
| C04 Abrir o vídeo | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio007Test.kt` | Local (JVM, Gradle) | E10 | passou |
| C04 Abrir o vídeo | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio007Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C05 Trocar ou tirar o vídeo | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E4 | passou |
| C05 Trocar ou tirar o vídeo | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicios.test.ts` | Local (Vitest) | E4 | passou |
| C05 Trocar ou tirar o vídeo | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-007.test.tsx` | Local (Vitest) | E9 | passou |
| C05 Trocar ou tirar o vídeo | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExercicio007Test.kt` | Local (JVM, Gradle) | E10 | passou |
| C05 Trocar ou tirar o vídeo | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio007Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C06 Na execução | sau | N/A | N/A — sem camada do serviço na tabela de casos: é só da tela | — | — | — |
| C06 Na execução | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-exercicio-007.test.tsx` | Local (Vitest) | E9 | passou |
| C06 Na execução | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E10 | passou |
| C06 Na execução | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExercicio007Tests.swift` | Local (swift test, macOS) | E11 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-23 | `8134625b4` | Local Linux (nuvem): Vitest (contratos 500; serviço: command-side 246, query-side 103; web-app: workouts, goals, ui-web), teclado e capturas no Chromium | passou | branch `claude/video-do-exercicio` (TRE-14, vídeo do exercício no serviço e no web); PR a abrir |
| E2 | 2026-12-24 | `d8ebaf719` | Local Linux (nuvem): Vitest (contratos 596; serviço: command-side 259, query-side 122; web-app: workouts 314, goals 116, ui-web 117) e capturas no Chromium | passou | [PR 439](https://github.com/titsch-guilherme/my-family-pal/pull/439), com a `main` em `141fb32fa` |
| E3 | 2026-12-24 | `2a7474804` | Local Linux (nuvem): Vitest (api-agente) | passou | [PR 439](https://github.com/titsch-guilherme/my-family-pal/pull/439), com a `main` em `b59d4c16a` |
| E4 | 2026-12-26 | `7a02a887c` | Local Linux (nuvem): JVM (Gradle, Roborazzi) e Vitest | passou | [PR 811](https://github.com/titsch-guilherme/my-family-pal/pull/811); app-android unit-jvm 850; serviço de saúde 302 e 179, web-app workouts 411 |
| E5 | 2026-12-25 | `325a22391` | Local Linux (nuvem): capturas no Chromium | passou | [PR 774](https://github.com/titsch-guilherme/my-family-pal/pull/774), depois do contrato `GetExercise` atual |
| E6 | 2026-12-26 | `7a02a887c` | Local Linux (nuvem): Vitest (api-agente) | passou | [PR 811](https://github.com/titsch-guilherme/my-family-pal/pull/811), `tests/conversations/workouts.test.ts` |
| E7 | 2026-12-26 | `e2c1df03e` | Local (swift test, macOS) | passou | [PR 802](https://github.com/titsch-guilherme/my-family-pal/pull/802), `main` em `e2c1df03e`: Workouts 267, Goals 105; o iPhone ainda não tem o vídeo do exercício |
| E8 | 2026-12-26 | `961d0fa405` | Local (swift test, macOS; capturas no simulador iPhone 18 Pro Max) | passou | [PR 911](https://github.com/titsch-guilherme/my-family-pal/pull/911), branch `claude/historico-e-recordes-ios`; app-ios workouts 300, goals 105, core 131, capturas 99 e 3 jornadas simuladas do Maestro |
| E9 | 2026-12-30 | `610699a451` | Local (Vitest e capturas no Chromium) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: web-app: workouts 506, goals 180, ui-web 138, sem falha; capturas refeitas em `2cde7b2646` e, na tela `treinos-plano-visao-geral`, em `fc0be0b754`, em 97% ou mais; o código dessas telas não mudou até `610699a451` |
| E10 | 2026-12-30 | `610699a451` | Local (JVM, Gradle e capturas Roborazzi) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-android: 1.219 testes, sem falha; capturas refeitas no PR 1008 |
| E11 | 2026-12-30 | `610699a451` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-ios: Core 197, Workouts 623, Goals 204 e capturas do 03 138 testes, sem falha; capturas refeitas neste PR |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-23 | validação inicial | C01, C02, C03, C04, C05, C06 | — | E1 |
| V2 | 2026-12-24 | Tela `saude-e-exercicios/BibliotecaExercicios` 4daa60d8→74642d7f | C01, C02, C03, C04, C05, C06 | — | E2 |
| V3 | 2026-12-26 | só and, sau, web: Contrato `codigo/contratos/health/queries/GetExercise.v1.json` 198b3c57→2a82bee5 | C01, C02, C03, C04, C05, C06 | — | E4 |
| V4 | 2026-12-26 | só agente: Contrato `codigo/contratos/health/queries/GetExercise.v1.json` falta em agente, ios | C01 | — | E6 |
| V5 | 2026-12-26 | só ios: Contrato `codigo/contratos/health/queries/GetExercise.v1.json` falta em ios | — | C01: sem código no iPhone; C02: sem código no iPhone; C03: sem código no iPhone; C04: sem código no iPhone; C05: sem código no iPhone; C06: sem código no iPhone | E7 |
| V6 | 2026-12-30 | só web: Tela `saude-e-exercicios/BibliotecaExercicios` 74642d7f→055145cd | C01, C02, C03, C04, C05, C06 | — | E9 |
| V7 | 2026-12-30 | só and: Tela `saude-e-exercicios/BibliotecaExercicios` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E10 |
| V8 | 2026-12-30 | só ios: Tela `saude-e-exercicios/BibliotecaExercicios` falta em ios | C01, C02, C03, C04, C05, C06 | — | E11 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
