---
id: VAL-RF-IDF-MEMBRO-008
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario]
afeta: [servico-identidade-familia, web-app, app-android, app-ios]
rf: RF-IDF-MEMBRO-008
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-IDF-MEMBRO-008 Perfil de membro adulto

Requisito: [RF-IDF-MEMBRO-008](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-008--perfil-de-membro-adulto) · capacidade `cadastro-de-membros` · matriz: [RF-IDF-MEMBRO-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-MEMBRO-008` | `dda1df554317878f` | E10 |
| Cenário | `Administrador abre perfil de adulto` | `d0baa30437a512ee` | E10 |
| Cenário | `Usuário abre o próprio perfil` | `96549a367b286858` | E10 |
| Cenário | `Zona de perigo separa as ações que apagam ou tiram o acesso` | `df0be92e7edea8ed` | E10 |
| Cenário | `Perfil sem ação destrutiva não mostra a zona` | `7ab5829bc4fc2357` | E10 |
| RN | `RN-IDF-MEMBRO-011` | `6b3ed7c6c992ecee` | E1 |
| RN | `RN-IDF-MEMBRO-014` | `66a84b6c262344b1` | E10 |
| Contrato | `codigo/contratos/family/queries/GetMemberProfile.v1.json` | `9803632076c0fa6e` | E10 |
| Tela | `identidade-e-familia/PerfilAdulto` | `7451d71a75d1abf1` | E10 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `Card` | `45548f5420e11dbb` | E10 |
| Componente | `Field` | `d52ff7b13a7cc200` | E3 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E10 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E9 |
| Componente | `Sheet` | `3bc0c698c67722db` | E9 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |
| Fluxo | `identidade-e-familia/04-perfil-sair-e-excluir-conta` | `4bf12c461788c266` | E10 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-MEMBRO-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Administrador abre perfil de adulto | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-membro-008.test.ts` | Local (Vitest) | E11 | passou |
| C01 Administrador abre perfil de adulto | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-membro.test.tsx` | Local (Vitest) | E11 | passou |
| C01 Administrador abre perfil de adulto | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | Local (JVM, Gradle) | E9 | passou |
| C01 Administrador abre perfil de adulto | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E10 | passou |
| C01 Administrador abre perfil de adulto | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseFlowTests.swift` | Local (swift test, macOS) | E10 | passou |
| C02 Usuário abre o próprio perfil | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-membro-008.test.ts` | Local (Vitest) | E11 | passou |
| C02 Usuário abre o próprio perfil | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-membro.test.tsx` | Local (Vitest) | E11 | passou |
| C02 Usuário abre o próprio perfil | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | Local (JVM, Gradle) | E9 | passou |
| C02 Usuário abre o próprio perfil | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E10 | passou |
| C02 Usuário abre o próprio perfil | and | mockado (tela Compose com Robolectric, família em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfPreferencesTest.kt` | Local (JVM, Gradle) | E9 | passou |
| C03 Zona de perigo separa as ações que apagam ou tiram o acesso | id-fam | — | N/A — a zona de perigo é só da tela; o serviço não muda (RN-IDF-MEMBRO-014) | — | — | — |
| C03 Zona de perigo separa as ações que apagam ou tiram o acesso | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-membro.test.tsx` | Local (Vitest) | E11 | passou |
| C03 Zona de perigo separa as ações que apagam ou tiram o acesso | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/01-identidade-e-familia/07-idioma-unidades-e-zona-de-perigo.spec.mjs` | dev | E12 | passou |
| C03 Zona de perigo separa as ações que apagam ou tiram o acesso | and | mockado (tela Compose com Robolectric, família em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfPreferencesTest.kt` | Local (JVM, Gradle) | E9 | passou |
| C03 Zona de perigo separa as ações que apagam ou tiram o acesso | ios | mockado (tela com gateway em memória, ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfIdfMembro011Tests.swift` | Local (swift test, macOS) | E10 | passou |
| C03 Zona de perigo separa as ações que apagam ou tiram o acesso | ios | screenshot (swift-snapshot-testing no simulador, capturas `membro-adulto` e `perfil-proprio` do roteiro) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilySnapshotTests.swift` | Local (xcodebuild, simulador iOS) | E10 | passou |
| C04 Perfil sem ação destrutiva não mostra a zona | id-fam | — | N/A — a zona de perigo é só da tela; o serviço não muda (RN-IDF-MEMBRO-014) | — | — | — |
| C04 Perfil sem ação destrutiva não mostra a zona | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-membro.test.tsx` | Local (Vitest) | E11 | passou |
| C04 Perfil sem ação destrutiva não mostra a zona | and | mockado (tela Compose com Robolectric, família em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfPreferencesTest.kt` | Local (JVM, Gradle) | E9 | passou |
| C04 Perfil sem ação destrutiva não mostra a zona | ios | mockado (tela com gateway em memória, ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfIdfMembro011Tests.swift` | Local (swift test, macOS) | E10 | passou |
| C04 Perfil sem ação destrutiva não mostra a zona | ios | screenshot (swift-snapshot-testing no simulador, captura `membro-ve-outro` do roteiro) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilySnapshotTests.swift` | Local (xcodebuild, simulador iOS) | E10 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-11 | `fc6e0e7` | Local macOS: Gradle JVM e Roborazzi (Android), Maestro no emulador Android (API 37) | passou | branch `claude/project-thread-mt46xf` (e `claude/project-thread-cp0i4n`); ainda sem CI nem PR, anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` (relatório publicado localmente). Gradle JVM 205 passou / 0 falhou / 0 pulou, Maestro 22 passou / 0 falhou / 0 pulou; capturas nativas comparadas aos protótipos (auditoria de desenvolvimento do módulo 01). Só a parte Android: web, iOS e serviço ainda não reexecutados nesta rodada |
| E3 | 2026-12-11 | `19af37aa` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Serviço 126 passou (89 command-side, 37 query-side); web-app 132 passou (family 45, account 12, shell 47, ui-web 28); Android Gradle JVM 215 e Maestro 22 passou; iOS core 17, family 38, account 17, snapshots 15 e Maestro 22 passou; nenhum falhou. Revalida as telas aprovadas na r06/r07 (`Field`, Dependente, MembroPendente, AceitarConvite, Compartilhar, Familia/FamiliaAdaptativa, PerfilAdulto, Login) |
| E4 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E5 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E6 | 2026-12-17 | `1b6c0ce78` | Local macOS: swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#281; iOS família 213. Cada caso somado aqui foi visto falhar com a regra quebrada no app |
| E7 | 2026-12-17 | `2d8cd1182` | Local macOS: Vitest, swift test e capturas no simulador (iOS) e no Playwright (web) | passou | PR titsch-guilherme/my-family-pal#281; iOS: família 213, conta 30 e 115 capturas (código de `edd68f184`, igual); web: família 162, conta 19, shell 131, web-auth 20 e ui-web 84, mais as capturas das telas do RF |
| E8 | 2026-12-18 | `cecbec4f1` | Local macOS: Vitest (web-app família, conta, shell; ui-web; web-navigation) e capturas no Playwright (web) | passou | [PR 334](https://github.com/titsch-guilherme/my-family-pal/pull/334), branch `claude/project-thread-x048ej` (zona de perigo e Preferências no web, r27/r28); capturas web do perfil a 95,7% ou mais |
| E9 | 2026-12-18 | `f166f3090` | Local (JVM, Gradle) no Mac: testDebugUnitTest e testMockDebugUnitTest de todos os módulos, com as capturas do Roborazzi | passou | [PR 354](https://github.com/titsch-guilherme/my-family-pal/pull/354); Android de Preferências e da zona de perigo; JVM do Android: 2148 testes passando |
| E10 | 2026-12-19 | `f7bfd8f85` | Local macOS: swift test, xcodebuild no simulador iPhone 18 Pro Max e Maestro | passou | PR titsch-guilherme/my-family-pal#355 depois de trazer a main com o PR 354; iPhone: Core 112, Família 228, Metas 92 e Conta 30 testes; capturas do 00 (47) e do 01 (120) refeitas e comparadas, todas as telas deste PR acima de 95%; interface `NavigationUITests` 8 de 8; jornadas do Maestro no iPhone contra dev: 00 (1 de 1, abrindo Personalizar navegação por Preferências) e 01 (4 de 4) |
| E11 | 2027-01-02 | `46488892c1` | Nuvem (Linux): Vitest do módulo `family` do web-app e do query-side do serviço | passou | [PR 1266](https://github.com/titsch-guilherme/my-family-pal/pull/1266); web família 242, query-side 229, nenhum falhou |
| E12 | 2027-01-02 | `88c5fccad5` | dev, Chromium (Playwright), a partir da nuvem | 1 passou / 0 falhou / 0 pulou: jornada `07-idioma-unidades-e-zona-de-perigo` (duas contas de teste, três navegadores) | [PR 1266](https://github.com/titsch-guilherme/my-family-pal/pull/1266) |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-09 | validação inicial | C01, C02 | — | E1 |
| V2 | 2026-12-11 | Tela `identidade-e-familia/PerfilAdulto` a16274fc→232bcbdb; Componente `Field` d0756c9f→d52ff7b1 | C01, C02 | — | E3 |
| V3 | 2026-12-13 | Tela `identidade-e-familia/PerfilAdulto` 232bcbdb→2efc7bd7; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→d93df143 | C01, C02 | — | E5 |
| V4 | 2026-12-17 | só ios, web: Tela `identidade-e-familia/PerfilAdulto` 2efc7bd7→cef4b6dc; Componente `NavigationRail` 4feab192→6018bfc4; Componente `Sheet` d93df143→3bc0c698 | C01, C02 | — | E7 |
| V5 | 2026-12-18 | só web: RF `RF-IDF-MEMBRO-008` 7aaba40c→dda1df55; Cenário `Administrador abre perfil de adulto` fca70e89→d0baa304; Cenário `Usuário abre o próprio perfil` 9996e3e2→96549a36; Cenário `Zona de perigo separa as ações que apagam ou tiram o acesso` novo; Cenário `Perfil sem ação destrutiva não mostra a zona` novo; RN `RN-IDF-MEMBRO-014` novo; Tela `identidade-e-familia/PerfilAdulto` cef4b6dc→b56b3a43; Componente `Card` b0220584→45548f54; Componente `ListItem` novo; Componente `NavigationRail` falta em and; Componente `Sheet` falta em and | C01, C02, C03, C04 | — | E8 |
| V6 | 2026-12-18 | só id-fam: RF `RF-IDF-MEMBRO-008` falta em and, id-fam, ios; Cenário `Administrador abre perfil de adulto` falta em and, id-fam, ios; Cenário `Usuário abre o próprio perfil` falta em and, id-fam, ios; Cenário `Zona de perigo separa as ações que apagam ou tiram o acesso` falta em and, id-fam, ios; Cenário `Perfil sem ação destrutiva não mostra a zona` falta em and, id-fam, ios; RN `RN-IDF-MEMBRO-014` falta em and, id-fam, ios; Tela `identidade-e-familia/PerfilAdulto` falta em and, ios; Componente `Card` falta em and, ios; Componente `ListItem` falta em and, ios; Componente `NavigationRail` falta em and; Componente `Sheet` falta em and | — | C01: a r27 mudou só a tela (zona de perigo, RN-IDF-MEMBRO-014), o serviço devolve o mesmo perfil; C02: só a tela mudou; C03: só da tela; C04: só da tela | E8 |
| V7 | 2026-12-18 | só and: RF `RF-IDF-MEMBRO-008` falta em and, ios; Cenário `Administrador abre perfil de adulto` falta em and, ios; Cenário `Usuário abre o próprio perfil` falta em and, ios; Cenário `Zona de perigo separa as ações que apagam ou tiram o acesso` falta em and, ios; Cenário `Perfil sem ação destrutiva não mostra a zona` falta em and, ios; RN `RN-IDF-MEMBRO-014` falta em and, ios; Tela `identidade-e-familia/PerfilAdulto` falta em and, ios; Componente `Card` falta em and, ios; Componente `ListItem` falta em and, ios; Componente `NavigationRail` falta em and; Componente `Sheet` falta em and | C01, C02, C03, C04 | — | E9 |
| V8 | 2026-12-19 | só ios: RF `RF-IDF-MEMBRO-008` falta em ios; Cenário `Administrador abre perfil de adulto` falta em ios; Cenário `Usuário abre o próprio perfil` falta em ios; Cenário `Zona de perigo separa as ações que apagam ou tiram o acesso` falta em ios; Cenário `Perfil sem ação destrutiva não mostra a zona` falta em ios; RN `RN-IDF-MEMBRO-014` falta em ios; Tela `identidade-e-familia/PerfilAdulto` falta em ios; Componente `Card` falta em ios; Componente `ListItem` falta em ios | C01, C02, C03, C04 | — | E10 |
| V9 | 2027-01-02 | só id-fam, web: Contrato `codigo/contratos/family/queries/GetMemberProfile.v1.json` 4c12e8e3→98036320; Tela `identidade-e-familia/PerfilAdulto` b56b3a43→7451d71a; Fluxo `identidade-e-familia/04-perfil-sair-e-excluir-conta` 44ea7df8→4bf12c46 | C01, C02, C03, C04 | — | E11 |
| V10 | 2027-01-02 | só and, ios: Contrato `codigo/contratos/family/queries/GetMemberProfile.v1.json` falta em and, ios; Tela `identidade-e-familia/PerfilAdulto` falta em and, ios; Fluxo `identidade-e-familia/04-perfil-sair-e-excluir-conta` falta em and, ios | — | C01: o que mudou depois de E9 e E10 é aditivo e de outros RFs: campo opcional minVersion no contrato (ADR-0078), estados de excluir conta com senha (RF-IDF-AUTH-010) e de senha trocada (RF-IDF-SENHA-007), e Tarefas e Calendário só no menu do web; C02: o que mudou depois de E9 e E10 é aditivo e de outros RFs: campo opcional minVersion no contrato (ADR-0078), estados de excluir conta com senha (RF-IDF-AUTH-010) e de senha trocada (RF-IDF-SENHA-007), e Tarefas e Calendário só no menu do web; C03: o que mudou depois de E9 e E10 é aditivo e de outros RFs: campo opcional minVersion no contrato (ADR-0078), estados de excluir conta com senha (RF-IDF-AUTH-010) e de senha trocada (RF-IDF-SENHA-007), e Tarefas e Calendário só no menu do web. O fluxo passou a descrever a zona de perigo que E9 e E10 já provaram; C04: o que mudou depois de E9 e E10 é aditivo e de outros RFs: campo opcional minVersion no contrato (ADR-0078), estados de excluir conta com senha (RF-IDF-AUTH-010) e de senha trocada (RF-IDF-SENHA-007), e Tarefas e Calendário só no menu do web | E10 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

- **C01 no iOS (2026-12-17):** o teste da família prova o perfil e as ações de papel. Ver e editar alimentação e saúde de outro adulto têm prova nos testes dos módulos deles: `RF-ALI-DIARIO-011` C02 e C04, `RF-ALI-MACRO-002` C02, `RF-SAU-OBJETIVO-001` C03 e `RF-SAU-TREINO-001` C03.
