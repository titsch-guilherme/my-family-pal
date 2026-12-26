---
id: VAL-RF-IDF-AUTH-010
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario]
afeta: [servico-identidade-familia, web-app, app-android, app-ios]
rf: RF-IDF-AUTH-010
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-IDF-AUTH-010 Excluir conta (item "Excluir conta" no perfil)

Requisito: [RF-IDF-AUTH-010](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-010--excluir-conta) · capacidade `autenticacao-google` · matriz: [RF-IDF-AUTH-010](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-AUTH-010` | `8b25b258b07d4e0e` | E2 |
| Cenário | `Itens no perfil` | `8f0c6b573cfbcd30` | E2 |
| Cenário | `Excluir conta` | `cde7e3b8b57a7131` | E2 |
| Cenário | `Único administrador ou único adulto ativo` | `02ac8a739b55ccd9` | E2 |
| Cenário | `Dependente com conta vinculada` | `9e2d48df9a52baed` | E2 |
| RN | `RN-IDF-AUTH-010` | `c631014375e4afce` | E2 |
| Contrato | `codigo/contratos/family/commands/DeleteUserAccount.v1.json` | `86061ee1f7bd28de` | E2 |
| Contrato | `codigo/contratos/family/events/FamilyDeleted.v1.json` | `25ebecdada9bf7da` | E2 |
| Contrato | `codigo/contratos/family/events/MemberLeft.v1.json` | `1879332691fb9709` | E2 |
| Contrato | `codigo/contratos/family/events/UserAccountDeleted.v1.json` | `851068bc53d56295` | E2 |
| Tela | `identidade-e-familia/PerfilAdulto` | `9b3085dbc4bcba13` | E11 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `45548f5420e11dbb` | E7 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E7 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E7 |
| Componente | `Sheet` | `3bc0c698c67722db` | E7 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-AUTH-010` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Itens no perfil | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-010.test.ts` | Local (Vitest) | E3 | passou |
| C01 Itens no perfil | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/account/tests/rf-idf-auth.test.tsx` | Local (Vitest) | E11 | passou |
| C01 Itens no perfil | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/AccountTest.kt` | Local (JVM, Gradle) | E10 | passou |
| C01 Itens no perfil | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E13 | passou |
| C02 Excluir conta | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-010.test.ts` | Local (Vitest) | E3 | passou |
| C02 Excluir conta | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/account/tests/rf-idf-auth.test.tsx` | Local (Vitest) | E11 | passou |
| C02 Excluir conta | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/family/tests/rf-idf-auth.test.tsx` | Local (Vitest) | E11 | passou |
| C02 Excluir conta | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | Local (JVM, Gradle) | E10 | passou |
| C02 Excluir conta | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/AccountTest.kt` | Local (JVM, Gradle) | E10 | passou |
| C02 Excluir conta | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E13 | passou |
| C02 Excluir conta | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E13 | passou |
| C02 Excluir conta | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseFlowTests.swift` | Local (swift test, macOS) | E13 | passou |
| C02 Excluir conta | ios | unidade (AppSession sobre uma sessão gravadora) | `codigo/apps/app-ios/MyFamilyPalMockTests/AppSessionTests.swift` | Local (xcodebuild test, simulador iPhone) | E13 | passou |
| C02 Excluir conta | ios | unidade (CognitoSessionProvider, com o /oauth2/token simulado) | `codigo/apps/app-ios/Packages/Core/Tests/MFPAuthTests/CognitoSessionProviderTests.swift` | Local (swift test, macOS) | E13 | passou |
| C03 Único administrador ou único adulto ativo | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-010.test.ts` | Local (Vitest) | E3 | passou |
| C03 Único administrador ou único adulto ativo | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/family/tests/rf-idf-auth.test.tsx` | Local (Vitest) | E11 | passou |
| C03 Único administrador ou único adulto ativo | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyScreenContentTest.kt` | Local (JVM, Gradle) | E10 | passou |
| C03 Único administrador ou único adulto ativo | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E13 | passou |
| C04 Dependente com conta vinculada | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-010.test.ts` | Local (Vitest) | E3 | passou |
| C04 Dependente com conta vinculada | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/account/tests/rf-idf-auth.test.tsx` | Local (Vitest) | E11 | passou |
| C04 Dependente com conta vinculada | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/AccountTest.kt` | Local (JVM, Gradle) | E10 | passou |
| C04 Dependente com conta vinculada | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E13 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E3 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E4 | 2026-12-17 | `879c7c6b8` | Local macOS: Vitest, swift test e capturas no simulador (iOS) | passou | PR dos casos do iPhone (branch `claude/project-thread-n2oaao`); iOS: core 86, família 187, conta 30 e 115 capturas; web: família 162, conta 19, web-auth 20, shell 80, ui-web 84 e teclado 16 |
| E5 | 2026-12-17 | `1b6c0ce78` | Local macOS: swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#281; iOS família 213. Cada caso somado aqui foi visto falhar com a regra quebrada no app |
| E6 | 2026-12-23 | `8878fcf22` | Local Linux (nuvem): Vitest, suíte de teclado e capturas do web | passou | PR da DIV-553 (branch `claude/excluir-conta-sai-na-hora`); família 185, conta 20, web-auth 20, shell 135, ui-web 92 e teclado 16; capturas `perfil-proprio` e `excluir-conta` de 99,8% a 100% |
| E7 | 2026-12-23 | `9c833efb1` | Local macOS: Gradle JVM e Roborazzi (Android), swift test e capturas no simulador iPhone 18 Pro Max (iOS) | passou | [PR 451](https://github.com/titsch-guilherme/my-family-pal/pull/451) (branch `claude/excluir-conta-sai-na-hora`), sem mudança no código dos apps; Android: família 356 e conta 39; iOS: família 232 e conta 30; capturas `perfil-proprio` e `excluir-conta`: Android de 96,5% a 98,7%, iPhone de 96,4% a 98,8% |
| E8 | 2026-12-23 | `5fe1f2a23` | Local macOS: Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#485 (branch `claude/project-thread-qw2pdi`); DIV-1180: o iPhone sai na hora depois de excluir a conta, sem reler a família; Android família 357 e conta 39; iOS família 234 e conta 30 |
| E9 | 2026-12-26 | `a1ee831c6` | Local macOS: swift test, teste do app e capturas no simulador iPhone MFP 2 (iOS) | passou | PR titsch-guilherme/my-family-pal#806; DIV-2102: a reautenticação de excluir a conta chega à sessão real (o teste novo falha sem a correção); Core 131, família 248, conta 30 e 130 capturas |
| E10 | 2026-12-26 | `ae789bd29` | Local (JVM e Roborazzi, Gradle) | passou | main, sem mudança do Android no PR titsch-guilherme/my-family-pal#806; unit-jvm do módulo 01, 2.913 testes, nenhuma falha |
| E11 | 2026-12-26 | `38cbd3344` | Local (Vitest) | passou | main, sem mudança do web no PR titsch-guilherme/my-family-pal#806; conta 24 e família 199; sem a jornada E2E |
| E12 | 2026-12-26 | `6999f4878` | Local (swift test e simulador, macOS) | passou | PR titsch-guilherme/my-family-pal#806, com a correção da revisão (`DIV-2102`): o perfil de quem tem família também pede a reautenticação. Core 131, conta 30, família 249, capturas 130 e `AppSessionTests`. O teste novo falha sem a correção |
| E13 | 2026-12-26 | `d7971af98` | Local (swift test e simulador iPhone, macOS) | passou | PR titsch-guilherme/my-family-pal#806: a reautenticação recusa outra conta, mantém a sessão e mostra o aviso (`DIV-2102`); Core 134, conta 31, família 250, capturas 130, Core no simulador e `AppSessionTests`, sem falha. O teste da outra conta falha sem a correção |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-11 | validação inicial | C01, C02, C03, C04 | — | E2 |
| V2 | 2026-12-13 | Tela `identidade-e-familia/PerfilAdulto` 232bcbdb→2efc7bd7; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→d93df143 | C01, C02, C03, C04 | — | E3 |
| V3 | 2026-12-17 | só ios, web: Tela `identidade-e-familia/PerfilAdulto` 2efc7bd7→cef4b6dc; Componente `NavigationRail` 4feab192→6018bfc4; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03, C04 | — | E4 |
| V4 | 2026-12-23 | só web: Tela `identidade-e-familia/PerfilAdulto` cef4b6dc→b56b3a43; Componente `Card` b0220584→45548f54; Componente `ListItem` novo; Componente `NavigationRail` falta em and; Componente `Sheet` falta em and | C01, C02, C03, C04 | — | E6 |
| V5 | 2026-12-23 | só and, ios: Tela `identidade-e-familia/PerfilAdulto` falta em and, ios; Componente `Card` falta em and, ios; Componente `ListItem` falta em and, ios; Componente `NavigationRail` falta em and; Componente `Sheet` falta em and | C01, C02, C03, C04 | — | E7 |
| V6 | 2026-12-25 | só ios: Tela `identidade-e-familia/PerfilAdulto` b56b3a43→9b3085db | C01, C02, C03, C04 | — | E9 |
| V7 | 2026-12-25 | só and: Tela `identidade-e-familia/PerfilAdulto` falta em and, web | C01, C02, C03, C04 | — | E10 |
| V8 | 2026-12-25 | só web: Tela `identidade-e-familia/PerfilAdulto` falta em web | C01, C02, C03, C04 | — | E11 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
