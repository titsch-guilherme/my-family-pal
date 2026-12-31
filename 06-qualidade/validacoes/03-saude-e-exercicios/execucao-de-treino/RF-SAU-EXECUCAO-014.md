---
id: VAL-RF-SAU-EXECUCAO-014
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: []
rf: RF-SAU-EXECUCAO-014
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-30
---

# Validação — RF-SAU-EXECUCAO-014 Escolher o som do fim do descanso

Requisito: [RF-SAU-EXECUCAO-014](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-014--escolher-o-som-do-fim-do-descanso) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-014](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-014` | `29e380eb0d37ad22` | E10 |
| Cenário | `Som padrão` | `8cfd49cbbf351b63` | E10 |
| Cenário | `Escolher o som grave` | `be3247679dde03a5` | E10 |
| Cenário | `A escolha vale em todos os aparelhos` | `a33cedf7c519f169` | E10 |
| Cenário | `Som desligado na execução` | `697cea35d9e037ed` | E10 |
| RN | `RN-SAU-EXECUCAO-013` | `19e87315a39b2e01` | E10 |
| Contrato | `codigo/contratos/family/queries/GetMyPreferences.v1.json` | `a20652b793ec246e` | E10 |
| Contrato | `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` | `4bb32ee89ef1352a` | E10 |
| Contrato | `codigo/contratos/family/events/UserPreferencesUpdated.v1.json` | `3206e6978be7787a` | E10 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-014` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Som padrão | id-fam | unidade | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-sau-execucao-014.test.ts` | Local (Vitest) | E13 | passou |
| C01 Som padrão | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RestAlertsTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C01 Som padrão | and | mockado (Compose + conta em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfPreferencesTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C01 Som padrão | ios | unitário (aviso do fim do descanso) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/LiveActivityRestAlertsTests.swift` | Local (swift test, macOS) | E12 | passou |
| C01 Som padrão | ios | mockado (ViewInspector + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfIdfMembro011Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C01 Som padrão | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-014-unidades.test.ts` | Local (Vitest) | E10 | passou |
| C01 Som padrão | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-014.test.tsx` | Local (Vitest) | E10 | passou |
| C01 Som padrão | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/family/tests/rf-idf-preferencias.test.tsx` | Local (Vitest) | E10 | passou |
| C02 Escolher o som grave | id-fam | unidade | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-sau-execucao-014.test.ts` | Local (Vitest) | E13 | passou |
| C02 Escolher o som grave | and | mockado (Compose + conta em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfPreferencesTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C02 Escolher o som grave | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json` | Local (JVM, Roborazzi) | E11 | passou |
| C02 Escolher o som grave | ios | mockado (ViewInspector + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfIdfMembro011Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C02 Escolher o som grave | ios | screenshot | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilySnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E12 | passou |
| C02 Escolher o som grave | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-014.test.tsx` | Local (Vitest) | E10 | passou |
| C02 Escolher o som grave | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/family/tests/rf-idf-preferencias.test.tsx` | Local (Vitest) | E10 | passou |
| C02 Escolher o som grave | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json` | Local (Chromium) | E10 | passou |
| C03 A escolha vale em todos os aparelhos | id-fam | unidade | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-sau-execucao-014.test.ts` | Local (Vitest) | E13 | passou |
| C03 A escolha vale em todos os aparelhos | and | mockado (conta em memória) | `codigo/apps/app-android/app/src/test/kotlin/com/myfamilypal/app/preferences/MemberPreferencesSyncTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C03 A escolha vale em todos os aparelhos | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MemberPreferencesStoreTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C03 A escolha vale em todos os aparelhos | ios | mockado (preferências da conta, serviço em memória) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/MemberPreferencesStoreTests.swift` | Local (swift test, macOS) | E12 | passou |
| C03 A escolha vale em todos os aparelhos | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-014.test.tsx` | Local (Vitest) | E10 | passou |
| C04 Som desligado na execução | id-fam | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C04 Som desligado na execução | and | unidade | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RestAlertsTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C04 Som desligado na execução | ios | unitário (aviso do fim do descanso) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/LiveActivityRestAlertsTests.swift` | Local (swift test, macOS) | E12 | passou |
| C04 Som desligado na execução | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-014-unidades.test.ts` | Local (Vitest) | E10 | passou |
| C04 Som desligado na execução | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-014.test.tsx` | Local (Vitest) | E10 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-26 | `5a0d2bc419` | Local (Vitest) | passou | [PR 825](https://github.com/titsch-guilherme/my-family-pal/pull/825); servico-identidade-familia: command-side 246, query-side 160 |
| E2 | 2026-12-26 | `1b9fa150bf` | Local (Vitest e Chromium) | passou | https://github.com/titsch-guilherme/my-family-pal/pull/831 |
| E3 | 2026-12-26 | `3ec85950b` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | [PR 836](https://github.com/titsch-guilherme/my-family-pal/pull/836); app-android unit-jvm 916 no 03 e 3027 no 01; 28 capturas de Preferências comparadas com o protótipo |
| E4 | 2026-12-26 | `23d6be6926` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | [PR 836](https://github.com/titsch-guilherme/my-family-pal/pull/836): app-android unit-jvm 923 no 03, 1455 no 00 e 3034 no 01; o som para quando o descanso é pulado, ajustado ou pausado, e vai até o sinal final quando ele acaba (DIV-2097) |
| E5 | 2026-12-26 | `dacca72917` | Local Linux (nuvem): JVM (Gradle, Roborazzi) | passou | [PR 836](https://github.com/titsch-guilherme/my-family-pal/pull/836): app-android unit-jvm 923 no 03, 1457 no 00 e 3036 no 01; a escolha de outro aparelho vale aqui, e a feita aqui fica até a leitura mostrá-la; 28 capturas de Preferências |
| E6 | 2026-12-26 | `a839b5f83` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 837](https://github.com/titsch-guilherme/my-family-pal/pull/837); app-ios: Core 132, Família 250, Workouts 273, capturas do 01 133 e do 03 94 |
| E7 | 2026-12-28 | `d61ca9f072` | Local (swift test, macOS e simulador) | passou | [PR 977](https://github.com/titsch-guilherme/my-family-pal/pull/977); app-ios: Core 178, 35 testes do Core no simulador e a captura de Preferências com o som; a escolha feita aqui fica até a leitura do serviço mostrá-la (DIV-2443): sem a correção, o teste falha |
| E8 | 2026-12-28 | `fdeefaf190` | Dev (Maestro, simulador de iPhone) | passou | [PR 977](https://github.com/titsch-guilherme/my-family-pal/pull/977); jornada 03/38 contra dev, no lote que junta os PRs 916, 977, 979 e 987 (`lote/ios-977-979`) |
| E9 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: servico-identidade-familia: command-side 307, sem falha |
| E10 | 2026-12-30 | `d343d3423a` | Local (Vitest e capturas no Chromium) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); web-app: family 240, mais workouts 506 em `610699a451`, sem falha; o código do web é o mesmo nos dois; captura de Preferências refeita em `2cde7b2646` |
| E11 | 2026-12-30 | `610699a451` | Local (JVM, Gradle e capturas Roborazzi) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-android: app inteiro (variante `mock`), 4.226 testes, sem falha; capturas de Preferências refeitas no PR 1008 |
| E12 | 2026-12-30 | `610699a451` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-ios: Core 197, Workouts 623 e Family 260 testes, sem falha; captura de Preferências refeita no PR 1031 |
| E13 | 2026-12-30 | `f7d072157b` | Local (Vitest) | passou | [PR 1043](https://github.com/titsch-guilherme/my-family-pal/pull/1043); servico-identidade-familia: command-side 309 e query-side 204, sem falha, depois do PR 1020 (entrega por dois caminhos) |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-30 | validação inicial | C01, C02, C03, C04 | — | E10 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

O campo da conta, no serviço, entrou antes dos aplicativos: o serviço sem ele recusa o pedido inteiro.

Os seis textos `preferences.restSound*` do catálogo entraram com o som no web, com o carimbo da DIV-524. O Android e o iPhone acrescentaram o destino deles; o iPhone também trocou o `rest-countdown.wav`.

No iPhone, a jornada entre dois aparelhos do C03 (E2E) ainda não existe. O teste da tabela prova os dois lados com o serviço em memória: a escolha vai para a conta, e a de outro aparelho vem dela.
