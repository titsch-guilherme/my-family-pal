---
id: VAL-RF-APP-DADOS-004
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-DADOS-004
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-APP-DADOS-004 Sem conexão: ações da família ficam indisponíveis

Requisito: [RF-APP-DADOS-004](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario/README.md#rf-app-dados-004--sem-conexão-ações-da-família-ficam-indisponíveis) · capacidade `dados-e-conexao` · matriz: [RF-APP-DADOS-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-APP-DADOS-004` | `f7962b822b81002c` | E1 |
| Cenário | `Ação que muda dados da família` | `182c3038167c0cf0` | E1 |
| Cenário | `Nada é enfileirado` | `ee6fc46d00806c7f` | E1 |
| Cenário | `A ação volta com a conexão` | `591f863ff9c04c1c` | E1 |
| RN | `RN-APP-DADOS-005` | `e11f3ee9744d5521` | E1 |
| Tela | `compartilhado/DadosEConexao` | `624d0043ef398bd0` | E11 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E4 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E7 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E1 |
| Componente | `Skeleton` | `8c231d77db883013` | E4 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E8 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-DADOS-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ação que muda dados da família | and | unidade | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/DataAndConnectionTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C01 Ação que muda dados da família | and | mockado (app mock inteiro na JVM: Robolectric + Compose, adaptadores em memória) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/MainFlowMockedTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C01 Ação que muda dados da família | and | screenshot (Roborazzi) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/capturas/NavigationScreenshotTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C01 Ação que muda dados da família | ios | mockado (modelo da tela + gateway em memória e conexão simulada) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DataAndConnectionTests.swift` | Local (swift test, macOS) | E12 | passou |
| C01 Ação que muda dados da família | ios | mockado (app Mock, tela hospedada) | `codigo/apps/app-ios/MyFamilyPalMockTests/NavigationSnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E12 | passou |
| C01 Ação que muda dados da família | ios | screenshot (simulador) | `codigo/apps/app-ios/MyFamilyPalMockTests/NavigationSnapshotTests.swift` | Local (Xcode, simulador) | E12 | passou |
| C01 Ação que muda dados da família | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E8 | passou |
| C02 Nada é enfileirado | and | unidade | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/DataAndConnectionTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C02 Nada é enfileirado | and | mockado (app mock inteiro na JVM: Robolectric + Compose, adaptadores em memória) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/MainFlowMockedTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C02 Nada é enfileirado | ios | unidade | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DataAndConnectionTests.swift` | Local (swift test, macOS) | E12 | passou |
| C02 Nada é enfileirado | ios | mockado (modelo da tela + gateway em memória e conexão simulada) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DataAndConnectionTests.swift` | Local (swift test, macOS) | E12 | passou |
| C02 Nada é enfileirado | web | unidade | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E8 | passou |
| C02 Nada é enfileirado | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E8 | passou |
| C03 A ação volta com a conexão | and | unidade | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/DataAndConnectionTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C03 A ação volta com a conexão | and | mockado (app mock inteiro na JVM: Robolectric + Compose, adaptadores em memória) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/MainFlowMockedTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C03 A ação volta com a conexão | ios | mockado (modelo da tela + gateway em memória e conexão simulada) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DataAndConnectionTests.swift` | Local (swift test, macOS) | E12 | passou |
| C03 A ação volta com a conexão | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E8 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `d7a7c448` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E2 | 2026-12-12 | `338c0cf8` | Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS) | passou | PR titsch-guilherme/my-family-pal#48; suítes do 00 todas verdes (Android 246 + Maestro 10, iOS 42 + 87 + Maestro 10, web 86 + 60 + 28 + 25); anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E3 | 2026-12-14 | `1ad8d99c` | Local (JVM e Gradle; swift test no macOS) | passou | PR titsch-guilherme/my-family-pal#210; suítes do 00 pela auditoria: Android unit-jvm 387 passaram, iOS family 149, iOS core 82, 0 falharam; cobre só as linhas `mockado` de Android e iOS desta tabela |
| E4 | 2026-12-17 | `b802ca6c` | Local macOS: Vitest e Chromium, Gradle JVM (Android) e swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#256; web 620 testes, Android 581, iOS 359 (86 + 168 + 92 + 13 de captura); nenhuma falha |
| E5 | 2026-12-17 | `1833398ad` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: shell 80, família 158, metas 104, alimentos 129, treinos 164, receitas 31, ui-web 84 e navegação 44 testes; `check-keyboard.mjs` com 16 conferências; 28 capturas comparadas, todas acima de 95% |
| E6 | 2026-12-18 | `268ec3a2f` | Local macOS: Xcode, simulador de iPhone e swift test | passou | PR titsch-guilherme/my-family-pal#266; iPhone: interface (teclado esconde a barra, membro e seção mantidos em Saúde), tela hospedada (gaveta, ação indisponível, entrada, Mais) e swift test; capturas 115 de 115 |
| E7 | 2026-12-24 | `3e7fdf055` | Local macOS: Gradle, swift test e Xcode | passou | PR titsch-guilherme/my-family-pal#485; Android em `3e7fdf055`: 1277 testes do módulo 00 e captura nova `dados-acao-indisponivel` (95,1%), com `dados-sem-conexao` refeita (95,3%); iPhone em `640f4d4a7`, sem mudança de código do app depois: família 234 e telas do simulador 48 de 48 no iPhone 18 Pro Max |
| E8 | 2026-12-24 | `f43fb73d2` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#485; web: família 198 e ui-web 122 testes, com o Snackbar novo (DEC-751); sem mudança de código web neste PR |
| E9 | 2026-12-24 | `5284a3059` | Local macOS: swift test e Xcode, simulador de iPhone | passou | PR titsch-guilherme/my-family-pal#544; iPhone: família 233 testes, rodados em `43176b263`, cujo código do app é idêntico; tela hospedada `dados-acao-indisponivel` e `dados-sem-conexao`, com as capturas acima de 95% |
| E10 | 2026-12-24 | `9081aea53` | Local (Linux, contêiner da nuvem): Vitest | passou | PR titsch-guilherme/my-family-pal#544; só a suíte que cita os critérios: web `rf-app-dados.test.tsx` 24 testes |
| E11 | 2026-12-24 | `9ab5df1ed` | Local (JVM, Gradle), contêiner da nuvem | passou | PR titsch-guilherme/my-family-pal#544; o código do Android é o da `main`, sem mudança neste PR; só as suítes que citam os critérios: `DataAndConnectionTest` 18 e `MainFlowMockedTest` 11 testes |
| E12 | 2026-12-24 | `b81f7090e` | Local macOS: swift test e Xcode, simulador de iPhone | passou | PR titsch-guilherme/my-family-pal#544; iPhone, com a `main`: família 234 testes; tela hospedada `dados-acao-indisponivel` e `dados-sem-conexao`, com as capturas acima de 95%; `swift test` rodado em `1a15c7a09`, cujo código do app é idêntico |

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
| V6 | 2026-12-17 | só ios: Tela `compartilhado/DadosEConexao` falta em and, ios; Componente `NavigationRail` falta em and, ios | C01, C02, C03 | — | E6 |
| V7 | 2026-12-24 | só and, ios: Tela `compartilhado/DadosEConexao` falta em and; Componente `NavigationRail` falta em and; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03 | — | E7 |
| V8 | 2026-12-24 | só web: Componente `Snackbar` falta em web | C01, C02, C03 | — | E8 |
| V9 | 2026-12-24 | só ios: Tela `compartilhado/DadosEConexao` falta em and; Componente `NavigationRail` falta em and; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03 | — | E9 |
| V10 | 2026-12-24 | só web: Componente `Snackbar` falta em and, web | C01, C02, C03 | — | E10 |
| V11 | 2026-12-24 | só and: Tela `compartilhado/DadosEConexao` falta em and; Componente `NavigationRail` falta em and; Componente `Snackbar` falta em and | C01, C02, C03 | — | E11 |
| V12 | 2027-01-01 | Tela `compartilhado/DadosEConexao` b1fbc593→624d0043 | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E11 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
