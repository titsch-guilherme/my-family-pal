---
id: VAL-RF-IDF-AUTH-005
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario]
afeta: [servico-identidade-familia, web-app, app-android, app-ios]
rf: RF-IDF-AUTH-005
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-26
---

# Validação — RF-IDF-AUTH-005 Destino após o login

Requisito: [RF-IDF-AUTH-005](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-005--destino-após-o-login-decidido-em-2026-12-07-pq-022) · capacidade `autenticacao-google` · matriz: [RF-IDF-AUTH-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-AUTH-005` | `7dcfe50ea49e63a3` | E2 |
| Cenário | `Usuário que já participa de uma família` | `7ccf244bb30d2455` | E2 |
| Cenário | `Login iniciado pelo aceite de convite` | `e78ab71d51e160a2` | E2 |
| Cenário | `Usuário sem família e sem convite` | `ad657db514481f59` | E2 |
| RN | `RN-IDF-AUTH-004` | `08cea709e135a000` | E2 |
| RN | `RN-IDF-AUTH-005` | `fcdacab553983b0f` | E2 |
| Contrato | `codigo/contratos/family/queries/GetMyContext.v1.json` | `c674cea51bdbff49` | E9 |
| Tela | `identidade-e-familia/CriarFamilia` | `1cebb4dac0faaf0d` | E2 |
| Tela | `identidade-e-familia/Login` | `fd5a2eef860b04b9` | E12 |
| Tela | `identidade-e-familia/LoginComSenha` | `6cfbfc6483c9ad4b` | E12 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E2 |
| Componente | `Sheet` | `3bc0c698c67722db` | E9 |
| Fluxo | `identidade-e-familia/01-entrada` | `4ce184758e7f2cd7` | E12 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-AUTH-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Usuário que já participa de uma família | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-auth-005.test.ts` | Local (Vitest) | E8 | passou |
| C01 Usuário que já participa de uma família | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/account/tests/rf-idf-auth.test.tsx` | Local (Vitest) | E11 | passou |
| C01 Usuário que já participa de uma família | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/AccountTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C01 Usuário que já participa de uma família | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E9 | passou |
| C02 Login iniciado pelo aceite de convite | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-auth-005.test.ts` | Local (Vitest) | E8 | passou |
| C02 Login iniciado pelo aceite de convite | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/family/tests/rf-idf-aceite.test.tsx` | Local (Vitest) | E11 | passou |
| C02 Login iniciado pelo aceite de convite | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C02 Login iniciado pelo aceite de convite | and | mockado (tela Compose no Robolectric, adaptadores em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyScreenContentTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C02 Login iniciado pelo aceite de convite | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E9 | passou |
| C02 Login iniciado pelo aceite de convite | ios | mockado (ViewInspector, tela SwiftUI com adaptadores em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/InviteScreenTests.swift` | Local (swift test, macOS) | E9 | passou |
| C03 Usuário sem família e sem convite | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-auth-005.test.ts` | Local (Vitest) | E8 | passou |
| C03 Usuário sem família e sem convite | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/account/tests/rf-idf-auth.test.tsx` | Local (Vitest) | E11 | passou |
| C03 Usuário sem família e sem convite | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/AccountTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C03 Usuário sem família e sem convite | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E9 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E3 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E4 | 2026-12-13 | `279e4141` | Local macOS: Vitest (serviço command-side 94 e query-side 44; web-app family 121, account 17, shell 65, ui-web 49), Gradle JVM e Roborazzi (Android), swift test (iOS core 57, family 116, account 23) e snapshots (106); capturas do módulo refeitas no web, Android e iOS | passou | PR titsch-guilherme/my-family-pal#94 |
| E5 | 2026-12-17 | `a3072a99` | Local macOS: Vitest, Gradle JVM (Android) e swift test (iOS) | passou | main depois do PR titsch-guilherme/my-family-pal#260; serviço command-side 166 e query-side 89; web-app family 155 e account 19; landing-page 176; Android family 307, account 39 e app 20; iOS `Core` 88, Account 30 e Family 168; nenhuma falha |
| E6 | 2026-12-17 | `ac1bdd6ec` | Local macOS: Vitest (web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | PR dos títulos e testes de tela (branch `claude/project-thread-n2oaao`); web-app family 156 e account 19; Android 1780; iOS Family 177, Account 30 e snapshots 115; nenhuma falha |
| E7 | 2026-12-17 | `1833398ad` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: família 158, conta 19 e shell 80 testes; capturas de `login` e `criar-familia` acima de 98% |
| E8 | 2026-12-23 | `af7274963` | Local Linux (nuvem): Vitest (serviço e web-app) e capturas no Chromium | passou | PR das novas tentativas no 429 (branch `claude/project-thread-owc9ju`); web: família 189, conta 22, web-auth 20, shell 135, ui-web 107, web-networking 30 e teclado 16; capturas de `login` e `criar-familia` em 100% |
| E9 | 2026-12-23 | `6fc314770` | Local macOS: Gradle JVM (Android) e swift test (iOS) | passou | [PR 463](https://github.com/titsch-guilherme/my-family-pal/pull/463), sem mudança no código dos apps; Android neste SHA: família 356 e conta 39; iOS no `9c833efb1`, com o código do iPhone idêntico ao deste SHA: família 232 e conta 30 |
| E10 | 2026-12-24 | `7567bf194c` | Local Linux (nuvem): Vitest (web-app) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#619; web: família 198, conta 24, web-auth 27, shell 156, ui-web 125, web-networking 38 e web-runtime 7; capturas de `login` e `criar-familia` refeitas e acima de 95% |
| E11 | 2026-12-26 | `ee67a33826` | Local Linux (nuvem): Vitest (web-app) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#879; web: conta 40, família 223, shell 212, web-auth 63 |
| E12 | 2026-12-26 | `59538cff1` | CI `ci-app-android` (JVM, app inteiro) | passou | [execução 51957471283](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51957471283), na `main`; PR titsch-guilherme/my-family-pal#879 não muda o Android |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-11 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-13 | Componente `Sheet` 893ee580→d93df143 | C01, C02, C03 | — | E3 |
| V3 | 2026-12-13 | Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` d9f9324f→22df786f | C01, C02, C03 | — | E4 |
| V4 | 2026-12-16 | Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` 22df786f→90ef4685; Tela `identidade-e-familia/LoginComSenha` novo | C01, C02, C03 | — | E5 |
| V5 | 2026-12-17 | só web: Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03 | — | E7 |
| V6 | 2026-12-23 | só id-fam, web: Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` 90ef4685→c674cea5; Componente `Sheet` falta em and, ios | C01, C02, C03 | — | E8 |
| V7 | 2026-12-24 | só and, ios: Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` falta em and, ios; Componente `Sheet` falta em and, ios | C01, C02, C03 | — | E9 |
| V8 | 2026-12-24 | só web: Tela `identidade-e-familia/Login` 56718548→c782f768 | C01, C02, C03 | — | E10 |
| V9 | 2026-12-24 | só and, ios: Tela `identidade-e-familia/Login` falta em and, ios | — | C01: só saiu da Login o estado bloqueada (r33, DIV-1660), que nenhum app desenhava, e os estados que este critério usa não mudaram; C02: só saiu da Login o estado bloqueada (r33, DIV-1660), que nenhum app desenhava, e os estados que este critério usa não mudaram; C03: só saiu da Login o estado bloqueada (r33, DIV-1660), que nenhum app desenhava, e os estados que este critério usa não mudaram | E9 |
| V10 | 2026-12-26 | só web: Tela `identidade-e-familia/Login` c782f768→fd5a2eef; Tela `identidade-e-familia/LoginComSenha` e28487b5→6cfbfc64; Fluxo `identidade-e-familia/01-entrada` 478aeb6d→4ce18475 | C01, C02, C03 | — | E11 |
| V11 | 2026-12-26 | só and: Tela `identidade-e-familia/Login` falta em and, ios; Tela `identidade-e-familia/LoginComSenha` falta em and, ios; Fluxo `identidade-e-familia/01-entrada` falta em and, ios | C01, C02, C03 | — | E12 |
| V12 | 2026-12-26 | só ios: Tela `identidade-e-familia/Login` falta em ios; Tela `identidade-e-familia/LoginComSenha` falta em ios; Fluxo `identidade-e-familia/01-entrada` falta em ios | — | C01: mudaram o texto do bloqueio e o login por senha, que o iPhone ainda não tem, e o destino depois de entrar com o Google é o mesmo; C02: mudaram o texto do bloqueio e o login por senha, que o iPhone ainda não tem, e o destino depois de entrar com o Google é o mesmo; C03: mudaram o texto do bloqueio e o login por senha, que o iPhone ainda não tem, e o destino depois de entrar com o Google é o mesmo | E12 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

- 2026-12-17: até esta data os testes dos três apps citavam outra numeração, e o C02 ("Login iniciado pelo aceite de convite") apontava para um teste que não o prova. Os títulos foram corrigidos, e o C02 aponta para os testes de "entrar com Google e aceitar", no módulo de família, que conferem a ida ao Início: no Android e no iOS pela tela, no web pela volta do login com `?accept=1`.
