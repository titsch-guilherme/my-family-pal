---
id: VAL-RF-SAU-TREINO-019
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario]
afeta: [servico-saude, web-app, app-ios, app-android]
rf: RF-SAU-TREINO-019
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-26
---

# Validação — RF-SAU-TREINO-019 Padrões de série do membro

Requisito: [RF-SAU-TREINO-019](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-019--padrões-de-série-do-membro) · capacidade `treinos` · matriz: [RF-SAU-TREINO-019](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-TREINO-019` | `5b4debcbe230fda5` | E1 |
| Cenário | `Mudar os padrões` | `527e2ccea0792c85` | E1 |
| Cenário | `Exercício por tempo` | `d5bc14498049d89e` | E1 |
| Cenário | `Sem preferência` | `6625d2de679c292f` | E1 |
| Cenário | `Padrões de quem monta para outro` | `e113ce3dfea13b40` | E1 |
| Cenário | `Responsável define os do dependente` | `787e2e2ed853b675` | E1 |
| Cenário | `Valor fora do limite` | `a3fe600784e965cd` | E1 |
| Cenário | `Outro adulto não muda os padrões` | `5f8b067e844eabd6` | E1 |
| Cenário | `Exercício com cronômetro (proposta, 2026-12-24)` | `b0509eb4436a7724` | E1 |
| RN | `RN-SAU-TREINO-019` | `a402d4f1c2841499` | E1 |
| Contrato | `codigo/contratos/health/queries/GetTrainingDefaults.v1.json` | `4ed4834061c53e45` | E1 |
| Contrato | `codigo/contratos/health/commands/SetTrainingDefaults.v1.json` | `7ae060c376b28275` | E1 |
| Contrato | `codigo/contratos/health/events/TrainingDefaultsSet.v1.json` | `766d4d016b45b1ec` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-TREINO-019` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Mudar os padrões | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-019.test.ts` | Local (Vitest) | E1 | passou |
| C01 Mudar os padrões | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-treino-019.test.ts` | Local (Vitest) | E1 | passou |
| C03 Sem preferência | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-treino-019.test.ts` | Local (Vitest) | E1 | passou |
| C05 Responsável define os do dependente | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-019.test.ts` | Local (Vitest) | E1 | passou |
| C05 Responsável define os do dependente | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-treino-019.test.ts` | Local (Vitest) | E1 | passou |
| C06 Valor fora do limite | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-019.test.ts` | Local (Vitest) | E1 | passou |
| C07 Outro adulto não muda os padrões | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-019.test.ts` | Local (Vitest) | E1 | passou |
| C02 Exercício por tempo | sau |  | N/A — o app aplica os padrões ao exercício novo; o serviço só os guarda e devolve por membro |  |  |  |
| C04 Padrões de quem monta para outro | sau |  | N/A — o app aplica os padrões ao exercício novo; o serviço só os guarda e devolve por membro |  |  |  |
| C08 Exercício com cronômetro (proposta, 2026-12-24) | sau |  | N/A — o app aplica os padrões ao exercício novo; o serviço só os guarda e devolve por membro |  |  |  |
| C01 Mudar os padrões | web | unitário | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-019.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Exercício por tempo | web | unitário | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-019.test.tsx` | Local (Vitest) | E1 | passou |
| C08 Exercício com cronômetro (proposta, 2026-12-24) | web | unitário | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-019.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Mudar os padrões | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/family/tests/rf-sau-treino-019.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Mudar os padrões | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-019.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Exercício por tempo | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-019.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Sem preferência | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-019.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Padrões de quem monta para outro | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-019.test.tsx` | Local (Vitest) | E1 | passou |
| C05 Responsável define os do dependente | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/family/tests/rf-sau-treino-019.test.tsx` | Local (Vitest) | E1 | passou |
| C05 Responsável define os do dependente | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-019.test.tsx` | Local (Vitest) | E1 | passou |
| C06 Valor fora do limite | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/family/tests/rf-sau-treino-019.test.tsx` | Local (Vitest) | E1 | passou |
| C07 Outro adulto não muda os padrões | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/family/tests/rf-sau-treino-019.test.tsx` | Local (Vitest) | E1 | passou |
| C08 Exercício com cronômetro (proposta, 2026-12-24) | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-019.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Mudar os padrões | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C05 Responsável define os do dependente | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C06 Valor fora do limite | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C01 Mudar os padrões | ios | unitário (regras do treino, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino019Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C02 Exercício por tempo | ios | unitário (regras do treino, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino019Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C08 Exercício com cronômetro (proposta, 2026-12-24) | ios | unitário (regras do treino, sem tela) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino019Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C01 Mudar os padrões | ios | mockado (LibraryModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino019Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C02 Exercício por tempo | ios | mockado (LibraryModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino019Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C03 Sem preferência | ios | mockado (LibraryModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino019Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C04 Padrões de quem monta para outro | ios | mockado (LibraryModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino019Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C05 Responsável define os do dependente | ios | mockado (LibraryModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino019Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C08 Exercício com cronômetro (proposta, 2026-12-24) | ios | mockado (LibraryModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino019Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C01 Mudar os padrões | ios | mockado (TrainingDefaultsModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfSauTreino019Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C05 Responsável define os do dependente | ios | mockado (TrainingDefaultsModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfSauTreino019Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C06 Valor fora do limite | ios | mockado (TrainingDefaultsModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfSauTreino019Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C07 Outro adulto não muda os padrões | ios | mockado (TrainingDefaultsModel + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfSauTreino019Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C01 Mudar os padrões | ios | screenshot (swift-snapshot-testing) | `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json` | Local (simulador de iPhone) | E2 | passou |
| C05 Responsável define os do dependente | ios | screenshot (swift-snapshot-testing) | `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json` | Local (simulador de iPhone) | E2 | passou |
| C06 Valor fora do limite | ios | screenshot (swift-snapshot-testing) | `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json` | Local (simulador de iPhone) | E2 | passou |
| C01 Mudar os padrões | and | unitário | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino019Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C02 Exercício por tempo | and | unitário | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino019Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C08 Exercício com cronômetro (proposta, 2026-12-24) | and | unitário | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino019Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C01 Mudar os padrões | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino019ScreenTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C02 Exercício por tempo | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino019ScreenTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C03 Sem preferência | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino019ScreenTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C04 Padrões de quem monta para outro | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino019ScreenTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C05 Responsável define os do dependente | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino019ScreenTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C08 Exercício com cronômetro (proposta, 2026-12-24) | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino019ScreenTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C01 Mudar os padrões | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfSauTreino019Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C05 Responsável define os do dependente | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfSauTreino019Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C06 Valor fora do limite | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfSauTreino019Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C07 Outro adulto não muda os padrões | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfSauTreino019Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C01 Mudar os padrões | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json` | Local (Roborazzi) | E6 | passou |
| C05 Responsável define os do dependente | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json` | Local (Roborazzi) | E6 | passou |
| C06 Valor fora do limite | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json` | Local (Roborazzi) | E6 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `a07f63165` | Local (Vitest; capturas no Chromium) | passou | [PR 505](https://github.com/titsch-guilherme/my-family-pal/pull/505); command-side 258, query-side 122, workouts 306, family 198, teclado 16; capturas das folhas de 99,8% a 100% |
| E2 | 2026-12-24 | `dbccb5e13` | Local (swift test, macOS; capturas no simulador) | passou | [PR 598](https://github.com/titsch-guilherme/my-family-pal/pull/598); Family 242, Workouts 262, Goals 104, capturas 129 do 01 e 92 do 03; telas novas de 98,0% a 99,4% |
| E3 | 2026-12-24 | `a9526f0ac` | Local (JVM, Gradle) | passou | [PR 540](https://github.com/titsch-guilherme/my-family-pal/pull/540); unit-jvm do 03 (796), do 01 (2302) e do 00 (1300); capturas das folhas de 98,0% a 98,6%; em `10baee8f9`, depois da correção do espaço do aviso: unit-jvm do 03 (797) e Maestro simulado 2 de 2 |
| E4 | 2026-12-26 | `38d6599b7` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | [PR 540](https://github.com/titsch-guilherme/my-family-pal/pull/540); unit-jvm do 03 (846), do 01 (2951) e do 00 (1372); capturas das folhas refeitas |
| E5 | 2026-12-26 | `890bd3dcf` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | [PR 540](https://github.com/titsch-guilherme/my-family-pal/pull/540), junto com o PR 816; app-android unit-jvm 914 no 03 e 1440 no 00; exercício da família com cronômetro entra com 1 × 20:00 |
| E6 | 2026-12-26 | `92c8c2da73` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | [PR 540](https://github.com/titsch-guilherme/my-family-pal/pull/540), correção da revisão (alvo da contagem regressiva em segundos, "3 × 60 s"); app-android unit-jvm 914 no 03, 1440 no 00 e 3019 no 01; 164 capturas comparadas |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-24 | validação inicial | C01, C02, C03, C04, C05, C06, C07, C08 | — | E1 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
