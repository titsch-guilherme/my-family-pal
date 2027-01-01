---
id: VAL-RF-SAU-PROGRESSO-004
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
rf: RF-SAU-PROGRESSO-004
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-SAU-PROGRESSO-004 Excluir registro

Requisito: [RF-SAU-PROGRESSO-004](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario/README.md#rf-sau-progresso-004--excluir-registro) · capacidade `progresso` · matriz: [RF-SAU-PROGRESSO-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-PROGRESSO-004` | `3f537365dfe2928b` | E2 |
| Cenário | `Exclusão confirmada` | `bb38ac2a5954ea84` | E26 |
| Cenário | `Registro inicial` | `4f6490b6d55cabc9` | E2 |
| RN | `RN-SAU-PROGRESSO-004` | `108261bb3b5e35f0` | E2 |
| RN | `RN-SAU-PROGRESSO-006` | `47223a6baba0c5f3` | E2 |
| RN | `RN-SAU-PROGRESSO-007` | `9e861df8ea9a1f4e` | E2 |
| Contrato | `codigo/contratos/health/commands/DeleteProgressEntry.v1.json` | `ac92922d3334e704` | E2 |
| Contrato | `codigo/contratos/health/events/ProgressEntryDeleted.v1.json` | `c5af4842a4038dda` | E2 |
| Tela | `saude-e-exercicios/Progresso` | `fdd0ac5756bf6647` | E26 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E3 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `45548f5420e11dbb` | E18 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E18 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E18 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E2 |
| Componente | `ProgressChart` | `ef28c8f9dbbe13b6` | E2 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 |
| Componente | `Sheet` | `3bc0c698c67722db` | E3 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E18 |
| Componente | `StatGroup` | `cc5cce7564c42049` | E2 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-PROGRESSO-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Exclusão confirmada | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E22 | passou |
| C01 Exclusão confirmada | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso004Test.kt` | Local (JVM, Gradle) | E26 | passou |
| C01 Exclusão confirmada | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-004.test.tsx` | Local (Vitest) | E23 | passou |
| C02 Registro inicial | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivos-progresso.test.ts` | Local (Vitest) | E22 | passou |
| C02 Registro inicial | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso004Test.kt` | Local (JVM, Gradle) | E26 | passou |
| C01 Exclusão confirmada | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso004ScreenTest.kt` | Local (JVM, Gradle) | E26 | passou |
| C02 Registro inicial | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso004ScreenTest.kt` | Local (JVM, Gradle) | E26 | passou |
| C02 Registro inicial | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-004.test.tsx` | Local (Vitest) | E23 | passou |
| C01 Exclusão confirmada | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso004Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C01 Exclusão confirmada | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/ProgressoScreenTests.swift` | Local (swift test, macOS) | E24 | passou |
| C01 Exclusão confirmada | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E27 | passou |
| C02 Registro inicial | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso004Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C02 Registro inicial | ios | mockado (ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/ProgressoScreenTests.swift` | Local (swift test, macOS) | E24 | passou |
| C02 Registro inicial | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RodadaR41Tests.swift` | Local (swift test, macOS e Xcode, simulador de iPhone) | E24 | passou |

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
| E13 | 2026-12-18 | `d47c12ac3` | Local macOS: JVM (Gradle) e Vitest/Chromium | passou | PR titsch-guilherme/my-family-pal#317: app-android unit-jvm 743, web-app goals 104, workouts 248, ui-web 88 |
| E14 | 2026-12-18 | `7f6c61bf0` | Local macOS: JVM (Gradle) e Vitest | passou | PR titsch-guilherme/my-family-pal#317: depois da main com o Card novo; app-android unit-jvm 743, web-app goals 104, ui-web 88 |
| E15 | 2026-12-27 | `df2055b3cb` | Local Linux (nuvem): Vitest (serviço) | passou | PR titsch-guilherme/my-family-pal#906; command-side 324, query-side 183 |
| E16 | 2026-12-27 | `df2055b3cb` | Local (Vitest e captura do web, nuvem) | passou | PR titsch-guilherme/my-family-pal#906; suítes inteiras no web: workouts 485, goals 170, teclado 25; o app avisa quando o comando falha e mantém o que foi digitado (DIV-2180, DIV-2085); 31 capturas refeitas, ≥ 98,7% |
| E17 | 2026-12-27 | `18495538bf` | CI ci-app-android (JVM, na `main`) | passou | [run 52036698685](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52036698685), todos os módulos, já com o PR 894; o app Android não mudou depois |
| E18 | 2026-12-26 | `d42ec084b` | Local (swift test, macOS) | passou | [PR 794](https://github.com/titsch-guilherme/my-family-pal/pull/794): pacote Goals, 105 testes; o pacote não mudou depois; no Core mudaram sessão, navegação e componentes da alimentação, e a suíte não foi repetida |
| E19 | 2026-12-26 | `e51367787` | Local macOS: swift test e xcodebuild (simulador) | passou | PR titsch-guilherme/my-family-pal#821: app-ios goals 165, core 134, snapshots 94; 328 capturas da tela refeitas e comparadas com o protótipo |
| E20 | 2026-12-26 | `e51367787` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#821: web-app goals 128, ui-web 135; capturas web claras da tela refeitas e comparadas com o protótipo; o web não muda no PR |
| E21 | 2026-12-26 | `e51367787` | Local macOS: JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#821: app-android unit-jvm 825, com as capturas Roborazzi da tela; o Android não muda no PR |
| E22 | 2026-12-27 | `89c3d9073f` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#957: servico-saude command-side 328 e query-side 184, com a r41 |
| E23 | 2026-12-27 | `89c3d9073f` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#957: web goals 176; capturas de objetivos e medidas refeitas, de 99% a 100% do protótipo |
| E24 | 2026-12-27 | `a6ac1f49d0` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 955](https://github.com/titsch-guilherme/my-family-pal/pull/955), rodada r41: Core 162, Goals 201, Workouts 583, capturas do 03 137, Core no simulador 35 e 3 fluxos simulados |
| E25 | 2026-12-27 | `e28cdb0f2d` | dev (Maestro, simulador de iPhone) | passou | [PR 955](https://github.com/titsch-guilherme/my-family-pal/pull/955): jornada 05 do módulo 03 |
| E26 | 2026-12-28 | `48cdbd4dc4` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#960: app-android unit-jvm 1192 |
| E27 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02 | — | E2 |
| V2 | 2026-12-16 | Componente `ActionDock` 8b6041c4→d67f7589; Componente `Sheet` d93df143→3bc0c698 | C01, C02 | — | E3 |
| V3 | 2026-12-17 | só web: Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02 | — | E4 |
| V4 | 2026-12-17 | só and: Componente `NavigationRail` falta em and, ios | C01, C02 | — | E5 |
| V5 | 2026-12-18 | só and, web: Componente `Card` b0220584→45548f54; Componente `NavigationRail` falta em ios | C01, C02 | — | E14 |
| V6 | 2026-12-27 | só web: Tela `saude-e-exercicios/Progresso` 6f0f86d0→9f43ec4e; Componente `Card` falta em ios; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em ios; Componente `Snackbar` 40edabe7→4043294f | C01, C02 | — | E16 |
| V7 | 2026-12-27 | só and: Tela `saude-e-exercicios/Progresso` falta em and, ios; Componente `Card` falta em ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em ios; Componente `Snackbar` falta em and, ios | C01, C02 | — | E17 |
| V8 | 2026-12-27 | só ios: Tela `saude-e-exercicios/Progresso` falta em ios; Componente `Card` falta em ios; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `Snackbar` falta em ios | C01, C02 | — | E18 |
| V9 | 2026-12-27 | só sau: Cenário `Exclusão confirmada` 175891a8→bb38ac2a; Tela `saude-e-exercicios/Progresso` 9f43ec4e→9c383552 | C01 | — | E22 |
| V10 | 2026-12-27 | só web: Cenário `Exclusão confirmada` falta em and, ios, web; Tela `saude-e-exercicios/Progresso` falta em and, ios, web | C01, C02 | — | E23 |
| V11 | 2026-12-27 | só ios: Cenário `Exclusão confirmada` falta em and, ios; Tela `saude-e-exercicios/Progresso` falta em and, ios | C01, C02 | — | E24 |
| V12 | 2026-12-28 | só and: Cenário `Exclusão confirmada` falta em and; Tela `saude-e-exercicios/Progresso` falta em and | C01, C02 | — | E26 |
| V13 | 2027-01-01 | Tela `saude-e-exercicios/Progresso` 9c383552→fdd0ac57 | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E26 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
