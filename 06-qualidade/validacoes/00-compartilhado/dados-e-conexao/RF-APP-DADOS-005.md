---
id: VAL-RF-APP-DADOS-005
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-DADOS-005
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-APP-DADOS-005 Preferências e trabalho em andamento sem conexão

Requisito: [RF-APP-DADOS-005](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario/README.md#rf-app-dados-005--preferências-e-trabalho-em-andamento-sem-conexão) · capacidade `dados-e-conexao` · matriz: [RF-APP-DADOS-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-APP-DADOS-005` | `074295231219b91c` | E1 | — |
| Cenário | `Preferência sem conexão` | `264a4de8fd45b7cd` | E1 | — |
| Cenário | `Conflito de preferência entre aparelhos` | `2f9bb0497f35794d` | E1 | — |
| Cenário | `Trabalho em andamento previsto em requisito` | `dd490598b5fdf95e` | E1 | — |
| RN | `RN-APP-DADOS-006` | `e1a9960cab1bed1b` | E1 | — |
| Tela | `compartilhado/NavegacaoPrincipal` | `c80090f4133ecc44` | E8 | and, ios |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E1 | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 | — |
| Componente | `Button` | `14619664fcc3d575` | E1 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E8 | and, ios |
| Componente | `IconButton` | `9f61e15a74322502` | E1 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E4 | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E4 | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E1 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | E8 | and, ios |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-DADOS-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Preferência sem conexão | and | unitário (JUnit) | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MemberPreferencesStoreTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C01 Preferência sem conexão | and | mockado (app mock inteiro na JVM: Robolectric + Compose, adaptadores em memória) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/MainFlowMockedTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C01 Preferência sem conexão | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/NavigationUITests.swift` | Local (Xcode, simulador de iPhone) | E7 | passou |
| C01 Preferência sem conexão | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/MemberPreferencesStoreTests.swift` | Local (swift test, macOS) | E7 | passou |
| C01 Preferência sem conexão | web | unitário (Vitest) | `codigo/pacotes/web-navigation/tests/member-preferences.test.ts` | Local (Vitest) | E8 | passou |
| C01 Preferência sem conexão | web | mockado (React + serviço em memória) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E8 | passou |
| C02 Conflito de preferência entre aparelhos | and | unitário (JUnit) | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MemberPreferencesStoreTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C02 Conflito de preferência entre aparelhos | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/MemberPreferencesStoreTests.swift` | Local (swift test, macOS) | E7 | passou |
| C02 Conflito de preferência entre aparelhos | web | unitário (Vitest) | `codigo/pacotes/web-navigation/tests/member-preferences.test.ts` | Local (Vitest) | E8 | passou |
| C03 Trabalho em andamento previsto em requisito | and | unitário (JUnit + Ktor MockEngine) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/HttpHealthStoreTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C03 Trabalho em andamento previsto em requisito | ios | unidade | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/SessionWithoutNetworkTests.swift` | Local (swift test, macOS) | E7 | passou |
| C03 Trabalho em andamento previsto em requisito | web | unitário (Vitest) | `codigo/apps/web-app/modules/workouts/tests/http-session-gateway-sau.test.ts` | Local (Vitest) | E8 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-17 | `3b5b1945` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: web-navigation 44, shell 79, workouts 158 testes |
| E2 | 2026-12-17 | `1833398ad` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: shell 80, família 158, metas 104, alimentos 129, treinos 164, receitas 31, ui-web 84 e navegação 44 testes; `check-keyboard.mjs` com 16 conferências; 28 capturas comparadas, todas acima de 95% |
| E3 | 2026-12-17 | `c851fd8da` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#265; Android unit-jvm neste SHA: módulo 00 com 903 testes e 01 com 1834; módulo 03 com 492 no SHA a7b700224, nenhuma falha; capturas Roborazzi refeitas, inclusive as escuras, e comparadas |
| E4 | 2026-12-17 | `44f1de305` | Local macOS: Xcode, simulador de iPhone e swift test | passou | PR titsch-guilherme/my-family-pal#266; testes de interface do teclado, da folha e da navegação, telas hospedadas e swift test dos pacotes |
| E5 | 2026-12-18 | `fc48844b9` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#266; web depois de trazer a main com o PR 334: shell 133, navegação 53, família 178, ui-web 90, receitas 35, alimentos 144 e teclado 16 testes |
| E6 | 2026-12-18 | `78e4834e3` | Local (JVM, Gradle) | passou | Android unit-jvm do 00 na main com os PRs 334 e 266: 1117 testes, nenhuma falha, capturas Roborazzi gravadas de novo |
| E7 | 2026-12-18 | `b0ec0bdd7` | Local macOS: Xcode, simulador iPhone 18 Pro Max, swift test e Maestro | passou | PR titsch-guilherme/my-family-pal#355 depois de trazer a main com o PR 357; iPhone com a tela Preferências: Core 112, Família 228, Metas 92 e Treinos (sem rede) 17 testes; tela hospedada `NavigationSnapshotTests` 21 de 21; interface `NavigationUITests` 8 de 8 (abrindo Personalizar navegação por Preferências; o simulador foi apagado e reconfigurado porque, depois do reinício do Mac, não apresentava o teclado de software); jornadas do Maestro no iPhone contra dev: 00 (1 de 1) e 01 (4 de 4); capturas do 00 no iPhone refeitas e comparadas, 112 de 115 aprovadas, todas as deste PR acima de 95% |
| E8 | 2027-01-01 | `9218159121` | Local (Vitest e Chromium, nuvem) | passou | [PR 1200](https://github.com/titsch-guilherme/my-family-pal/pull/1200), DIV-2787: web: workouts 524, goals 190 ui-web 144, shell 257, navegação 87 e teclado 70, sem falha, com o erro real do cliente do app; capturas do resumo e de retomar refeitas, 98,5% ou mais; séries e treino salvos sem conexão vistos no Chromium com o build de produção e a API simulada |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-16 | validação inicial | C01, C02, C03 | — | E1 |
| V2 | 2026-12-17 | só web: Tela `compartilhado/NavegacaoPrincipal` 5bd0f43f→43a54089; Componente `Chip` novo; Componente `NavigationRail` 4feab192→6018bfc4; Componente `ProgressBar` novo | C01, C02, C03 | — | E2 |
| V3 | 2026-12-17 | só and: Tela `compartilhado/NavegacaoPrincipal` falta em and, ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `ProgressBar` falta em and, ios | C01, C02, C03 | — | E3 |
| V4 | 2026-12-17 | só ios: Tela `compartilhado/NavegacaoPrincipal` falta em ios; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `ProgressBar` falta em ios | C01, C02, C03 | — | E4 |
| V5 | 2026-12-18 | só web: Tela `compartilhado/NavegacaoPrincipal` 43a54089→716e1995 | C01, C02, C03 | — | E5 |
| V6 | 2026-12-18 | só and: Tela `compartilhado/NavegacaoPrincipal` falta em and, ios | C01, C02, C03 | — | E6 |
| V7 | 2026-12-18 | só ios: Tela `compartilhado/NavegacaoPrincipal` falta em ios | C01, C02, C03 | — | E7 |
| V8 | 2027-01-01 | só web: Tela `compartilhado/NavegacaoPrincipal` 716e1995→c80090f4; Componente `Chip` e8dd6477→7b4bc821; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03 | — | E8 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
