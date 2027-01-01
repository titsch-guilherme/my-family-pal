---
id: VAL-RF-IDF-CONVITE-014
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario]
afeta: [servico-identidade-familia, web-app, app-android, app-ios]
rf: RF-IDF-CONVITE-014
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-IDF-CONVITE-014 Convite de vínculo de conta Google a perfil de dependente

Requisito: [RF-IDF-CONVITE-014](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-014--convite-de-vínculo-de-conta-google-a-perfil-de-dependente) · capacidade `convites` · matriz: [RF-IDF-CONVITE-014](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-CONVITE-014` | `92be2d952a776cb6` | E2 |
| Cenário | `Criar convite de vínculo` | `d59575cbdcb33ba8` | E2 |
| Cenário | `Aceitar convite de vínculo` | `92ef55f542d9b867` | E2 |
| Cenário | `Conta já participa de família` | `a2bd61edf0411f2e` | E2 |
| RN | `RN-IDF-CONVITE-001` | `da77a896575af413` | E3 |
| RN | `RN-IDF-CONVITE-016` | `71c2322f21dca027` | E2 |
| Contrato | `codigo/contratos/family/commands/AcceptInvite.v1.json` | `232c24422c7c1ae9` | E4 |
| Contrato | `codigo/contratos/family/events/AccountLinkedToMember.v1.json` | `3738b24f5a6c202f` | E2 |
| Contrato | `codigo/contratos/family/commands/CreateAccountLinkInvite.v1.json` | `7e416898023d46e3` | E14 |
| Tela | `identidade-e-familia/AceitarConvite` | `37c68950fc9cd51e` | E15 |
| Tela | `identidade-e-familia/Dependente` | `cc5e39ea3f6f14ba` | E15 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `45548f5420e11dbb` | E15 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E12 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E2 |
| Componente | `Sheet` | `3bc0c698c67722db` | E12 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E15 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |
| Fluxo | `identidade-e-familia/03-aceitar-convite` | `458ca73cf75cdfd9` | E15 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-CONVITE-014` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Criar convite de vínculo | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-014.test.ts` | Local (Vitest) | E14 | passou |
| C01 Criar convite de vínculo | id-fam | unidade (comando, varredura, projeção e consulta em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-convite-014.test.ts` | Local (Vitest) | E14 | passou |
| C01 Criar convite de vínculo | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-convite.test.tsx` | Local (Vitest) | E11 | passou |
| C01 Criar convite de vínculo | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle, nuvem) | E12 | passou |
| C01 Criar convite de vínculo | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/01-identidade-e-familia/03-convites-entre-duas-contas.yaml` | dev | E13 | passou |
| C01 Criar convite de vínculo | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E15 | passou |
| C01 Criar convite de vínculo | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseFlowTests.swift` | Local (swift test, macOS) | E15 | passou |
| C02 Aceitar convite de vínculo | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-014.test.ts` | Local (Vitest) | E14 | passou |
| C02 Aceitar convite de vínculo | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle, nuvem) | E12 | passou |
| C02 Aceitar convite de vínculo | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/01-identidade-e-familia/03-convites-entre-duas-contas.yaml` | dev | E13 | passou |
| C02 Aceitar convite de vínculo | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E15 | passou |
| C02 Aceitar convite de vínculo | ios | mockado (ViewInspector, tela SwiftUI com adaptadores em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/InviteScreenTests.swift` | Local (swift test, macOS) | E15 | passou |
| C03 Conta já participa de família | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-014.test.ts` | Local (Vitest) | E14 | passou |
| C03 Conta já participa de família | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle, nuvem) | E12 | passou |
| C03 Conta já participa de família | and | unidade (pedido de login) | `codigo/apps/app-android/core/auth/src/test/kotlin/com/myfamilypal/core/auth/CognitoSessionProviderTest.kt` | Local (JVM, Gradle, nuvem) | E12 | passou |
| C03 Conta já participa de família | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/01-identidade-e-familia/03-convites-entre-duas-contas.yaml` | dev | E13 | passou |
| C03 Conta já participa de família | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E15 | passou |
| C03 Conta já participa de família | ios | mockado (ViewInspector, tela SwiftUI com adaptadores em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/InviteScreenTests.swift` | Local (swift test, macOS) | E15 | passou |
| C03 Conta já participa de família | ios | mockado (app montado, adaptadores em memória, no simulador) | `codigo/apps/app-ios/MyFamilyPalMockTests/AppSessionTests.swift` | Local (Xcode, simulador de iPhone) | E15 | passou |
| C03 Conta já participa de família | ios | mockado (app montado, adaptadores em memória, no simulador) | `codigo/apps/app-ios/MyFamilyPalMockTests/PersonChangeTests.swift` | Local (Xcode, simulador de iPhone) | E15 | passou |
| C03 Conta já participa de família | ios | unidade (CognitoSessionProvider, com o /oauth2/token simulado) | `codigo/apps/app-ios/Packages/Core/Tests/MFPAuthTests/CognitoSessionProviderTests.swift` | Local (swift test, macOS) | E15 | passou |
| C03 Conta já participa de família | web | unidade (pedido de login) | `codigo/pacotes/web-auth/tests/auth.test.ts` | Local (Vitest) | E11 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E3 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E4 | 2026-12-16 | `98d21922d` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | PR do convite relido (branch `claude/project-thread-n2oaao`, DEC-473); serviço 166 command-side + 89 query-side, web-app family 155, Android 1756, iOS Family 168 e snapshots 115; nenhum falhou. Jornada 03 do Maestro no emulador Android contra dev com este código: passou (2026-12-16). No iOS o app de dev não recebe o link do convite (PQ-182): sem E2E do aceite no app |
| E5 | 2026-12-17 | `13f7c07c9` | Local macOS: Vitest (web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | PR do convite de vínculo vencido (branch `claude/project-thread-n2oaao`); web-app family 156, Android 1779, iOS Family 171 e snapshots 115; nenhuma falha |
| E6 | 2026-12-17 | `c788aa7dd` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | PR titsch-guilherme/my-family-pal#267, depois da revisão (DEC-483); serviço 166 command-side + 91 query-side, web-app family 156, Android 1779, iOS Family 171 e snapshots 115; nenhuma falha |
| E7 | 2026-12-17 | `6d8a8ccd9` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#256; web: família 158, conta 19 e shell 80 testes; NavigationRail da r15 |
| E8 | 2026-12-17 | `1b6c0ce78` | Local macOS: swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#281; iOS família 213. Cada caso somado aqui foi visto falhar com a regra quebrada no app |
| E9 | 2026-12-17 | `2d8cd1182` | Local macOS: swift test e capturas no simulador (iOS) | passou | PR titsch-guilherme/my-family-pal#281; iOS: família 213, conta 30 e 115 capturas (código de `edd68f184`, igual) |
| E10 | 2026-12-17 | `2d8cd1182` | Local macOS: Vitest (web) | passou | PR titsch-guilherme/my-family-pal#281; web: família 162, conta 19, shell 131, web-auth 20 e ui-web 84 |
| E11 | 2027-01-01 | `42f4ddd222` | Local Linux (nuvem): Vitest (web-app) | passou | [PR 1184](https://github.com/titsch-guilherme/my-family-pal/pull/1184), `DIV-2780`: "Entrar com outra conta Google" sai da página uma vez e manda escolher a conta; web: família 240, shell 251, web-auth 76. Não visto com uma conta Google de verdade |
| E12 | 2027-01-01 | `69e4ebe984` | Local (JVM, Gradle, nuvem) | passou | [PR 1187](https://github.com/titsch-guilherme/my-family-pal/pull/1187), `DIV-2773` e `DIV-2781` no Android: "Entrar com outra conta Google" manda escolher a conta, e o convite é lido de novo quando a sessão termina; família, conta, login e app sem falha. Não visto com uma conta Google de verdade |
| E13 | 2027-01-01 | `1e2884b705` | dev (Maestro, emulador Android) | passou | [PR 1187](https://github.com/titsch-guilherme/my-family-pal/pull/1187); jornada 01/03 do Android, com o app de dev desse commit |
| E14 | 2027-01-01 | `fbbda0973a` | Local Linux (nuvem): Vitest (serviço) | passou | [PR 1207](https://github.com/titsch-guilherme/my-family-pal/pull/1207); serviço 322 command-side e 224 query-side, nenhuma falha; o contrato do convite de vínculo, mudado em 2026-12-17, conferido no serviço |
| E15 | 2027-01-01 | `a4d4db8486` | Local (swift test e simulador de iPhone, MacBook Air) | passou | [PR 1221](https://github.com/titsch-guilherme/my-family-pal/pull/1221), `DIV-2772` e `DIV-2781` no iPhone: "Entrar com outra conta" pergunta qual, e quem entra não encontra as telas da conta anterior; família 271, Core 214 e, no simulador, AppSessionTests e PersonChangeTests, sem falha; capturas `aceitar-convite` e `dependente` refeitas, 96,0% a 99,2% do protótipo. Não visto com duas contas Google num aparelho |
| E16 | 2027-01-01 | `a4d4db8486` | dev (Maestro, simulador de iPhone) | passou | [PR 1221](https://github.com/titsch-guilherme/my-family-pal/pull/1221); jornada 01/03 do iPhone, com o app de dev desse commit, o do lote `lote/ios-2027-01-01-11` |
| E17 | 2027-01-01 | `427a0c97ae` | Local (swift test e simulador de iPhone, MacBook Air) | passou | [PR 1221](https://github.com/titsch-guilherme/my-family-pal/pull/1221) com a main trazida; Core 213 e 89 no simulador, sem falha, e as capturas dos módulos 00 (88) e 01 (190) rodadas de novo; o código do app deste PR é o mesmo de `a4d4db8486` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-11 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-13 | RN `RN-IDF-CONVITE-001` 33d4f34c→da77a896; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→d93df143 | C01, C02, C03 | — | E3 |
| V3 | 2026-12-16 | Contrato `codigo/contratos/family/commands/AcceptInvite.v1.json` e1b297f5→232c2442; Tela `identidade-e-familia/AceitarConvite` d67a1e89→8e8304c3 | C01, C02, C03 | — | E4 |
| V4 | 2026-12-17 | só web: Componente `NavigationRail` 4feab192→6018bfc4; Componente `Sheet` d93df143→3bc0c698 | C01 | — | E7 |
| V5 | 2026-12-17 | só ios: Contrato `codigo/contratos/family/commands/CreateAccountLinkInvite.v1.json` 7ce05833→7e416898; Componente `NavigationRail` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02, C03 | — | E9 |
| V6 | 2026-12-17 | só web: Contrato `codigo/contratos/family/commands/CreateAccountLinkInvite.v1.json` falta em and, id-fam, web; Componente `NavigationRail` falta em and; Componente `Sheet` falta em and | C01 | — | E10 |
| V7 | 2027-01-01 | só web: Contrato `codigo/contratos/family/commands/CreateAccountLinkInvite.v1.json` falta em and, id-fam; Tela `identidade-e-familia/AceitarConvite` 8e8304c3→37c68950; Tela `identidade-e-familia/Dependente` b95613b4→cc5e39ea; Componente `Card` b0220584→45548f54; Componente `NavigationRail` falta em and; Componente `Sheet` falta em and; Componente `Snackbar` 40edabe7→4043294f; Fluxo `identidade-e-familia/03-aceitar-convite` d0a13056→458ca73c | C01, C03 | — | E11 |
| V8 | 2027-01-01 | só and: Contrato `codigo/contratos/family/commands/CreateAccountLinkInvite.v1.json` falta em and, id-fam; Tela `identidade-e-familia/AceitarConvite` falta em and, ios; Tela `identidade-e-familia/Dependente` falta em and, ios; Componente `Card` falta em and, ios; Componente `NavigationRail` falta em and; Componente `Sheet` falta em and; Componente `Snackbar` falta em and, ios; Fluxo `identidade-e-familia/03-aceitar-convite` falta em and, ios | C01, C02, C03 | — | E12 |
| V9 | 2027-01-01 | só id-fam: Contrato `codigo/contratos/family/commands/CreateAccountLinkInvite.v1.json` falta em id-fam; Tela `identidade-e-familia/AceitarConvite` falta em ios; Tela `identidade-e-familia/Dependente` falta em ios; Componente `Card` falta em ios; Componente `Snackbar` falta em ios; Fluxo `identidade-e-familia/03-aceitar-convite` falta em ios | C01, C02, C03 | — | E14 |
| V10 | 2027-01-01 | só ios: Tela `identidade-e-familia/AceitarConvite` falta em ios; Tela `identidade-e-familia/Dependente` falta em ios; Componente `Card` falta em ios; Componente `Snackbar` falta em ios; Fluxo `identidade-e-familia/03-aceitar-convite` falta em ios | C01, C02, C03 | — | E15 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

- 2026-12-17: até esta data, "Gerar novo convite de vínculo", no perfil do dependente com o convite vencido, sempre falhava no web, no Android e no iOS: os apps chamavam `RenewInvite`, que o serviço só aceita para membro pendente (422 `not-a-pending-member`). Agora chamam `CreateAccountLinkInvite`, que invalida o anterior (RN-IDF-CONVITE-009). Os adaptadores simulados aceitavam a chamada errada e escondiam o defeito; passaram a recusar como o serviço. A história não tem cenário próprio para o convite de vínculo vencido; os testes citam o C01.
- 2026-12-17 (DEC-483): depois da varredura de vencidos, a lista de convites trazia o vencido antes do novo, e o perfil mostrava o velho. Achado pela revisão do PR titsch-guilherme/my-family-pal#267. A consulta passou a devolver só o mais recente de cada pendente; o teste do `query-side` passa pela varredura. A correção muda o serviço: nenhuma jornada E2E a exercita, porque o prazo não se acelera em dev.
