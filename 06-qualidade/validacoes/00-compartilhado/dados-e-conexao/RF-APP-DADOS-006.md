---
id: VAL-RF-APP-DADOS-006
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-DADOS-006
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-APP-DADOS-006 Voltar de uma criação atualiza a tela de origem

Requisito: [RF-APP-DADOS-006](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario/README.md#rf-app-dados-006--voltar-de-uma-criação-atualiza-a-tela-de-origem) · capacidade `dados-e-conexao` · matriz: [RF-APP-DADOS-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-APP-DADOS-006` | `18f068849a68dfe2` | E7 |
| Cenário | `Criar e voltar` | `2b096f65bc8b101b` | E7 |
| Cenário | `A lista já tinha itens` | `c28a525382e32425` | E7 |
| Cenário | `Voltar sem criar` | `b9a30ebba00dbbe1` | E7 |
| Cenário | `O serviço ainda não mostra o item novo` | `93a3ad25d8ec8562` | E7 |
| Cenário | `Criação feita por outro caminho` | `ba058a640fe947a8` | E7 |
| RN | `RN-APP-DADOS-008` | `24e3d9767c9f72ff` | E7 |
| Tela | `compartilhado/DadosEConexao` | `624d0043ef398bd0` | E10 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E7 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E7 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E7 |
| Componente | `Banner` | `ccded58ba9b878c6` | E7 |
| Componente | `Button` | `14619664fcc3d575` | E7 |
| Componente | `IconButton` | `9f61e15a74322502` | E7 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E7 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E9 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E7 |
| Componente | `Skeleton` | `8c231d77db883013` | E7 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E10 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E7 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E7 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-DADOS-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Criar e voltar | and | unitário (JUnit + Robolectric) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfAppDados006Test.kt` | Local (JVM, Gradle) | E13 | passou |
| C01 Criar e voltar | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfAppDados006Test.kt` | Local (JVM, Gradle) | E13 | passou |
| C01 Criar e voltar | ios | unitário | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfAppDados006Tests.swift` | Local (swift test, macOS) | E16 | passou |
| C01 Criar e voltar | ios | mockado (SwiftUI + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfAppDados006Tests.swift` | Local (swift test, macOS) | E16 | passou |
| C01 Criar e voltar | web | unitário (Vitest) | `codigo/apps/web-app/modules/goals/tests/rf-app-dados-006.test.tsx` | Local (Vitest) | E14 | passou |
| C01 Criar e voltar | web | mockado (React + gateway em memória) | `codigo/apps/web-app/modules/goals/tests/rf-app-dados-006.test.tsx` | Local (Vitest) | E14 | passou |
| C01 Criar e voltar | and | E2E | `codigo/e2e-mobile/flows/00-compartilhado/01-navegacao-e-dados.yaml` | dev (Maestro, emulador) | E15 | passou |
| C01 Criar e voltar | ios | E2E | `codigo/e2e-mobile/flows/00-compartilhado/01-navegacao-e-dados.yaml` | dev (Maestro, simulador) | E9 | passou |
| C01 Criar e voltar | web | E2E | N/A — jornada E2E caixa preta contra dev (ADR-0066), da thread E2E; pendente | — | — | pendente |
| C02 A lista já tinha itens | and | unitário (JUnit + Robolectric) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfAppDados006Test.kt` | Local (JVM, Gradle) | E13 | passou |
| C02 A lista já tinha itens | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfAppDados006Test.kt` | Local (JVM, Gradle) | E13 | passou |
| C02 A lista já tinha itens | and | screenshot (Roborazzi) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/capturas/NavigationScreenshotTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C02 A lista já tinha itens | ios | mockado (SwiftUI + ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfAppDadosSkeletonAnd006Tests.swift` | Local (swift test, macOS) | E16 | passou |
| C02 A lista já tinha itens | ios | unitário | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfAppDadosSkeletonAnd006Tests.swift` | Local (swift test, macOS) | E16 | passou |
| C02 A lista já tinha itens | ios | screenshot (simulador) | `codigo/apps/app-ios/MyFamilyPalMockTests/NavigationSnapshotTests.swift` | Local (Xcode, simulador) | E16 | passou |
| C02 A lista já tinha itens | web | unitário (Vitest) | `codigo/apps/web-app/modules/family/tests/rf-app-dados-006.test.tsx` | Local (Vitest) | E14 | passou |
| C02 A lista já tinha itens | web | mockado (React + gateway em memória) | `codigo/apps/web-app/modules/family/tests/rf-app-dados-006.test.tsx` | Local (Vitest) | E14 | passou |
| C02 A lista já tinha itens | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/roteiro-de-captura.json` | Local (Chromium) | E14 | passou |
| C03 Voltar sem criar | and | unitário (JUnit + Robolectric) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfAppDados006Test.kt` | Local (JVM, Gradle) | E13 | passou |
| C03 Voltar sem criar | ios | mockado (SwiftUI + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfAppDados006Tests.swift` | Local (swift test, macOS) | E16 | passou |
| C03 Voltar sem criar | ios | unitário | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfAppDados006Tests.swift` | Local (swift test, macOS) | E16 | passou |
| C03 Voltar sem criar | web | unitário (Vitest) | `codigo/apps/web-app/modules/goals/tests/rf-app-dados-006.test.tsx` | Local (Vitest) | E14 | passou |
| C04 O serviço ainda não mostra o item novo | and | unitário (JUnit + Robolectric) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfAppDados006Test.kt` | Local (JVM, Gradle) | E13 | passou |
| C04 O serviço ainda não mostra o item novo | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfAppDados006Test.kt` | Local (JVM, Gradle) | E13 | passou |
| C04 O serviço ainda não mostra o item novo | ios | unitário | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfAppDados006Tests.swift` | Local (swift test, macOS) | E16 | passou |
| C04 O serviço ainda não mostra o item novo | ios | mockado (SwiftUI + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfAppDados006Tests.swift` | Local (swift test, macOS) | E16 | passou |
| C04 O serviço ainda não mostra o item novo | ios | unitário | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/Adr0078HealthTests.swift` | Local (swift test, macOS) | E16 | passou |
| C04 O serviço ainda não mostra o item novo | web | unitário (Vitest) | `codigo/apps/web-app/modules/goals/tests/rf-app-dados-006.test.tsx` | Local (Vitest) | E14 | passou |
| C04 O serviço ainda não mostra o item novo | web | mockado (React + gateway em memória) | `codigo/apps/web-app/modules/goals/tests/rf-app-dados-006.test.tsx` | Local (Vitest) | E14 | passou |
| C05 Criação feita por outro caminho | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAppDados006Test.kt` | Local (JVM, Gradle) | E13 | passou |
| C05 Criação feita por outro caminho | and | E2E | N/A — jornada E2E caixa preta contra dev (ADR-0066), da thread E2E; pendente | — | — | pendente |
| C05 Criação feita por outro caminho | ios | mockado (modelo da tela + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAppDados006Tests.swift` | Local (swift test, macOS) | E9 | passou |
| C05 Criação feita por outro caminho | ios | E2E | N/A — jornada E2E caixa preta contra dev (ADR-0066), da thread E2E; pendente | — | — | pendente |
| C05 Criação feita por outro caminho | web | mockado (React + gateway em memória) | `codigo/apps/web-app/modules/recipes/tests/rf-ali-receita-001.test.tsx` | Local (Vitest) | E14 | passou |
| C05 Criação feita por outro caminho | web | E2E | N/A — jornada E2E caixa preta contra dev (ADR-0066), da thread E2E; pendente | — | — | pendente |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-14 | `f21243c49` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#228; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E2 | 2026-12-14 | `3265c5a65` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#228; web: family 153, goals 107 (teste unitário de `writeNewMember` acrescentado) |
| E3 | 2026-12-14 | `45ecea59e` | Local (JVM, Gradle) | passou | PR do Android do lote 1 (branch `claude/project-thread-uf5doc`); `./gradlew assembleMockDebug assembleDevDebug testMockDebugUnitTest testDevDebugUnitTest verifyArchitecture` verde; family RfAppDados006Test 4, goals RfAppDados006Test 6 |
| E4 | 2026-12-14 | `11083db0a` | Local (JVM, Gradle) | passou | PR de privacidade da revisão do PR 230: o fim da sessão esquece os itens salvos (`SessionDataCleanupTest`, goals `RfAppDados006Test` 7, family `RfAppDados006Test` 4); `assembleMockDebug assembleDevDebug verifyArchitecture` verde |
| E5 | 2026-12-14 | `7a9278b92` | Local (swift test, macOS) | passou | PR do iOS do lote 1 (branch `claude/project-thread-uf5doc`): goals `RfAppDados006Tests` 7, family `RfAppDadosSkeletonAnd006Tests` 8 (o item salvo só aparece para a conta que o criou); app-ios core 86, family 163, goals 91 |
| E6 | 2026-12-14 | `bdaa0541f` | Local (swift test, macOS) | passou | PR do iOS do lote 1: family `RfAppDadosSkeletonAnd006Tests` 10, goals `RfAppDados006Tests` 8 (C01 do 001 mockado; C02 e C03 do 006 unitários) |
| E7 | 2026-12-17 | `3b5b1945` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: recipes 31 e family 157 testes; captura `dados-voltou-da-criacao` |
| E8 | 2026-12-17 | `1833398ad` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: shell 80, família 158, metas 104, alimentos 129, treinos 164, receitas 31, ui-web 84 e navegação 44 testes; `check-keyboard.mjs` com 16 conferências; 28 capturas comparadas, todas acima de 95% |
| E9 | 2026-12-24 | `6233d2146` | Local macOS: Gradle, swift test, Xcode; Maestro contra dev | passou | PR titsch-guilherme/my-family-pal#485 (branch `claude/project-thread-qw2pdi`); Android: 1276 testes do módulo 00; iPhone: núcleo 119, família 234, receitas 24, objetivos 105 (esta antes dos últimos commits, que não mexem em objetivos) e capturas e toque 48 de 48 no iPhone 18 Pro Max; captura `dados-voltou-da-criacao` no Android (97,7%) e no iPhone (98,2% no claro, 97,1% no escuro); jornada `01-navegacao-e-dados` 1 de 1 no Android e no iPhone |
| E10 | 2026-12-24 | `47a738e0a` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#485; web: família 189, objetivos 116 e receitas 40 testes, sem mudança de código web neste PR; a captura clara `dados-voltou-da-criacao` é a refeita em `62b80d1c6`, com o Snackbar novo (DEC-751), já na `main`; a escura é de `d0605c214` |
| E11 | 2026-12-25 | `cfa1f0f1a` | Local (JVM, Gradle, na nuvem) | passou | PR titsch-guilherme/my-family-pal#672 (DIV-1723); Android: 1289 testes do módulo 00 e 2353 no app inteiro; `Adr0078FoodsTest`, `Adr0078RecipesTest`, `Adr0078MenuTest`, `HttpHomeGatewayTest` e `NutritionReadScopesTest`; captura `dados-voltou-da-criacao` 97,8%. Jornadas no emulador pendentes |
| E12 | 2026-12-25 | `5f0e528e8` | Local (JVM, Gradle, na nuvem) | passou | PR titsch-guilherme/my-family-pal#717; Android: 1310 testes do módulo 00; as versões gravadas são apagadas ao sair da conta (`ReadYourWritesTest`) e o detalhe excluído não é relido (`RfAliAlimento007Test`, `RfAliReceita005Test`); captura `dados-voltou-da-criacao` 97,8% |
| E13 | 2027-01-01 | `7bb3109ff5` | Local (JVM, Gradle, nuvem) | passou | [PR 1165](https://github.com/titsch-guilherme/my-family-pal/pull/1165); app-android: 2162 testes do módulo 00, sem falha; quem acabou de entrar na família espera a Saúde e a Alimentação saberem (DIV-2761); captura `dados-voltou-da-criacao` refeita, 97,8% do protótipo |
| E14 | 2027-01-01 | `7bb3109ff5` | Local (Vitest e Chromium, nuvem) | passou | [PR 1165](https://github.com/titsch-guilherme/my-family-pal/pull/1165); web: família 240, objetivos 190, receitas 84, web-networking 62 e teclado 70, sem falha (DIV-2761); captura `dados-voltou-da-criacao` refeita, 99,4% do protótipo |
| E15 | 2027-01-01 | `dc82ae683d` | Dev (Maestro, emulador Android do Air) | passou | [PR 1165](https://github.com/titsch-guilherme/my-family-pal/pull/1165), em lote; jornada 00/01 contra dev, na primeira tentativa |
| E16 | 2027-01-01 | `a4d4db8486` | Local (swift test e simulador de iPhone, MacBook Air) | passou | [PR 1221](https://github.com/titsch-guilherme/my-family-pal/pull/1221), `DIV-2761` no iPhone: depois de entrar numa família, a recusa do serviço que ainda não a conhece é repetida por até 15 s; objetivos 216, família 271 e Core 214, sem falha; captura `dados-voltou-da-criacao` refeita, 97,0% e 98,1% do protótipo |
| E17 | 2027-01-01 | `a4d4db8486` | dev (Maestro, simulador de iPhone) | passou | [PR 1221](https://github.com/titsch-guilherme/my-family-pal/pull/1221); jornada 00/01 do iPhone, com o app de dev desse commit, o do lote `lote/ios-2027-01-01-11` |
| E18 | 2027-01-01 | `427a0c97ae` | Local (swift test e simulador de iPhone, MacBook Air) | passou | [PR 1221](https://github.com/titsch-guilherme/my-family-pal/pull/1221) com a main trazida; Core 213 e 89 no simulador, sem falha, e as capturas dos módulos 00 (88) e 01 (190) rodadas de novo; o código do app deste PR é o mesmo de `a4d4db8486` |
| E19 | 2027-01-01 | `427a0c97ae` | dev (Maestro, simulador de iPhone) | passou | [PR 1221](https://github.com/titsch-guilherme/my-family-pal/pull/1221) com a main trazida; jornada 00/01 do iPhone, com o app de dev desse commit |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-16 | validação inicial | C01, C02, C03, C04, C05 | — | E7 |
| V2 | 2026-12-17 | só web: Tela `compartilhado/DadosEConexao` 6ebdc280→b1fbc593; Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03, C04, C05 | — | E8 |
| V3 | 2026-12-24 | só and, ios: Tela `compartilhado/DadosEConexao` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03, C04, C05 | — | E9 |
| V4 | 2026-12-24 | só web: Componente `Snackbar` falta em web | C01, C02, C03, C04, C05 | — | E10 |
| V5 | 2027-01-01 | Tela `compartilhado/DadosEConexao` b1fbc593→624d0043 | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C04: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C05: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E10 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
