---
id: VAL-RF-IDF-CONVITE-010
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario]
afeta: [servico-identidade-familia, web-app, app-android, app-ios]
rf: RF-IDF-CONVITE-010
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-IDF-CONVITE-010 Aceitar convite

Requisito: [RF-IDF-CONVITE-010](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-010--aceitar-convite) · capacidade `convites` · matriz: [RF-IDF-CONVITE-010](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-CONVITE-010` | `08459aca34db9505` | E2 |
| Cenário | `Aceite com login` | `2b990a262d12935f` | E2 |
| Cenário | `Aceite com sessão já aberta e sem família` | `430d8ac6234cc5ff` | E2 |
| Cenário | `Convite expira entre a abertura e o aceite` | `7b4b5391464b111c` | E2 |
| RN | `RN-IDF-CONVITE-013` | `f68e767a602b7a2b` | E2 |
| RN | `RN-IDF-CONVITE-014` | `17df2631bdb2197c` | E2 |
| Contrato | `codigo/contratos/family/commands/AcceptInvite.v1.json` | `232c24422c7c1ae9` | E4 |
| Contrato | `codigo/contratos/family/events/InviteAccepted.v1.json` | `80d1e006eecb5ed0` | E2 |
| Contrato | `codigo/contratos/family/events/MemberJoined.v1.json` | `007709ef73a7b995` | E2 |
| Tela | `identidade-e-familia/AceitarConvite` | `37c68950fc9cd51e` | E10 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E2 |
| Componente | `Sheet` | `3bc0c698c67722db` | E7 |
| Fluxo | `identidade-e-familia/03-aceitar-convite` | `458ca73cf75cdfd9` | E8 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-CONVITE-010` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Aceite com login | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-010.test.ts` | Local (Vitest) | E4 | passou |
| C01 Aceite com login | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-aceite.test.tsx` | Local (Vitest) | E11 | passou |
| C01 Aceite com login | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C01 Aceite com login | and | mockado (tela Compose no Robolectric, adaptadores em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyScreenContentTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C01 Aceite com login | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E13 | passou |
| C01 Aceite com login | ios | mockado (ViewInspector, tela SwiftUI com adaptadores em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/InviteScreenTests.swift` | Local (swift test, macOS) | E13 | passou |
| C02 Aceite com sessão já aberta e sem família | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-010.test.ts` | Local (Vitest) | E4 | passou |
| C02 Aceite com sessão já aberta e sem família | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-aceite.test.tsx` | Local (Vitest) | E11 | passou |
| C02 Aceite com sessão já aberta e sem família | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C02 Aceite com sessão já aberta e sem família | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E13 | passou |
| C02 Aceite com sessão já aberta e sem família | ios | mockado (ViewInspector, tela SwiftUI com adaptadores em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/InviteScreenTests.swift` | Local (swift test, macOS) | E13 | passou |
| C03 Convite expira entre a abertura e o aceite | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-010.test.ts` | Local (Vitest) | E4 | passou |
| C03 Convite expira entre a abertura e o aceite | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/family/tests/rf-idf-aceite.test.tsx` | Local (Vitest) | E11 | passou |
| C03 Convite expira entre a abertura e o aceite | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyRulesScenariosTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C03 Convite expira entre a abertura e o aceite | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E13 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E3 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E4 | 2026-12-17 | `a3072a99` | Local macOS: Vitest, Gradle JVM (Android) e swift test (iOS) | passou | main depois do PR titsch-guilherme/my-family-pal#260; serviço command-side 166 e query-side 89; web-app family 155 e account 19; landing-page 176; Android family 307, account 39 e app 20; iOS `Core` 88, Account 30 e Family 168; nenhuma falha |
| E5 | 2026-12-17 | `ac1bdd6ec` | Local macOS: Vitest (web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | PR dos títulos e testes de tela (branch `claude/project-thread-n2oaao`); web-app family 156 e account 19; Android 1780; iOS Family 177, Account 30 e snapshots 115; nenhuma falha |
| E6 | 2026-12-17 | `6d8a8ccd9` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#256; web: família 158, conta 19 e shell 80 testes; NavigationRail da r15 |
| E7 | 2026-12-23 | `6fc314770` | Local macOS: Gradle JVM (Android) e swift test (iOS) | passou | a mesma execução da E9 do RF-IDF-AUTH-005, no [PR 463](https://github.com/titsch-guilherme/my-family-pal/pull/463): Android família 356; iOS família 232. Desde então a tela do aceite e o `Sheet` não mudaram, e o fluxo só mudou de texto no README (r34, DEC-1662) |
| E8 | 2026-12-26 | `c5c4f1e19` | Local Linux (nuvem): Vitest (web-app), teclado e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#813 (branch `claude/sair-da-familia-web`, DIV-2122); web: família 202 e teclado 16; capturas do módulo a partir de 95% do protótipo |
| E9 | 2026-12-26 | `a11a3969d` | Local Linux (nuvem): Vitest (web-app) e capturas no Chromium | passou | PR da branch `claude/project-thread-ir8laz` (DIV-2190, DIV-2191 e DIV-2192); web: conta 24, família 217, shell 162; capturas do módulo a partir de 95% do protótipo |
| E10 | 2026-12-26 | `59538cff1` | CI `ci-app-android` (JVM, app inteiro) | passou | [execução 51957471283](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51957471283), na `main` |
| E11 | 2027-01-01 | `cc1317b839` | Local Linux (nuvem): Vitest (web-app), teclado e capturas no Chromium; Gradle JVM e Roborazzi (Android, app inteiro) | passou | PR titsch-guilherme/my-family-pal#1233 (DIV-2764, DIV-2765 e DEC-2766); web: família 244, conta 56, web-auth 98, shell 258, ui-web 144, início 183 e teclado 70; Android 5480; captura `aceitar-convite-fluxo` a partir de 96,6% do protótipo |
| E12 | 2027-01-02 | `f42cd92d0c` | Local macOS: Maestro no emulador Android contra dev | passou | PR titsch-guilherme/my-family-pal#1233, num lote com o titsch-guilherme/my-family-pal#1226 (DEC-2382); jornada `03-convites-entre-duas-contas` |
| E13 | 2027-01-01 | `fa9598f973` | Local (swift test e simulador de iPhone, MacBook Air) | passou | [PR 1261](https://github.com/titsch-guilherme/my-family-pal/pull/1261); `DIV-2765` e `DEC-2766` no iPhone: com outra versão dos termos em vigor, o convite espera o toque; core 219, família 275, conta 65, core no simulador 89 e capturas 191, sem falha; capturas `aceitar-convite` a partir de 96,4% do protótipo |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-11 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-13 | Componente `Sheet` 893ee580→d93df143 | C01, C02, C03 | — | E3 |
| V3 | 2026-12-16 | Contrato `codigo/contratos/family/commands/AcceptInvite.v1.json` e1b297f5→232c2442; Tela `identidade-e-familia/AceitarConvite` d67a1e89→8e8304c3 | C01, C02, C03 | — | E4 |
| V4 | 2026-12-17 | só web: Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03 | — | E6 |
| V5 | 2026-12-26 | só and, ios: Componente `Sheet` falta em and, ios; Fluxo `identidade-e-familia/03-aceitar-convite` d0a13056→458ca73c | C01, C02, C03 | — | E7 |
| V6 | 2026-12-26 | só web: Fluxo `identidade-e-familia/03-aceitar-convite` falta em web | C01, C02, C03 | — | E8 |
| V7 | 2026-12-26 | só web: Tela `identidade-e-familia/AceitarConvite` 8e8304c3→37c68950 | C01, C02, C03 | — | E9 |
| V8 | 2026-12-26 | só and: Tela `identidade-e-familia/AceitarConvite` falta em and, ios | C01, C02, C03 | — | E10 |
| V9 | 2026-12-26 | só ios: Tela `identidade-e-familia/AceitarConvite` falta em ios | — | C01: a DIV-2190 só mudou no protótipo os estados de quem já está em outra família, que são do RF-IDF-CONVITE-013; C02: a DIV-2190 só mudou no protótipo os estados de quem já está em outra família, que são do RF-IDF-CONVITE-013; C03: a DIV-2190 só mudou no protótipo os estados de quem já está em outra família, que são do RF-IDF-CONVITE-013 | E10 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

- 2026-12-17: até esta data os títulos dos testes dos três apps traziam C01 e C02 trocados em relação à história. Corrigidos, com testes de tela novos para o C01 (Android e iOS) e o C02 (iOS).

- 2027-01-02 (DEC-2766): se a versão dos termos em vigor não é a do app, quem volta do login aceita o convite com um toque, em vez de o app aceitar sozinho.
