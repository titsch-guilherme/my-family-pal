---
id: VAL-RF-SAU-PROGRESSO-008
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-PROGRESSO-008
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-SAU-PROGRESSO-008 Gordura corporal estimada pelas dobras

Requisito: [RF-SAU-PROGRESSO-008](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario/README.md#rf-sau-progresso-008--gordura-corporal-estimada-pelas-dobras) · capacidade `progresso` · matriz: [RF-SAU-PROGRESSO-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-PROGRESSO-008` | `441d7c1e50a49c66` | E3 |
| Cenário | `Estimativa a partir de 3 dobras` | `04e3e1440115326d` | E2 |
| Cenário | `Falta sexo ou data de nascimento` | `daee692a9bc23af6` | E3 |
| Cenário | `Perfil de saúde já preenchido` | `916f1af1cb4efdb1` | E3 |
| Cenário | `Dependente` | `d89bd6d5e86d1fd1` | E2 |
| Cenário | `Sempre estimado` | `e4b3582a3728a9be` | E2 |
| RN | `RN-SAU-PROGRESSO-010` | `8c4410a91105cbbf` | E3 |
| RN | `RN-SAU-PROGRESSO-011` | `8c0ea96abfe8a4c8` | E3 |
| Contrato | `codigo/contratos/health/events/BodyAssessmentRecorded.v1.json` | `39a1a95a1525c1fc` | E2 |
| Contrato | `codigo/contratos/health/queries/ListBodyAssessments.v1.json` | `cdef55538c246456` | E19 |
| Contrato | `codigo/contratos/health/commands/RecordBodyAssessment.v1.json` | `5cb28cdfcd3a8242` | E3 |
| Tela | `saude-e-exercicios/AvaliacaoCorporal` | `8a64180c4b20e21c` | E19 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E4 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E16 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-PROGRESSO-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Estimativa a partir de 3 dobras | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E17 | passou |
| C01 Estimativa a partir de 3 dobras | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso008Test.kt` | Local (JVM, Gradle) | E19 | passou |
| C01 Estimativa a partir de 3 dobras | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-008.test.tsx` | Local (Vitest) | E18 | passou |
| C03 Dependente | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E17 | passou |
| C03 Dependente | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso008Test.kt` | Local (JVM, Gradle) | E19 | passou |
| C03 Dependente | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-008.test.tsx` | Local (Vitest) | E18 | passou |
| C04 Sempre estimado | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E17 | passou |
| C04 Sempre estimado | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso008Test.kt` | Local (JVM, Gradle) | E19 | passou |
| C04 Sempre estimado | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-008.test.tsx` | Local (Vitest) | E18 | passou |
| C01 Estimativa a partir de 3 dobras | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso008Tests.swift` | Local (swift test, macOS) | E16 | passou |
| C03 Dependente | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso008Tests.swift` | Local (swift test, macOS) | E16 | passou |
| C04 Sempre estimado | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso008Tests.swift` | Local (swift test, macOS) | E16 | passou |
| C02 Falta sexo ou data de nascimento | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E17 | passou |
| C02 Falta sexo ou data de nascimento | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso008Test.kt` | Local (JVM, Gradle) | E19 | passou |
| C02 Falta sexo ou data de nascimento | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso008Tests.swift` | Local (swift test, macOS) | E16 | passou |
| C02 Falta sexo ou data de nascimento | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-008.test.tsx` | Local (Vitest) | E18 | passou |
| C03 Perfil de saúde já preenchido | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/health-profile.test.ts` | Local (Vitest) | E17 | passou |
| C03 Perfil de saúde já preenchido | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso008Test.kt` | Local (JVM, Gradle) | E19 | passou |
| C01 Estimativa a partir de 3 dobras | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso008ScreenTest.kt` | Local (JVM, Gradle) | E19 | passou |
| C03 Dependente | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso008ScreenTest.kt` | Local (JVM, Gradle) | E19 | passou |
| C04 Sempre estimado | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso008ScreenTest.kt` | Local (JVM, Gradle) | E19 | passou |
| C02 Falta sexo ou data de nascimento | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso008ScreenTest.kt` | Local (JVM, Gradle) | E19 | passou |
| C03 Perfil de saúde já preenchido | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso008ScreenTest.kt` | Local (JVM, Gradle) | E19 | passou |
| C03 Perfil de saúde já preenchido | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso008Tests.swift` | Local (swift test, macOS) | E16 | passou |
| C03 Perfil de saúde já preenchido | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-008.test.tsx` | Local (Vitest) | E18 | passou |
| C01 Estimativa a partir de 3 dobras | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso007ScreenTests.swift` | Local (swift test, macOS) | E16 | passou |
| C01 Estimativa a partir de 3 dobras | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E20 | passou |
| C02 Falta sexo ou data de nascimento | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso007ScreenTests.swift` | Local (swift test, macOS) | E16 | passou |
| C03 Perfil de saúde já preenchido | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso007ScreenTests.swift` | Local (swift test, macOS) | E16 | passou |
| C03 Dependente | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso007ScreenTests.swift` | Local (swift test, macOS) | E16 | passou |
| C04 Sempre estimado | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso007ScreenTests.swift` | Local (swift test, macOS) | E16 | passou |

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
| E16 | 2026-12-26 | `e51367787` | Local macOS: swift test e xcodebuild (simulador) | passou | PR titsch-guilherme/my-family-pal#821: app-ios goals 165, core 134, snapshots 94; 328 capturas da tela refeitas e comparadas com o protótipo |
| E17 | 2026-12-26 | `e51367787` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#821: servico-saude command-side 302 e query-side 179; o serviço não muda no PR |
| E18 | 2026-12-26 | `e51367787` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#821: web-app goals 128, ui-web 135; capturas web claras da tela refeitas e comparadas com o protótipo; o web não muda no PR |
| E19 | 2026-12-26 | `e51367787` | Local macOS: JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#821: app-android unit-jvm 825, com as capturas Roborazzi da tela; o Android não muda no PR |
| E20 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04 | — | E2 |
| V2 | 2026-12-13 | RF `RF-SAU-PROGRESSO-008` 50e014ef→441d7c1e; Cenário `Falta sexo ou data de nascimento` novo; Cenário `Perfil de saúde já preenchido` novo; Cenário `Falta sexo ou idade` retirado; RN `RN-SAU-PROGRESSO-010` 2d9d1716→8c4410a9; RN `RN-SAU-PROGRESSO-011` novo; Contrato `codigo/contratos/health/commands/RecordBodyAssessment.v1.json` 29744d43→5cb28cdf; Tela `saude-e-exercicios/AvaliacaoCorporal` 265e760e→87f0e6b7 | C01, C03, C04 | — | E3 |
| V3 | 2026-12-16 | Componente `ActionDock` 8b6041c4→d67f7589 | C01, C02, C03, C04 | — | E4 |
| V4 | 2026-12-17 | só web: Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03, C04 | — | E5 |
| V5 | 2026-12-17 | só and: Componente `NavigationRail` falta em and, ios | C01, C02, C03, C04 | — | E6 |
| V6 | 2026-12-25 | só ios: Contrato `codigo/contratos/health/queries/ListBodyAssessments.v1.json` 2f1e69fa→cdef5553; Tela `saude-e-exercicios/AvaliacaoCorporal` 87f0e6b7→4de3104e; Componente `NavigationRail` falta em ios | C01, C02, C03, C04 | — | E16 |
| V7 | 2026-12-25 | só sau: Contrato `codigo/contratos/health/queries/ListBodyAssessments.v1.json` falta em and, sau, web; Tela `saude-e-exercicios/AvaliacaoCorporal` falta em and, web | C01, C02, C03, C04 | — | E17 |
| V8 | 2026-12-25 | só web: Contrato `codigo/contratos/health/queries/ListBodyAssessments.v1.json` falta em and, web; Tela `saude-e-exercicios/AvaliacaoCorporal` falta em and, web | C01, C02, C03, C04 | — | E18 |
| V9 | 2026-12-25 | só and: Contrato `codigo/contratos/health/queries/ListBodyAssessments.v1.json` falta em and; Tela `saude-e-exercicios/AvaliacaoCorporal` falta em and | C01, C02, C03, C04 | — | E19 |
| V10 | 2027-01-01 | Tela `saude-e-exercicios/AvaliacaoCorporal` 4de3104e→8a64180c | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C04: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E19 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|
| C02 Falta sexo ou idade | 2026-12-13 | V2 | E3 | passou |

## 6. Desvios e observações

Nenhum.
