---
id: VAL-RF-IDF-AUTH-010
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario]
afeta: [servico-identidade-familia, web-app, app-android, app-ios]
rf: RF-IDF-AUTH-010
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-IDF-AUTH-010 Excluir conta (item "Excluir conta" no perfil)

Requisito: [RF-IDF-AUTH-010](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-010--excluir-conta) · capacidade `autenticacao-google` · matriz: [RF-IDF-AUTH-010](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-AUTH-010` | `2b793cb550a85acc` | E14 |
| Cenário | `Itens no perfil` | `8f0c6b573cfbcd30` | E2 |
| Cenário | `Excluir conta` | `cde7e3b8b57a7131` | E2 |
| Cenário | `Único administrador ou único adulto ativo` | `02ac8a739b55ccd9` | E2 |
| Cenário | `Dependente com conta vinculada` | `9e2d48df9a52baed` | E2 |
| Cenário | `Conta com senha` | `3f82df6a9e865786` | E14 |
| Cenário | `Senha atual errada na exclusão` | `caae742b9d6a0acc` | E14 |
| Cenário | `Conta com senha e com Google` | `40a264e6421644eb` | E14 |
| Cenário | `Google recusado ou de outra conta` | `4047d07adcc2dcdd` | E14 |
| RN | `RN-IDF-AUTH-010` | `c631014375e4afce` | E2 |
| Contrato | `codigo/contratos/family/commands/DeleteUserAccount.v1.json` | `86061ee1f7bd28de` | E2 |
| Contrato | `codigo/contratos/family/events/FamilyDeleted.v1.json` | `25ebecdada9bf7da` | E2 |
| Contrato | `codigo/contratos/family/events/MemberLeft.v1.json` | `1879332691fb9709` | E2 |
| Contrato | `codigo/contratos/family/events/UserAccountDeleted.v1.json` | `851068bc53d56295` | E2 |
| Tela | `identidade-e-familia/PerfilAdulto` | `7451d71a75d1abf1` | E14 |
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
| C01 Itens no perfil | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-010.test.ts` | Local (Vitest) | E14 | passou |
| C01 Itens no perfil | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/account/tests/rf-idf-auth.test.tsx` | Local (Vitest) | E14 | passou |
| C01 Itens no perfil | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/AccountTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C01 Itens no perfil | and | E2E (Maestro caixa preta contra dev) | `codigo/e2e-mobile/flows/01-identidade-e-familia/01-primeiro-acesso.yaml` | dev | E21 | passou |
| C01 Itens no perfil | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E25 | passou |
| C02 Excluir conta | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-010.test.ts` | Local (Vitest) | E14 | passou |
| C02 Excluir conta | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/account/tests/rf-idf-auth.test.tsx` | Local (Vitest) | E14 | passou |
| C02 Excluir conta | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/family/tests/rf-idf-auth.test.tsx` | Local (Vitest) | E14 | passou |
| C02 Excluir conta | web | unidade (Vitest, adaptador Cognito com o token handler) | `codigo/pacotes/web-auth/tests/auth.test.ts` | Local (Vitest) | E14 | passou |
| C02 Excluir conta | id-fam | unidade (Vitest, token handler) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-auth-006.test.ts` | Local (Vitest) | E14 | passou |
| C02 Excluir conta | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C02 Excluir conta | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/AccountTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C02 Excluir conta | and | unitário (JVM, provedor de sessão Cognito) | `codigo/apps/app-android/core/auth/src/test/kotlin/com/myfamilypal/core/auth/CognitoSessionProviderTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C02 Excluir conta | and | E2E (Maestro caixa preta contra dev) | `codigo/e2e-mobile/flows/01-identidade-e-familia/03-convites-entre-duas-contas.yaml` | dev | E21 | passou |
| C02 Excluir conta | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E25 | passou |
| C02 Excluir conta | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E25 | passou |
| C02 Excluir conta | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseFlowTests.swift` | Local (swift test, macOS) | E25 | passou |
| C02 Excluir conta | ios | unidade (AppSession sobre uma sessão gravadora) | `codigo/apps/app-ios/MyFamilyPalMockTests/AppSessionTests.swift` | Local (xcodebuild test, simulador iPhone) | E19 | passou |
| C02 Excluir conta | ios | unidade (CognitoSessionProvider, com o /oauth2/token simulado) | `codigo/apps/app-ios/Packages/Core/Tests/MFPAuthTests/CognitoSessionProviderTests.swift` | Local (swift test, macOS) | E25 | passou |
| C03 Único administrador ou único adulto ativo | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-010.test.ts` | Local (Vitest) | E14 | passou |
| C03 Único administrador ou único adulto ativo | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/family/tests/rf-idf-auth.test.tsx` | Local (Vitest) | E14 | passou |
| C03 Único administrador ou único adulto ativo | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyScreenContentTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C03 Único administrador ou único adulto ativo | and | E2E (Maestro caixa preta contra dev) | `codigo/e2e-mobile/flows/01-identidade-e-familia/01-primeiro-acesso.yaml` | dev | E21 | passou |
| C03 Único administrador ou único adulto ativo | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E25 | passou |
| C04 Dependente com conta vinculada | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-010.test.ts` | Local (Vitest) | E14 | passou |
| C04 Dependente com conta vinculada | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/account/tests/rf-idf-auth.test.tsx` | Local (Vitest) | E14 | passou |
| C04 Dependente com conta vinculada | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/AccountTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C04 Dependente com conta vinculada | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E25 | passou |
| C05 Conta com senha | id-fam | unitário (Vitest, comandos do serviço em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-010.test.ts` | Local (Vitest) | E14 | passou |
| C05 Conta com senha | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/modules/account/tests/rf-idf-auth-010-senha.test.tsx` | Local (Vitest) | E14 | passou |
| C05 Conta com senha | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/modules/family/tests/rf-idf-auth-010-senha.test.tsx` | Local (Vitest) | E14 | passou |
| C05 Conta com senha | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest) | E14 | passou |
| C05 Conta com senha | and | mockado (Robolectric Compose, tela com a sessão simulada) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfAuth010PasswordScreenTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C05 Conta com senha | and | unitário (JVM, ViewModel) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfAuth010PasswordTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C05 Conta com senha | and | unitário (JVM, provedor de sessão Cognito) | `codigo/apps/app-android/core/auth/src/test/kotlin/com/myfamilypal/core/auth/CognitoSessionProviderTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C05 Conta com senha | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C05 Conta com senha | and | E2E (Maestro caixa preta contra dev: mais de 5 minutos depois do login) | `codigo/e2e-mobile/flows/01-identidade-e-familia/09-excluir-conta-com-senha.yaml` | dev | E21 | passou |
| C05 Conta com senha | ios |  |  |  |  |  |
| C06 Senha atual errada na exclusão | id-fam | unitário (Vitest, token handler) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-auth-006.test.ts` | Local (Vitest) | E14 | passou |
| C06 Senha atual errada na exclusão | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/modules/account/tests/rf-idf-auth-010-senha.test.tsx` | Local (Vitest) | E14 | passou |
| C06 Senha atual errada na exclusão | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/modules/family/tests/rf-idf-auth-010-senha.test.tsx` | Local (Vitest) | E14 | passou |
| C06 Senha atual errada na exclusão | web | unitário (Vitest) | `codigo/pacotes/web-auth/tests/rf-idf-senha.test.ts` | Local (Vitest) | E14 | passou |
| C06 Senha atual errada na exclusão | and | mockado (Robolectric Compose, tela com a sessão simulada) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfAuth010PasswordScreenTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C06 Senha atual errada na exclusão | and | unitário (JVM, ViewModel) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfAuth010PasswordTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C06 Senha atual errada na exclusão | and | unitário (JVM, provedor de sessão Cognito) | `codigo/apps/app-android/core/auth/src/test/kotlin/com/myfamilypal/core/auth/CognitoSessionProviderTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C06 Senha atual errada na exclusão | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C06 Senha atual errada na exclusão | and | E2E (Maestro caixa preta contra dev) | `codigo/e2e-mobile/flows/01-identidade-e-familia/09-excluir-conta-com-senha.yaml` | dev | E21 | passou |
| C06 Senha atual errada na exclusão | ios |  |  |  |  |  |
| C07 Conta com senha e com Google | id-fam | — | N/A — o serviço não escolhe o meio: o app decide pelo token | — | — | — |
| C07 Conta com senha e com Google | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/modules/account/tests/rf-idf-auth-010-senha.test.tsx` | Local (Vitest) | E14 | passou |
| C07 Conta com senha e com Google | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/modules/family/tests/rf-idf-auth-010-senha.test.tsx` | Local (Vitest) | E14 | passou |
| C07 Conta com senha e com Google | web | unitário (Vitest) | `codigo/pacotes/web-auth/tests/rf-idf-senha.test.ts` | Local (Vitest) | E14 | passou |
| C07 Conta com senha e com Google | and | mockado (Robolectric Compose, tela com a sessão simulada) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfAuth010PasswordScreenTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C07 Conta com senha e com Google | and | unitário (JVM, ViewModel) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfAuth010PasswordTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C07 Conta com senha e com Google | and | unitário (JVM, provedor de sessão Cognito) | `codigo/apps/app-android/core/auth/src/test/kotlin/com/myfamilypal/core/auth/CognitoSessionProviderTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C07 Conta com senha e com Google | ios |  |  |  |  |  |
| C08 Google recusado ou de outra conta | id-fam | — | N/A — a recusa acontece no login do Google e nenhum pedido de exclusão sai | — | — | — |
| C08 Google recusado ou de outra conta | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/modules/account/tests/rf-idf-auth-010-senha.test.tsx` | Local (Vitest) | E14 | passou |
| C08 Google recusado ou de outra conta | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/modules/family/tests/rf-idf-auth-010-senha.test.tsx` | Local (Vitest) | E14 | passou |
| C08 Google recusado ou de outra conta | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest) | E14 | passou |
| C08 Google recusado ou de outra conta | web | unitário (Vitest) | `codigo/pacotes/web-auth/tests/auth.test.ts` | Local (Vitest) | E14 | passou |
| C08 Google recusado ou de outra conta | and | mockado (Robolectric Compose, tela com a sessão simulada) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfAuth010PasswordScreenTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C08 Google recusado ou de outra conta | and | unitário (JVM, ViewModel) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfAuth010PasswordTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C08 Google recusado ou de outra conta | and | unitário (JVM, provedor de sessão Cognito) | `codigo/apps/app-android/core/auth/src/test/kotlin/com/myfamilypal/core/auth/CognitoSessionProviderTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C08 Google recusado ou de outra conta | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | Local (JVM, Gradle) | E20 | passou |
| C08 Google recusado ou de outra conta | ios | unidade (modelo + sessão em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E23 | passou |
| C08 Google recusado ou de outra conta | ios | unidade (modelo + sessão em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E23 | passou |
| C08 Google recusado ou de outra conta | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseFlowTests.swift` | Local (swift test, macOS) | E23 | passou |
| C08 Google recusado ou de outra conta | ios | unidade (CognitoSessionProvider, com o /oauth2/token simulado) | `codigo/apps/app-ios/Packages/Core/Tests/MFPAuthTests/CognitoSessionProviderTests.swift` | Local (swift test, macOS) | E23 | passou |
| C08 Google recusado ou de outra conta | ios | screenshot (captura do roteiro) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilySnapshotTests.swift` | Local (simulador, macOS) | E24 | passou |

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
| E9 | 2026-12-26 | `65975755e` | Local Linux (nuvem): Gradle JVM (Android) | passou | PR titsch-guilherme/my-family-pal#827 (branch `claude/reautenticar-conta-atual-android`), DIV-2140 e DIV-2142; Android: core/auth 25, família 369 e conta 61; os testes novos foram vistos falhar sem a correção |
| E10 | 2026-12-26 | `52c01b119` | Local Linux (nuvem): Vitest (serviço, web), suíte de teclado e capturas do web | passou | PR titsch-guilherme/my-family-pal#830 (branch `claude/reautenticar-a-mesma-conta`), DIV-2141 e DIV-2143; serviço 242 command-side e 162 query-side, web-auth 37, família 203, conta 24, shell 160 e teclado 16; os testes novos foram vistos falhar sem a correção |
| E12 | 2026-12-26 | `cd8d0cea8` | Local Linux (nuvem): Gradle JVM e Roborazzi (Android) | passou | PR titsch-guilherme/my-family-pal#827; suíte JVM do app inteira, 2920 testes, nenhum falhou; capturas `login`, `perfil-proprio` e `excluir-conta` refeitas |
| E13 | 2026-12-26 | `ee67a33826` | Local Linux (nuvem): Vitest (web-app) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#879; web: conta 40, família 223, shell 212, web-auth 63 |
| E14 | 2026-12-26 | `3737e3869e` | Local Linux (nuvem): Vitest (serviço, web-app) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#884, DIV-2194; serviço 247 command-side e 164 query-side; web: conta 48, família 230, shell 215, web-auth 72 |
| E15 | 2026-12-26 | `a1ee831c6` | Local macOS: swift test, teste do app e capturas no simulador iPhone MFP 2 (iOS) | passou | PR titsch-guilherme/my-family-pal#806; DIV-2102: a reautenticação de excluir a conta chega à sessão real (o teste novo falha sem a correção); Core 131, família 248, conta 30 e 130 capturas |
| E16 | 2026-12-26 | `ae789bd29` | Local (JVM e Roborazzi, Gradle) | passou | main, sem mudança do Android no PR titsch-guilherme/my-family-pal#806; unit-jvm do módulo 01, 2.913 testes, nenhuma falha |
| E17 | 2026-12-26 | `38cbd3344` | Local (Vitest) | passou | main, sem mudança do web no PR titsch-guilherme/my-family-pal#806; conta 24 e família 199; sem a jornada E2E |
| E18 | 2026-12-26 | `6999f4878` | Local (swift test e simulador, macOS) | passou | PR titsch-guilherme/my-family-pal#806, com a correção da revisão (`DIV-2102`): o perfil de quem tem família também pede a reautenticação. Core 131, conta 30, família 249, capturas 130 e `AppSessionTests`. O teste novo falha sem a correção |
| E19 | 2026-12-26 | `d7971af98` | Local (swift test e simulador iPhone, macOS) | passou | PR titsch-guilherme/my-family-pal#806: a reautenticação recusa outra conta, mantém a sessão e mostra o aviso (`DIV-2102`); Core 134, conta 31, família 250, capturas 130, Core no simulador e `AppSessionTests`, sem falha. O teste da outra conta falha sem a correção |
| E20 | 2026-12-27 | `34e708b06d` | Local Linux (nuvem): Gradle JVM e Roborazzi (Android) | passou | PR titsch-guilherme/my-family-pal#925 (branch `claude/excluir-conta-senha-android`), DIV-2194; suíte JVM do módulo 01 no app, 3.614 testes, nenhum falhou; as 32 capturas das telas tocadas foram refeitas, 10 delas (o pedido da senha) entre 89,1% e 94,8% do protótipo |
| E21 | 2026-12-27 | `3672382991` | dev (Maestro, emulador Android; app `dev` do commit `3672382991`) | passou | PR titsch-guilherme/my-family-pal#925; jornadas `01/01-primeiro-acesso`, `01/03-convites-entre-duas-contas` e `01/09-excluir-conta-com-senha` (nova), 3 de 3. A 09 falhou na primeira rodada, porque o roteiro não apagava a senha errada inteira; passou com o roteiro de `26964996ec`, no mesmo app |
| E22 | 2026-12-26 | `be7ea902a` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#916 (sobre o titsch-guilherme/my-family-pal#913), antes da revisão; o perfil diz que a conta não foi excluída, e não que faltou rede (C08); conta 50 e família 256, sem falha. Falta a captura `excluir-conta-recusada` no simulador |
| E23 | 2026-12-26 | `eca13f8d4` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#916, com a correção da revisão: a recusa do Google, também o "Cancelar" da tela dele, mostra o aviso; sem rede fica o texto de conexão; fechar o navegador não avisa. Core 153, conta 50 e família 256, sem falha. Falta a captura `excluir-conta-recusada` no simulador |
| E24 | 2026-12-28 | `178650638` | Local (swift test e simulador, macOS); jornadas em dev | passou | PR titsch-guilherme/my-family-pal#916; família 260 e capturas do 01 43 em `178650638`, conta 54 e Core 177 em `9b5d57a46`, sem falha. Captura nova `excluir-conta-recusada`, 98,6% e 98,7%; `excluir-conta` e `perfil-proprio` refeitas, todas acima de 96%. Jornadas `01/01-primeiro-acesso` (`286aa7f4c`) e `01/03-convites-com-aceite-pelo-web` (`636f673f4`) no iPhone |
| E25 | 2026-12-31 | `339b12f8cc` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1101; o conteúdo do diálogo é obrigatório, e "Excluir conta" sem família volta a listar o que se perde (DIV-2600); Core 207, conta 57 e família 267, sem falha |
| E26 | 2026-12-31 | `ce9f731de6` | dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | PR titsch-guilherme/my-family-pal#1101; jornada 01/03 passou inteira; a 01/01 passou em `339b12f8cc`, com o mesmo código do app |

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
| V6 | 2026-12-26 | só web: Tela `identidade-e-familia/PerfilAdulto` b56b3a43→9b3085db | C01, C02, C03, C04 | — | E10 |
| V7 | 2026-12-26 | só and, ios: Tela `identidade-e-familia/PerfilAdulto` falta em and, ios | — | C01: só texto, a r34 do 01 (DEC-1662) completou os README das telas e do fluxo, e o protótipo que este critério usa não mudou; C02: só texto, a r34 do 01 (DEC-1662) completou os README das telas e do fluxo, e o protótipo que este critério usa não mudou; C03: só texto, a r34 do 01 (DEC-1662) completou os README das telas e do fluxo, e o protótipo que este critério usa não mudou; C04: só texto, a r34 do 01 (DEC-1662) completou os README das telas e do fluxo, e o protótipo que este critério usa não mudou | E8 |
| V8 | 2026-12-26 | só and: código do Android (DIV-2140, DIV-2142); nenhum artefato do carimbo mudou | C01, C02, C03, C04 | — | E12 |
| V9 | 2026-12-26 | só web: Tela `identidade-e-familia/PerfilAdulto` 9b3085db→28a209a2 | C01, C02, C03, C04 | — | E13 |
| V10 | 2026-12-26 | só and: Tela `identidade-e-familia/PerfilAdulto` falta em and, ios | — | C01: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram; C02: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram; C03: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram; C04: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram | E13 |
| V11 | 2026-12-26 | só ios: Tela `identidade-e-familia/PerfilAdulto` falta em ios | — | C01: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram; C02: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram; C03: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram; C04: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram | E13 |
| V12 | 2026-12-26 | só id-fam, web: RF `RF-IDF-AUTH-010` 8b25b258→2b793cb5; Cenário `Conta com senha` novo; Cenário `Senha atual errada na exclusão` novo; Cenário `Conta com senha e com Google` novo; Cenário `Google recusado ou de outra conta` novo; Tela `identidade-e-familia/PerfilAdulto` 28a209a2→4274ed08 | C01, C02, C03, C04, C05, C06, C07, C08 | — | E14 |
| V13 | 2026-12-26 | só and: RF `RF-IDF-AUTH-010` falta em and, ios; Cenário `Conta com senha` falta em and, ios; Cenário `Senha atual errada na exclusão` falta em and, ios; Cenário `Conta com senha e com Google` falta em and, ios; Cenário `Google recusado ou de outra conta` falta em and, ios; Tela `identidade-e-familia/PerfilAdulto` falta em and, ios | — | C01: a r37 do 01 só acrescentou ao protótipo os estados da reautenticação com a senha atual, e os estados deste cenário não mudaram; C02: a r37 do 01 só acrescentou ao protótipo os estados da reautenticação com a senha atual, e os estados deste cenário não mudaram; C03: a r37 do 01 só acrescentou ao protótipo os estados da reautenticação com a senha atual, e os estados deste cenário não mudaram; C04: a r37 do 01 só acrescentou ao protótipo os estados da reautenticação com a senha atual, e os estados deste cenário não mudaram; C05: cenário novo da r37, ainda sem código neste app, com a linha em branco até o PR dele (DIV-2194); C06: cenário novo da r37, ainda sem código neste app, com a linha em branco até o PR dele (DIV-2194); C07: cenário novo da r37, ainda sem código neste app, com a linha em branco até o PR dele (DIV-2194); C08: cenário novo da r37, ainda sem código neste app, com a linha em branco até o PR dele (DIV-2194) | E14 |
| V14 | 2026-12-26 | só ios: RF `RF-IDF-AUTH-010` falta em ios; Cenário `Conta com senha` falta em ios; Cenário `Senha atual errada na exclusão` falta em ios; Cenário `Conta com senha e com Google` falta em ios; Cenário `Google recusado ou de outra conta` falta em ios; Tela `identidade-e-familia/PerfilAdulto` falta em ios | — | C01: a r37 do 01 só acrescentou ao protótipo os estados da reautenticação com a senha atual, e os estados deste cenário não mudaram; C02: a r37 do 01 só acrescentou ao protótipo os estados da reautenticação com a senha atual, e os estados deste cenário não mudaram; C03: a r37 do 01 só acrescentou ao protótipo os estados da reautenticação com a senha atual, e os estados deste cenário não mudaram; C04: a r37 do 01 só acrescentou ao protótipo os estados da reautenticação com a senha atual, e os estados deste cenário não mudaram; C05: cenário novo da r37, ainda sem código neste app, com a linha em branco até o PR dele (DIV-2194); C06: cenário novo da r37, ainda sem código neste app, com a linha em branco até o PR dele (DIV-2194); C07: cenário novo da r37, ainda sem código neste app, com a linha em branco até o PR dele (DIV-2194); C08: cenário novo da r37, ainda sem código neste app, com a linha em branco até o PR dele (DIV-2194) | E14 |
| V15 | 2027-01-01 | Tela `identidade-e-familia/PerfilAdulto` 4274ed08→7451d71a | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C04: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C05: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C06: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C07: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C08: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E14 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
