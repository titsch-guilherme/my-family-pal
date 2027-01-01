---
id: VAL-RF-IDF-FAMILIA-002
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/historias-de-usuario]
afeta: [servico-identidade-familia, web-app, app-android, app-ios]
rf: RF-IDF-FAMILIA-002
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-IDF-FAMILIA-002 Tela Família (gerenciar membros)

Requisito: [RF-IDF-FAMILIA-002](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/historias-de-usuario/README.md#rf-idf-familia-002--tela-família-gerenciar-membros) · capacidade `gestao-de-familia` · matriz: [RF-IDF-FAMILIA-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-FAMILIA-002` | `dbcd7165af8f4e18` | E1 |
| Cenário | `Lista vista por um administrador` | `b382db48e88d0ef1` | E1 |
| Cenário | `Lista vista por um membro sem papel de administrador` | `a78092a8e8231b94` | E5 |
| Cenário | `Abrir um membro` | `605043a7c40148b5` | E1 |
| RN | `RN-IDF-FAMILIA-010` | `7b97a7ee482d8d00` | E5 |
| Contrato | `codigo/contratos/family/queries/GetFamily.v1.json` | `c078b11a577883e9` | E11 |
| Contrato | `codigo/contratos/family/queries/ListFamilyMembers.v1.json` | `e84e018c307ba105` | E11 |
| Contrato | `codigo/contratos/family/queries/ListPendingInvites.v1.json` | `013acaf2c66fa9e1` | E11 |
| Tela | `identidade-e-familia/Familia` | `026f7bace7136477` | E11 |
| Tela | `identidade-e-familia/FamiliaAdaptativa` | `e8317c7355039829` | E11 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E8 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `Card` | `45548f5420e11dbb` | E11 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E1 |
| Componente | `Field` | `d52ff7b13a7cc200` | E3 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E11 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E1 |
| Componente | `Sheet` | `3bc0c698c67722db` | E8 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E11 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |
| Fluxo | `identidade-e-familia/02-adicionar-membro-e-convidar` | `e301676c803ad211` | E11 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-FAMILIA-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Lista vista por um administrador | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-familia-002.test.ts` | Local (Vitest) | E11 | passou |
| C01 Lista vista por um administrador | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-familia.test.tsx` | Local (Vitest) | E11 | passou |
| C01 Lista vista por um administrador | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | CI ci-app-android | E12 | passou |
| C01 Lista vista por um administrador | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E11 | passou |
| C02 Lista vista por um membro sem papel de administrador | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-familia-002.test.ts` | Local (Vitest) | E11 | passou |
| C02 Lista vista por um membro sem papel de administrador | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-familia.test.tsx` | Local (Vitest) | E11 | passou |
| C02 Lista vista por um membro sem papel de administrador | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | CI ci-app-android | E12 | passou |
| C02 Lista vista por um membro sem papel de administrador | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E11 | passou |
| C02 Lista vista por um membro sem papel de administrador | ios | mockado (tela com ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseScreenTests.swift` | Local (swift test, macOS) | E11 | passou |
| C03 Abrir um membro | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-familia-002.test.ts` | Local (Vitest) | E11 | passou |
| C03 Abrir um membro | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-familia.test.tsx` | Local (Vitest) | E11 | passou |
| C03 Abrir um membro | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | CI ci-app-android | E12 | passou |
| C03 Abrir um membro | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E13 | passou |
| C03 Abrir um membro | ios | mockado (tela com ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseScreenTests.swift` | Local (swift test, macOS) | E13 | passou |
| C03 Abrir um membro | ios | unidade (modelo + dados guardados no aparelho) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DataAndConnectionTests.swift` | Local (swift test, macOS) | E13 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-11 | `fc6e0e7` | Local macOS: Gradle JVM e Roborazzi (Android), Maestro no emulador Android (API 37) | passou | branch `claude/project-thread-mt46xf` (e `claude/project-thread-cp0i4n`); ainda sem CI nem PR, anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` (relatório publicado localmente). Gradle JVM 205 passou / 0 falhou / 0 pulou, Maestro 22 passou / 0 falhou / 0 pulou; capturas nativas comparadas aos protótipos (auditoria de desenvolvimento do módulo 01). Só a parte Android: web, iOS e serviço ainda não reexecutados nesta rodada |
| E3 | 2026-12-11 | `19af37aa` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Serviço 126 passou (89 command-side, 37 query-side); web-app 132 passou (family 45, account 12, shell 47, ui-web 28); Android Gradle JVM 215 e Maestro 22 passou; iOS core 17, family 38, account 17, snapshots 15 e Maestro 22 passou; nenhum falhou. Revalida as telas aprovadas na r06/r07 (`Field`, Dependente, MembroPendente, AceitarConvite, Compartilhar, Familia/FamiliaAdaptativa, PerfilAdulto, Login) |
| E4 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E5 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E4 | 2026-12-13 | `3887349d` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#79 (branch `claude/project-thread-28t4jm`; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`; protótipos Familia e FamiliaAdaptativa reaprovados na rodada r14 e código das três plataformas alinhado); serviço 94+42, web-app 17+93+61+49, landing 162, Android 714 JVM + 22 Maestro, iOS 57+88+23 + 100 snapshots + 22 Maestro; todas passaram. |
| E6 | 2026-12-13 | `279e4141` | Local macOS: Vitest (serviço command-side 94 e query-side 44; web-app family 121, account 17, shell 65, ui-web 49), Gradle JVM e Roborazzi (Android), swift test (iOS core 57, family 116, account 23) e snapshots (106); capturas do módulo refeitas no web, Android e iOS | passou | PR titsch-guilherme/my-family-pal#94 |
| E7 | 2026-12-14 | `1cef4d23` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#114: suítes web e serviço do módulo 01 depois da rodada r21 do protótipo (Família carregando): web-app family 127, account 17, shell 71, ui-web 49, web-auth 19, landing 163, command-side 107, query-side 58; suítes nativas reexecutadas na recaptura |
| E8 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest, swift test e JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#256; suítes inteiras de and, id-fam, ios, web, depois da mudança do Sheet e do ActionDock |
| E9 | 2026-12-17 | `6d8a8ccd9` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#256; web: família 158, conta 19 e shell 80 testes; NavigationRail da r15 |
| E10 | 2026-12-17 | `879c7c6b8` | Local macOS: Vitest, swift test e capturas no simulador (iOS) | passou | PR dos casos do iPhone (branch `claude/project-thread-n2oaao`); iOS: core 86, família 187, conta 30 e 115 capturas; web: família 162, conta 19, web-auth 20, shell 80, ui-web 84 e teclado 16 |
| E11 | 2026-12-28 | `be96dd7fc` | Local Linux: Vitest e Playwright (serviço, web-app); CI ci-app-android (Android); Local macOS: swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#1005. Neste PR: serviço 297 command-side e 192 query-side; web família 240, conta 49, shell 215, ui-web 138, web-auth 72, Início 176 e teclado 25; capturas do web `familia-admin`, `familia-membro` e `membro-adulto` refeitas, de 99,2% a 100%. O PR não muda o Android nem o iPhone, e a prova deles vem de antes: Android, [ci-app-android na main em `8c3ea942f`](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52238860265) e capturas de 27/12 em `b4dd7a18ef`; iPhone, família 260 em `178650638` (titsch-guilherme/my-family-pal#916) e capturas de 27/12 em `109fc596ce`. Os contratos da família são os mesmos nesses SHAs |
| E12 | 2026-12-28 | `8e04574ca` | CI ci-app-android; jornadas em dev, no emulador Android e no simulador do iPhone | passou | PR titsch-guilherme/my-family-pal#1006, com o conserto da DIV-2490: [ci-app-android no PR](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52243323389). Jornadas no Android, com o app de `8e04574ca`: `01/03-convites-entre-duas-contas` e, com o roteiro de `99ecae32f`, `01/02-administrar-a-familia`. No iPhone, que o PR não muda, a `01/02` na junção `e5f012376` (7cab644f2 com a ponta do PR 1011), com o app de `52a0bdb2`, cujo código é o mesmo; só um teste do Início difere |
| E13 | 2026-12-30 | `f8ff18c8c2` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1033; Família 267 testes; a falha passageira mantém o perfil ou oferece nova tentativa (DIV-2490) |
| E14 | 2026-12-31 | `ce9f731de6` | dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | PR titsch-guilherme/my-family-pal#1101; jornada 01/02 passou inteira, com o campo do nome achado pelo título "Nome da família" |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-09 | validação inicial | C01, C02, C03 | — | E1 |
| V2 | 2026-12-11 | Tela `identidade-e-familia/Familia` 10c217d2→15eae810; Tela `identidade-e-familia/FamiliaAdaptativa` 0606af76→bfade68c; Componente `Field` d0756c9f→d52ff7b1 | C01, C02, C03 | — | E3 |
| V3 | 2026-12-13 | Cenário `Lista vista por um membro sem papel de administrador` 2795ed96→a78092a8; RN `RN-IDF-FAMILIA-010` 603965ed→7b97a7ee; Contrato `codigo/contratos/family/queries/ListPendingInvites.v1.json` 89ce610b→f70e0f03; Tela `identidade-e-familia/Familia` 15eae810→1c3c3b7d; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→d93df143; Fluxo `identidade-e-familia/02-adicionar-membro-e-convidar` 85039378→4c52b2b7 | C01, C02, C03 | — | E5 |
| V4 | 2026-12-13 | Tela `identidade-e-familia/Familia` 1c3c3b7d→3c8fe091; Tela `identidade-e-familia/FamiliaAdaptativa` bfade68c→86fa9183 | C01, C02, C03 | — | E4 |
| V5 | 2026-12-13 | Tela `identidade-e-familia/Familia` 3c8fe091→461fe61e; Tela `identidade-e-familia/FamiliaAdaptativa` 86fa9183→f29d7d81 | C01, C02, C03 | — | E6 |
| V6 | 2026-12-13 | Tela `identidade-e-familia/Familia` 461fe61e→c992c05b | C01, C02, C03 | — | E7 |
| V7 | 2026-12-16 | Componente `ActionDock` 8b6041c4→d67f7589; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03 | — | E8 |
| V8 | 2026-12-17 | só web: Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03 | — | E9 |
| V9 | 2026-12-17 | só ios, web: Contrato `codigo/contratos/family/queries/ListPendingInvites.v1.json` f70e0f03→6aa6900c; Componente `NavigationRail` falta em and, ios | C01, C02, C03 | — | E10 |
| V10 | 2026-12-28 | Contrato `codigo/contratos/family/queries/GetFamily.v1.json` 0cb02caa→c078b11a; Contrato `codigo/contratos/family/queries/ListFamilyMembers.v1.json` 0f942220→e84e018c; Contrato `codigo/contratos/family/queries/ListPendingInvites.v1.json` 6aa6900c→013acaf2; Tela `identidade-e-familia/Familia` c992c05b→316ea26f; Tela `identidade-e-familia/FamiliaAdaptativa` f29d7d81→79d66462; Componente `Card` b0220584→45548f54; Componente `NavigationRail` falta em and; Componente `Snackbar` 40edabe7→4043294f; Fluxo `identidade-e-familia/02-adicionar-membro-e-convidar` 4c52b2b7→e301676c | C01, C02, C03 | — | E11 |
| V11 | 2027-01-01 | Tela `identidade-e-familia/Familia` 316ea26f→026f7bac; Tela `identidade-e-familia/FamiliaAdaptativa` 79d66462→e8317c73 | — | C01: no protótipo só o menu mudou (DEC-2750): no rail e na barra do web, Família fica em "Mais", como o app já faz (RN-APP-NAV-002), e a lista de membros é igual; C02: no protótipo só o menu mudou (DEC-2750): no rail e na barra do web, Família fica em "Mais", como o app já faz (RN-APP-NAV-002), e a lista de membros é igual; C03: no protótipo só o menu mudou (DEC-2750): no rail e na barra do web, Família fica em "Mais", como o app já faz (RN-APP-NAV-002), e a lista de membros é igual | E11 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
