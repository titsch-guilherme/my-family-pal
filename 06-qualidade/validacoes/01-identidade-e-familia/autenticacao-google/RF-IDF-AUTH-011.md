---
id: VAL-RF-IDF-AUTH-011
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario]
afeta: [servico-identidade-familia, web-app, app-android, app-ios]
rf: RF-IDF-AUTH-011
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-IDF-AUTH-011 Aceitar Termos de Uso e Política de Privacidade no primeiro acesso

Requisito: [RF-IDF-AUTH-011](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-011--aceitar-termos-de-uso-e-política-de-privacidade-no-primeiro-acesso) · capacidade `autenticacao-google` · matriz: [RF-IDF-AUTH-011](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-AUTH-011` | `066f7dd239a5e483` | E2 |
| Cenário | `Primeiro acesso` | `90ff3141539beddb` | E2 |
| Cenário | `Não aceita` | `9cd7d8093229565a` | E2 |
| Cenário | `Nova versão dos termos` | `0ab40080de311134` | E2 |
| RN | `RN-IDF-AUTH-011` | `48b549b4b25bf456` | E2 |
| Contrato | `codigo/contratos/family/queries/GetMyContext.v1.json` | `c674cea51bdbff49` | E6 |
| Contrato | `codigo/contratos/family/commands/RegisterUserAccount.v1.json` | `4c5bc1a827c8907d` | E3 |
| Tela | `identidade-e-familia/Termos` | `8e122878645c8ee7` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Fluxo | `identidade-e-familia/01-entrada` | `4ce184758e7f2cd7` | E6 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-AUTH-011` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Primeiro acesso | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-011.test.ts` | Local (Vitest) | E6 | passou |
| C01 Primeiro acesso | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/account/tests/rf-idf-auth.test.tsx` | Local (Vitest) | E14 | passou |
| C01 Primeiro acesso | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/account/tests/rf-idf-auth.test.tsx` | Local (Vitest) | E14 | passou |
| C01 Primeiro acesso | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/AccountTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C01 Primeiro acesso | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/AccountTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C01 Primeiro acesso | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E15 | passou |
| C01 Primeiro acesso | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E15 | passou |
| C02 Não aceita | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-011.test.ts` | Local (Vitest) | E6 | passou |
| C02 Não aceita | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/account/tests/rf-idf-auth.test.tsx` | Local (Vitest) | E14 | passou |
| C02 Não aceita | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/AccountTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C02 Não aceita | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E15 | passou |
| C03 Nova versão dos termos | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-011.test.ts` | Local (Vitest) | E6 | passou |
| C03 Nova versão dos termos | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/account/tests/rf-idf-auth.test.tsx` | Local (Vitest) | E14 | passou |
| C03 Nova versão dos termos | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/AccountTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C03 Nova versão dos termos | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E15 | passou |
| C03 Nova versão dos termos | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DataAndConnectionTests.swift` | Local (swift test, macOS) | E15 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E3 | 2026-12-12 | `ceb5d6ce` | Local macOS: Vitest (serviço command-side 92 e query-side 41; web-app 159), Gradle JVM (Android 264), swift test (iOS 22+20+72) | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); contrato `RegisterUserAccount` passa a listar `EVT-UserTermsAccepted` (C03 de RF-IDF-AUTH-011). Fluxos Maestro: o código do app não mudou depois da execução anterior (`623c7d32`). |
| E4 | 2026-12-13 | `279e4141` | Local macOS: Vitest (serviço command-side 94 e query-side 44; web-app family 121, account 17, shell 65, ui-web 49), Gradle JVM e Roborazzi (Android), swift test (iOS core 57, family 116, account 23) e snapshots (106); capturas do módulo refeitas no web, Android e iOS | passou | PR titsch-guilherme/my-family-pal#94 |
| E5 | 2026-12-26 | `a11a3969d` | Local Linux (nuvem): Vitest (web-app) e capturas no Chromium | passou | PR da branch `claude/project-thread-ir8laz` (DIV-2190, DIV-2191 e DIV-2192); web: conta 24, família 217, shell 162; capturas do módulo a partir de 95% do protótipo |
| E6 | 2026-12-26 | `59538cff1` | CI `ci-app-android` (JVM, app inteiro) e Local Linux (nuvem): Vitest do serviço | passou | [execução 51957471283](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51957471283), na `main`; serviço: command-side 246 e query-side 163 testes, no mesmo código |
| E7 | 2026-12-26 | `118ea2497` | Local Linux (nuvem): Vitest (web-app) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#876 (DIV-2190, DIV-2191 e DIV-2192); web: conta 25, família 217, shell 164; capturas do módulo a partir de 95% do protótipo |
| E8 | 2026-12-26 | `3f9ea61ee` | Local macOS: Gradle JVM, Roborazzi, lint e `verifyArchitecture` (Android, app inteiro); `swift test` (iPhone, pacote da conta) e capturas no simulador | passou | PR da branch `claude/project-thread-rnd8ug` (DIV-2191); Android 3154 testes; iPhone 32 testes da conta e 4 de captura; 12 capturas novas no Android e 12 no iPhone, a partir de 95% do protótipo |
| E9 | 2026-12-26 | `f227f8cc07` | Local Linux (nuvem): Vitest (web-app), suíte de teclado e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#899 (DIV-2197); web: conta 49, ui-web 135, teclado 25; capturas `termos`, `termos-nova-versao` e `termos-recusou` em 100% do protótipo |
| E10 | 2026-12-27 | `d9223c8d0` | Local macOS: `swift test` (iPhone, pacotes da família e da conta) e app Mock no simulador | passou | PR titsch-guilherme/my-family-pal#913; família 259, conta 54 e `PersonChangeTests` 2, nenhum falhou; com termos novos por aceitar, criar ou trocar de família não deixa o app abrir sem conexão |
| E11 | 2027-01-02 | `bec0c0d975` | Local Linux (nuvem): Vitest (web-app), teclado e capturas no Chromium; Gradle JVM e Roborazzi (Android, app inteiro) | passou | PR titsch-guilherme/my-family-pal#1226 (DIV-2842 e DEC-2763); web: conta 53, família 242, web-auth 98, shell 258, ui-web 144, início 183 e teclado 70; Android 5473; capturas `termos`, `termos-nova-versao` e `termos-recusou` a partir de 97% do protótipo |
| E12 | 2027-01-01 | `cb8bdefa0b` | Local macOS: `swift test` (iPhone), capturas no simulador e Maestro no simulador contra dev | passou | PR titsch-guilherme/my-family-pal#1226; rodada no head do PR 1233, que já contém este e não muda o app do iPhone; core 217, família 271, conta 62, capturas 191, core no simulador 89 e a jornada `01-primeiro-acesso`, nenhum falhou; capturas dos termos de 97,2% a 99,8% do protótipo. O app da jornada foi compilado de uma exportação desse SHA (`git archive`), e por isso os metadados dela foram escritos à mão |
| E13 | 2027-01-02 | `f42cd92d0c` | Local macOS: Maestro no emulador Android contra dev | passou | PR titsch-guilherme/my-family-pal#1226 e titsch-guilherme/my-family-pal#1233, num lote dos dois (DEC-2382); jornada `01-primeiro-acesso`; a tela mostra "Versão 0.1" nos dois documentos |
| E14 | 2027-01-01 | `cc1317b839` | Local Linux (nuvem): Vitest (web-app), teclado e capturas no Chromium; Gradle JVM e Roborazzi (Android, app inteiro) | passou | PR titsch-guilherme/my-family-pal#1233 (DIV-2764, DIV-2765 e DEC-2766); web: família 244, conta 56, web-auth 98, shell 258, ui-web 144, início 183 e teclado 70; Android 5480; capturas dos termos a partir de 96,6% do protótipo |
| E15 | 2027-01-01 | `fa9598f973` | Local (swift test e simulador de iPhone, MacBook Air) | passou | [PR 1261](https://github.com/titsch-guilherme/my-family-pal/pull/1261); `DIV-2764`, `DIV-2765` e `DEC-2766` no iPhone; core 219, família 275, conta 65, core no simulador 89 e capturas 191, sem falha; capturas dos termos, do convite e do login de 96,4% a 99,8% do protótipo |
| E16 | 2027-01-01 | `fa9598f973` | dev (Maestro, simulador de iPhone) | passou | [PR 1261](https://github.com/titsch-guilherme/my-family-pal/pull/1261); jornada `01-primeiro-acesso`, passou na primeira tentativa, com o app de dev desse commit |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-11 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-11 | Contrato `codigo/contratos/family/commands/RegisterUserAccount.v1.json` 3ea0e952→4c5bc1a8 | C01, C02, C03 | — | E3 |
| V3 | 2026-12-13 | Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` d9f9324f→22df786f | C01, C02, C03 | — | E4 |
| V4 | 2026-12-26 | só web: Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` 22df786f→c674cea5; Fluxo `identidade-e-familia/01-entrada` 478aeb6d→4ce18475 | C01, C02, C03 | — | E5 |
| V5 | 2026-12-26 | só and, id-fam: Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` falta em and, id-fam, ios; Fluxo `identidade-e-familia/01-entrada` falta em and, ios | C01, C02, C03 | — | E6 |
| V6 | 2026-12-26 | só ios: Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` falta em ios; Fluxo `identidade-e-familia/01-entrada` falta em ios | — | C01: o contrato só ganhou campos opcionais e o fluxo só ganhou o bloqueio e o login por senha, e o aceite no iPhone não mudou; C02: o contrato só ganhou campos opcionais e o fluxo só ganhou o bloqueio e o login por senha, e o aceite no iPhone não mudou; C03: o contrato só ganhou campos opcionais e o fluxo só ganhou o bloqueio e o login por senha, e o aceite no iPhone não mudou | E6 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

DIV-2191 (corrigida em 2026-12-26 nas três plataformas): quem já tem conta vê a tela `novaVersao` do protótipo ("Os termos mudaram"), e não mais os textos do primeiro acesso.

DIV-2197 (corrigida no web em 2026-12-26; aberta no Android e no iPhone): se a leitura da conta falha, a tela Termos volta ao começo, que oferece "Tentar de novo".

DIV-2842 (corrigida em 2027-01-02 nas três plataformas): a tela mostra a versão publicada dos textos, e o aceite registra só a versão mostrada (DEC-2763). O aviso "Uma versão nova entrou em vigor" tem teste de tela, sem captura.

DIV-2765 (corrigida nas três plataformas em 2027-01-02): a tela mostra e envia a versão que o serviço diz em vigor, também no primeiro acesso. DIV-2764 (corrigida no Android e no iPhone): o destino depois do aceite vem da leitura que mostrou o aceite.
