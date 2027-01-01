---
id: VAL-RF-SAU-PROGRESSO-007
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-PROGRESSO-007
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-SAU-PROGRESSO-007 Registrar uma avaliação corporal (várias medidas na mesma data; 3 ou 7 dobras, circunferências)

Requisito: [RF-SAU-PROGRESSO-007](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario/README.md#rf-sau-progresso-007--registrar-uma-avaliação-corporal) · capacidade `progresso` · matriz: [RF-SAU-PROGRESSO-007](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-PROGRESSO-007` | `de7676848379f09e` | E2 |
| Cenário | `Avaliação de 3 dobras` | `1611dd98fae1f486` | E2 |
| Cenário | `Avaliação de 7 dobras` | `93c7667d4b58c576` | E2 |
| Cenário | `Circunferências` | `3f444357e55d147a` | E2 |
| Cenário | `Protocolo incompleto` | `f92ab62209fd1aa6` | E2 |
| Cenário | `Medida fora do limite` | `172e66558b6f8193` | E2 |
| Cenário | `Conta para os objetivos` | `64a087c133994cd1` | E2 |
| RN | `RN-SAU-PROGRESSO-009` | `718226291a59527b` | E2 |
| Contrato | `codigo/contratos/health/events/BodyAssessmentDeleted.v1.json` | `e18dd00549e5be63` | E2 |
| Contrato | `codigo/contratos/health/events/BodyAssessmentRecorded.v1.json` | `39a1a95a1525c1fc` | E2 |
| Contrato | `codigo/contratos/health/commands/DeleteBodyAssessment.v1.json` | `3febaf51ca51c685` | E2 |
| Contrato | `codigo/contratos/health/queries/ListBodyAssessments.v1.json` | `cdef55538c246456` | E18 |
| Contrato | `codigo/contratos/health/events/ProgressEntryDeleted.v1.json` | `c5af4842a4038dda` | E2 |
| Contrato | `codigo/contratos/health/events/ProgressRecorded.v1.json` | `568a86a898c9f878` | E18 |
| Contrato | `codigo/contratos/health/commands/RecordBodyAssessment.v1.json` | `5cb28cdfcd3a8242` | E3 |
| Tela | `saude-e-exercicios/AvaliacaoCorporal` | `8a64180c4b20e21c` | E18 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E4 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E18 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-PROGRESSO-007` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Avaliação de 3 dobras | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E17 | passou |
| C01 Avaliação de 3 dobras | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso007Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C01 Avaliação de 3 dobras | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-007.test.tsx` | Local (Vitest) | E25 | passou |
| C02 Avaliação de 7 dobras | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E17 | passou |
| C02 Avaliação de 7 dobras | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso007Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C02 Avaliação de 7 dobras | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-007.test.tsx` | Local (Vitest) | E25 | passou |
| C03 Circunferências | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E17 | passou |
| C03 Circunferências | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso007Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C03 Circunferências | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-007.test.tsx` | Local (Vitest) | E25 | passou |
| C04 Protocolo incompleto | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E17 | passou |
| C04 Protocolo incompleto | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso007Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C04 Protocolo incompleto | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-007.test.tsx` | Local (Vitest) | E25 | passou |
| C05 Medida fora do limite | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E17 | passou |
| C05 Medida fora do limite | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso007Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C05 Medida fora do limite | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-007.test.tsx` | Local (Vitest) | E25 | passou |
| C06 Conta para os objetivos | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E17 | passou |
| C06 Conta para os objetivos | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso007Test.kt` | Local (JVM, Gradle) | E24 | passou |
| C01 Avaliação de 3 dobras | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso007ScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C02 Avaliação de 7 dobras | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso007ScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C03 Circunferências | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso007ScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C04 Protocolo incompleto | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso007ScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C05 Medida fora do limite | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso007ScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C06 Conta para os objetivos | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso007ScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C06 Conta para os objetivos | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso008ScreenTest.kt` | Local (JVM, Gradle) | E24 | passou |
| C06 Conta para os objetivos | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-007.test.tsx` | Local (Vitest) | E25 | passou |
| C01 Avaliação de 3 dobras | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso007Tests.swift` | Local (swift test, macOS) | E29 | passou |
| C01 Avaliação de 3 dobras | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso007ScreenTests.swift` | Local (swift test, macOS) | E29 | passou |
| C01 Avaliação de 3 dobras | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E22 | passou |
| C02 Avaliação de 7 dobras | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso007Tests.swift` | Local (swift test, macOS) | E29 | passou |
| C02 Avaliação de 7 dobras | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso007ScreenTests.swift` | Local (swift test, macOS) | E29 | passou |
| C03 Circunferências | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso007Tests.swift` | Local (swift test, macOS) | E29 | passou |
| C03 Circunferências | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso007ScreenTests.swift` | Local (swift test, macOS) | E29 | passou |
| C04 Protocolo incompleto | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso007Tests.swift` | Local (swift test, macOS) | E29 | passou |
| C04 Protocolo incompleto | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso007ScreenTests.swift` | Local (swift test, macOS) | E29 | passou |
| C05 Medida fora do limite | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso007Tests.swift` | Local (swift test, macOS) | E29 | passou |
| C05 Medida fora do limite | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso007ScreenTests.swift` | Local (swift test, macOS) | E29 | passou |
| C06 Conta para os objetivos | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso007Tests.swift` | Local (swift test, macOS) | E29 | passou |
| C06 Conta para os objetivos | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso007ScreenTests.swift` | Local (swift test, macOS) | E29 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `23ebc0cd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android) | passou | branch `claude/project-thread-22hh4j` (serviço, web-app e app-android do módulo 03 integrados); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+38, Android 376 JVM com 200 capturas Roborazzi; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E2 | 2026-12-13 | `0e9525a1` | Local (swift test, macOS) | passou | branch `claude/project-thread-22hh4j` (módulo 03 completo: serviço, web-app, app-android e app-ios; auditoria final de desenvolvimento); ainda sem PR. Suítes: serviço 162+72, web-app 116+59+48, Android 385 JVM (200 Roborazzi) e 2 Maestro, iOS 42+124+69 swift test, 85 snapshots (680 capturas) e 3 Maestro; todas passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E3 | 2026-12-13 | `3a3b6ce4` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e swift-snapshot-testing (iOS), Maestro nas variantes mock | passou | branch `claude/project-thread-22hh4j` (fechamento do módulo 03 após r13-r15, correções do code review e PR 65); ainda sem PR. Suítes: serviço 193+85, web-app 122+94+49, Android 403 JVM (200 Roborazzi) e Maestro 2/2 na variante mock, iOS 57+129+83, 85 snapshots e Maestro 3/3 na variante mock; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/` |
| E4 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest, swift test e JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#256; suítes inteiras de and, ios, sau, web, depois da mudança do Sheet e do ActionDock |
| E5 | 2026-12-17 | `6d8a8ccd9` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#256; web: treinos 164, metas 104 e shell 80 testes; NavigationRail da r15 |
| E6 | 2026-12-17 | `14a35097b` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E7 | 2026-12-17 | `47ebbae5e` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E8 | 2026-12-17 | `e497788ac` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E9 | 2026-12-17 | `9d19388ca` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E10 | 2026-12-17 | `950a3033b` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E11 | 2026-12-17 | `ece153794` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E12 | 2026-12-17 | `b78968cee` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E13 | 2026-12-17 | `ee0a1db28` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#317 (testes de tela de Objetivos e Medidas) |
| E14 | 2026-12-18 | `d47c12ac3` | Local macOS: JVM (Gradle) e Vitest/Chromium | passou | PR titsch-guilherme/my-family-pal#317: app-android unit-jvm 743, web-app goals 104, workouts 248, ui-web 88 |
| E15 | 2026-12-18 | `7f6c61bf0` | Local macOS: JVM (Gradle) e Vitest | passou | PR titsch-guilherme/my-family-pal#317: depois da main com o Card novo; app-android unit-jvm 743, web-app goals 104, ui-web 88 |
| E16 | 2026-12-26 | `9e77a964b` | Local Linux: JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#794: app-android unit-jvm 823; "Ver medidas" tira a avaliação salva da pilha (DIV-1627) |
| E17 | 2026-12-26 | `4d47fde41` | Local Linux: Vitest | passou | PR titsch-guilherme/my-family-pal#794: servico-saude command-side 302 e query-side 178, web-app goals 126; contratos e tela mudados depois da E4 |
| E18 | 2026-12-26 | `d42ec084b` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#794: pacote Goals do iPhone, 105 testes; o código do iPhone não muda no PR |
| E19 | 2026-12-26 | `40a243ecd` | Local Linux: JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#794: app-android unit-jvm 825 (03) e 1334 (00); "Registrar medida" abre uma avaliação nova também pelo atalho "Medidas" (DIV-1974) |
| E20 | 2026-12-26 | `0a349a9f32` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | PR titsch-guilherme/my-family-pal#829: app-android unit-jvm 832 (03); a tela não mostra nem grava os dados de quem usa o app no lugar da pessoa pedida (DIV-2095, `MembroPedidoTest`) |
| E21 | 2026-12-26 | `e51367787` | Local macOS: swift test e xcodebuild (simulador) | passou | PR titsch-guilherme/my-family-pal#821: app-ios goals 165, core 134, snapshots 94; 328 capturas da tela refeitas e comparadas com o protótipo |
| E22 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |
| E23 | 2026-12-31 | `1e01a87d4d` | Local (JVM, Gradle, nuvem) | passou | [PR 1128](https://github.com/titsch-guilherme/my-family-pal/pull/1128); app-android: treinos, objetivos e design system 1513, sem falha; o voltar do sistema recua um passo da avaliação (DIV-2656); visto no emulador do Air; a jornada 03/08 passou em dev no lote dos PRs 1127, 1128 e 1129 (`lote/android-2026-12-31`), `4b91879721` |
| E24 | 2027-01-01 | `9eebce6413` | Local (JVM, Gradle, nuvem) | passou | [PR 1155](https://github.com/titsch-guilherme/my-family-pal/pull/1155); app-android: treinos, objetivos e design system 1534, sem falha; o Android e o web não mudam nesta tela; a DIV-237 é do iPhone |
| E25 | 2027-01-01 | `9eebce6413` | Local (Vitest e Chromium, nuvem) | passou | [PR 1155](https://github.com/titsch-guilherme/my-family-pal/pull/1155); web: treinos 518, objetivos 190, ui-web 144 e teclado 70; api-agente 800; sem falha; o Android e o web não mudam nesta tela; a DIV-237 é do iPhone |
| E26 | 2027-01-01 | `9c35d609b7` | Local (swift test no macOS e Xcode, simulador de iPhone) | passou | [PR 1155](https://github.com/titsch-guilherme/my-family-pal/pull/1155), em lote com o PR 1157; app-ios: core 208, objetivos 213 e treinos 645 testes, 3 fluxos Mock e 142 capturas do módulo, sem falha; a avaliação recém-salva espera todos os registros do comando (DIV-237) |
| E27 | 2027-01-01 | `9c35d609b7` | Dev (Maestro, simuladores de iPhone do Air) | passou | [PR 1155](https://github.com/titsch-guilherme/my-family-pal/pull/1155), em lote; jornada 03/08 contra dev, na primeira tentativa |
| E28 | 2027-01-01 | `dc82ae683d` | Dev (Maestro, emulador Android do Air) | passou | [PR 1155](https://github.com/titsch-guilherme/my-family-pal/pull/1155), em lote; jornada 03/08 contra dev |
| E29 | 2027-01-01 | `9d529a11c1` | Local (swift test no macOS e Xcode, simulador de iPhone) | passou | [PR 1252](https://github.com/titsch-guilherme/my-family-pal/pull/1252); app-ios: core 217, objetivos 216 e 146 capturas do módulo, sem falha; a linha do passo fica alinhada ao título nas telas largas, como no protótipo, e as 72 capturas da avaliação passam na comparação |
| E30 | 2027-01-01 | `de4f8561dc` | Dev (Maestro, simulador de iPhone do Air) | passou | [PR 1252](https://github.com/titsch-guilherme/my-family-pal/pull/1252); jornada 03/08 contra dev, na primeira tentativa; a 01/01 passou em `9d529a11c1` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04, C05, C06 | — | E2 |
| V2 | 2026-12-13 | Contrato `codigo/contratos/health/commands/RecordBodyAssessment.v1.json` 29744d43→5cb28cdf; Tela `saude-e-exercicios/AvaliacaoCorporal` 265e760e→87f0e6b7 | C01, C02, C03, C04, C05, C06 | — | E3 |
| V3 | 2026-12-16 | Componente `ActionDock` 8b6041c4→d67f7589 | C01, C02, C03, C04, C05, C06 | — | E4 |
| V4 | 2026-12-17 | só web: Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03, C04, C05, C06 | — | E5 |
| V5 | 2026-12-17 | só and: Componente `NavigationRail` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E6 |
| V6 | 2026-12-26 | só and: Contrato `codigo/contratos/health/queries/ListBodyAssessments.v1.json` 2f1e69fa→cdef5553; Contrato `codigo/contratos/health/events/ProgressRecorded.v1.json` 3d9d807a→568a86a8; Tela `saude-e-exercicios/AvaliacaoCorporal` 87f0e6b7→4de3104e; Componente `NavigationRail` falta em ios | C01, C02, C03, C04, C05, C06 | — | E16 |
| V7 | 2026-12-26 | só sau, web: Contrato `codigo/contratos/health/queries/ListBodyAssessments.v1.json` falta em ios, sau, web; Contrato `codigo/contratos/health/events/ProgressRecorded.v1.json` falta em ios, sau, web; Tela `saude-e-exercicios/AvaliacaoCorporal` falta em ios, web; Componente `NavigationRail` falta em ios | C01, C02, C03, C04, C05, C06 | — | E17 |
| V8 | 2026-12-26 | só ios: Contrato `codigo/contratos/health/queries/ListBodyAssessments.v1.json` falta em ios; Contrato `codigo/contratos/health/events/ProgressRecorded.v1.json` falta em ios; Tela `saude-e-exercicios/AvaliacaoCorporal` falta em ios; Componente `NavigationRail` falta em ios | C01, C02, C03, C04, C05, C06 | — | E18 |
| V9 | 2027-01-01 | Tela `saude-e-exercicios/AvaliacaoCorporal` 4de3104e→8a64180c | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C04: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C05: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C06: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E18 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
