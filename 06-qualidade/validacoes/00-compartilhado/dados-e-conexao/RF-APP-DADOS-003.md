---
id: VAL-RF-APP-DADOS-003
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-DADOS-003
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-APP-DADOS-003 Sem conexão: a tela continua legível

Requisito: [RF-APP-DADOS-003](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario/README.md#rf-app-dados-003--sem-conexão-a-tela-continua-legível-decidido-em-2026-12-10-app-p-10) · capacidade `dados-e-conexao` · matriz: [RF-APP-DADOS-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-APP-DADOS-003` | `455e8122153eb888` | E1 |
| Cenário | `Abrir sem conexão` | `a4a7071db3f0a345` | E1 |
| Cenário | `A conexão volta` | `3a31e0b59129df36` | E1 |
| Cenário | `Com conexão, sem aviso de dado antigo (decidido em 2026-12-10, APP-P-10)` | `902ff15428209313` | E1 |
| RN | `RN-APP-DADOS-004` | `9af7fffe007dcb9c` | E1 |
| Tela | `compartilhado/DadosEConexao` | `624d0043ef398bd0` | E8 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E4 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E8 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E1 |
| Componente | `Skeleton` | `8c231d77db883013` | E4 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E8 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-DADOS-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Abrir sem conexão | and | unidade | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/DataAndConnectionTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C01 Abrir sem conexão | and | mockado (app mock inteiro na JVM: Robolectric + Compose, adaptadores em memória) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/MainFlowMockedTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C01 Abrir sem conexão | ios | mockado (modelo da tela + gateway em memória e conexão simulada) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DataAndConnectionTests.swift` | Local (swift test, macOS) | E8 | passou |
| C01 Abrir sem conexão | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E7 | passou |
| C02 A conexão volta | and | unidade | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/DataAndConnectionTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C02 A conexão volta | and | mockado (app mock inteiro na JVM: Robolectric + Compose, adaptadores em memória) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/MainFlowMockedTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C02 A conexão volta | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAppDados003Test.kt` | Local (JVM, Gradle, nuvem) | E16 | passou |
| C02 A conexão volta | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAppDados003Test.kt` | Local (JVM, Gradle, nuvem) | E16 | passou |
| C02 A conexão volta | and | unidade | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAppDados003Test.kt` | Local (JVM, Gradle, nuvem) | E16 | passou |
| C02 A conexão volta | and | unidade | `codigo/apps/app-android/core/networking/src/test/kotlin/com/myfamilypal/core/networking/MfpHttpClientTest.kt` | Local (JVM, Gradle, nuvem) | E19 | passou |
| C02 A conexão volta | and | mockado (Compose/Robolectric) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/LoadFailedScreenTest.kt` | Local (JVM, Gradle, nuvem) | E21 | passou |
| C02 A conexão volta | and | mockado (Compose/Robolectric) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/LoadFailedScreenTest.kt` | Local (JVM, Gradle, nuvem) | E21 | passou |
| C02 A conexão volta | ios | mockado (modelo da tela + gateway em memória e conexão simulada) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DataAndConnectionTests.swift` | Local (swift test, macOS) | E8 | passou |
| C02 A conexão volta | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E7 | passou |
| C01 Abrir sem conexão | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/modules/foods/tests/rf-app-dados-003-familia.test.tsx` | Local (Vitest) | E11 | passou |
| C02 A conexão volta | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/modules/foods/tests/rf-app-dados-003-familia.test.tsx` | Local (Vitest) | E11 | passou |
| C01 Abrir sem conexão | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/modules/recipes/tests/rf-app-dados-003-familia.test.tsx` | Local (Vitest) | E11 | passou |
| C02 A conexão volta | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/modules/recipes/tests/rf-app-dados-003-familia.test.tsx` | Local (Vitest) | E11 | passou |
| C01 Abrir sem conexão | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/modules/menu/tests/rf-app-dados-003-sem-conexao.test.tsx` | Local (Vitest) | E12 | passou |
| C01 Abrir sem conexão | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/modules/goals/tests/rf-app-dados-003-sem-conexao.test.tsx` | Local (Vitest) | E12 | passou |
| C01 Abrir sem conexão | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/modules/workouts/tests/rf-app-dados-003-sem-conexao.test.tsx` | Local (Vitest) | E12 | passou |
| C02 A conexão volta | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/modules/menu/tests/rf-app-dados-003-sem-conexao.test.tsx` | Local (Vitest) | E12 | passou |
| C02 A conexão volta | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/modules/goals/tests/rf-app-dados-003-sem-conexao.test.tsx` | Local (Vitest) | E12 | passou |
| C02 A conexão volta | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/modules/workouts/tests/rf-app-dados-003-sem-conexao.test.tsx` | Local (Vitest) | E12 | passou |
| C01 Abrir sem conexão | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/modules/workouts/tests/rf-app-dados-003-treino-sem-conexao.test.tsx` | Local (Vitest) | E14 | passou |
| C02 A conexão volta | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/modules/workouts/tests/rf-app-dados-003-treino-sem-conexao.test.tsx` | Local (Vitest) | E14 | passou |
| C03 Com conexão, sem aviso de dado antigo (decidido em 2026-12-10, APP-P-10) | and | unidade | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/DataAndConnectionTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C03 Com conexão, sem aviso de dado antigo (decidido em 2026-12-10, APP-P-10) | ios | unidade | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DataAndConnectionTests.swift` | Local (swift test, macOS) | E8 | passou |
| C03 Com conexão, sem aviso de dado antigo (decidido em 2026-12-10, APP-P-10) | web | unidade | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E7 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `d7a7c448` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E2 | 2026-12-12 | `338c0cf8` | Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS) | passou | PR titsch-guilherme/my-family-pal#48; suítes do 00 todas verdes (Android 246 + Maestro 10, iOS 42 + 87 + Maestro 10, web 86 + 60 + 28 + 25); anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E3 | 2026-12-14 | `1ad8d99c` | Local (JVM e Gradle; swift test no macOS) | passou | PR titsch-guilherme/my-family-pal#210; suítes do 00 pela auditoria: Android unit-jvm 387 passaram, iOS family 149, iOS core 82, 0 falharam; cobre só as linhas `mockado` de Android e iOS desta tabela |
| E4 | 2026-12-17 | `b802ca6c` | Local macOS: Vitest e Chromium, Gradle JVM (Android) e swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#256; web 620 testes, Android 581, iOS 359 (86 + 168 + 92 + 13 de captura); nenhuma falha |
| E5 | 2026-12-17 | `1833398ad` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: shell 80, família 158, metas 104, alimentos 129, treinos 164, receitas 31, ui-web 84 e navegação 44 testes; `check-keyboard.mjs` com 16 conferências; 28 capturas comparadas, todas acima de 95% |
| E6 | 2026-12-26 | `b732d8ad98` | Local (nuvem do Claude: JVM, Gradle, Robolectric e Roborazzi) | passou | PR titsch-guilherme/my-family-pal#804; suíte JVM do Android 1351 testes, nenhuma falha; 5 capturas de dados e conexão comparadas, todas acima de 95% |
| E7 | 2026-12-26 | `c5c982bd41` | Local (nuvem do Claude): Vitest | passou | PR titsch-guilherme/my-family-pal#804; o código do web é o da `main`, sem mudança neste PR; só a suíte que cita os critérios: `rf-app-dados.test.tsx` 24 testes |
| E8 | 2026-12-25 | `f4461bde9` | Local macOS: swift test | passou | PR titsch-guilherme/my-family-pal#804; o iPhone não muda neste PR; suíte da família 248 testes, com os quatro do RF em `DataAndConnectionTests`; depois desse commit o pacote da família só mudou a visibilidade do `cache`, agora público; as capturas do iPhone desta tela não foram refeitas |
| E9 | 2026-12-28 | `8c8e85c83` | Jornada em dev, no emulador Android | passou | PR titsch-guilherme/my-family-pal#1006; `01-navegacao-e-dados` do módulo 00 |
| E10 | 2027-01-01 | `e44773a73e` | Local (nuvem do Claude): Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#1215; DIV-2802; alimentos 436 e receitas 91 testes, com os 15 novos; `dados-sem-conexao` e `dados-atualizando` refeitas no web, 98,0% e 99,9% do protótipo |
| E11 | 2027-01-01 | `6ac3561eb0` | Local (nuvem do Claude): Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#1222; DIV-2803; alimentos 450 e receitas 95 testes, com os 10 novos; `dados-sem-conexao` e `dados-atualizando` refeitas no web, 98,0% e 99,9% do protótipo |
| E12 | 2027-01-01 | `79fed11a55` | Local (nuvem do Claude): Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#1227; DIV-2804; cardápio 263, objetivos e medidas 199 e treinos 558 testes, com os 14 novos; `dados-sem-conexao` e `dados-atualizando` refeitas no web, 98,0% e 99,9% do protótipo |
| E13 | 2027-01-01 | `01af67a34c` | Local (nuvem do Claude): Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#1232; DIV-2806; treinos 566 e objetivos 199 testes, com os 8 novos da execução e dos resumos do treino; `dados-sem-conexao` e `dados-atualizando` refeitas no web, 98,0% e 99,8% do protótipo |
| E14 | 2027-01-01 | `9338d3d6e9` | Local (nuvem do Claude): Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#1234; DIV-2807; treinos 568 e objetivos 199 testes, com os 2 novos da releitura quando o serviço demora a responder; `dados-sem-conexao` e `dados-atualizando` refeitas no web, 98,0% e 99,8% do protótipo |
| E15 | 2027-01-01 | `667861703f` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#1239; DIV-2805 no Android; suítes inteiras de alimentos, cardápio, receitas, Início, design system e app, sem falha |
| E16 | 2027-01-01 | `61a35e2770` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#1239; DIV-2805 no Android, já com a releitura da consulta que não chegou ao serviço e "Tentar de novo" em toda tela de falha; suítes JVM de todos os módulos, sem falha |
| E17 | 2027-01-01 | `bab4d93987` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#1239; suítes JVM de todos os módulos, 5.469 testes, já com a main que tem o #1238 |
| E18 | 2027-01-01 | `bab4d93987` | dev (Maestro, emulador Android) | passou | PR titsch-guilherme/my-family-pal#1239; jornada 00/01 do Android, com o app de dev desse commit. A 01/01, que prova o código comum, passou em `4c1f98f5f4`, e só Treinos mudou no app entre os dois |
| E19 | 2027-01-02 | `65f176238c` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#1263; DIV-2831; suíte do `core:networking`, com os cinco casos novos da renovação do token |
| E20 | 2027-01-02 | `29a1b1620b` | dev (Maestro, emulador Android) | passou | PR titsch-guilherme/my-family-pal#1263; jornada 00/01 do Android, com o app de dev do lote `lote/ios-2027-01-02-2`, que contém o código deste PR |
| E21 | 2027-01-02 | `d0bca1ac95` | Local (JVM, Gradle, nuvem) | passou | [PR 1269](https://github.com/titsch-guilherme/my-family-pal/pull/1269); DIV-2768 no Android; navegação, design system, família, objetivos, treinos e app, 2277 testes sem falha, repetidos em `4fb31c3c20`, com a `main` dos PRs 1259 e 1263, com os novos de `LoadFailedScreenTest` e da sessão sem rede; `dados-sem-conexao` e `dados-atualizando` refeitas |
| E22 | 2027-01-02 | `d04a5c232a` | Jornada em dev, no emulador Android | passou | [PR 1269](https://github.com/titsch-guilherme/my-family-pal/pull/1269) (DIV-2768); `01-navegacao-e-dados` do módulo 00, repetida em `97f114c1a3` e em `4fb31c3c20`, com a `main` dos PRs 1259 e 1263. A jornada não desliga a rede: as telas da Saúde sem conexão ficam provadas pelos testes de tela da E21 |
| E23 | 2027-01-02 | `a9e2f582b0` | Dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | [PR 1310](https://github.com/titsch-guilherme/my-family-pal/pull/1310); jornada 00/01 contra dev. A rodada anterior, no mesmo SHA, não valeu: o app instalado estava sem assinatura e parou na tela de entrada |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-12 | validação inicial | C01, C02, C03 | — | E1 |
| V2 | 2026-12-12 | Tela `compartilhado/DadosEConexao` 400ab36f→bfce812c | C01, C02, C03 | — | E2 |
| V3 | 2026-12-14 | Tela `compartilhado/DadosEConexao` bfce812c→814a2beb; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Skeleton` novo | — | C01: a tela DadosEConexao só ganhou os estados primeiraVez e voltouDaCriacao, e o Skeleton só aparece no primeiro carregamento, sem efeito neste cenário; C02: a tela DadosEConexao só ganhou os estados primeiraVez e voltouDaCriacao, e o Skeleton só aparece no primeiro carregamento, sem efeito neste cenário; C03: a tela DadosEConexao só ganhou os estados primeiraVez e voltouDaCriacao, e o Skeleton só aparece no primeiro carregamento, sem efeito neste cenário | E3 |
| V4 | 2026-12-16 | Tela `compartilhado/DadosEConexao` 814a2beb→6ebdc280; Componente `ActionDock` 8b6041c4→d67f7589; Componente `Skeleton` c8647067→8c231d77 | C01, C02, C03 | — | E4 |
| V5 | 2026-12-17 | só web: Tela `compartilhado/DadosEConexao` 6ebdc280→b1fbc593; Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03 | — | E5 |
| V6 | 2026-12-26 | só and: Tela `compartilhado/DadosEConexao` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03 | — | E6 |
| V7 | 2026-12-26 | só web: Tela `compartilhado/DadosEConexao` falta em ios; Componente `NavigationRail` falta em ios; Componente `Snackbar` falta em ios, web | C01, C02, C03 | — | E7 |
| V8 | 2026-12-26 | só ios: Tela `compartilhado/DadosEConexao` falta em ios; Componente `NavigationRail` falta em ios; Componente `Snackbar` falta em ios | C01, C02, C03 | — | E8 |
| V9 | 2027-01-01 | Tela `compartilhado/DadosEConexao` b1fbc593→624d0043 | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E8 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
