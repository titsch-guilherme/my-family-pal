---
id: VAL-RF-IDF-FAMILIA-001
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/historias-de-usuario]
afeta: [servico-identidade-familia, web-app, app-android, app-ios]
rf: RF-IDF-FAMILIA-001
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-26
---

# Validação — RF-IDF-FAMILIA-001 Criar a primeira família

Requisito: [RF-IDF-FAMILIA-001](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/historias-de-usuario/README.md#rf-idf-familia-001--criar-a-primeira-família-decidido-em-2026-12-07-pq-022) · capacidade `gestao-de-familia` · matriz: [RF-IDF-FAMILIA-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-FAMILIA-001` | `4cb7ab484ff6dcd0` | E2 |
| Cenário | `Tela de primeira família` | `8ca20ad210f4d550` | E2 |
| Cenário | `Criar a família` | `6fa101eeb93c6223` | E2 |
| Cenário | `Desistir e usar um convite` | `1a2a827752eafaa8` | E2 |
| RN | `RN-IDF-FAMILIA-002` | `d95afa3a378cf6db` | E2 |
| RN | `RN-IDF-FAMILIA-003` | `60b1043548f8b5cd` | E2 |
| RN | `RN-IDF-FAMILIA-004` | `751a1cd166b2d585` | E2 |
| Contrato | `codigo/contratos/family/commands/CreateFamily.v1.json` | `b2a4155066766cc1` | E2 |
| Contrato | `codigo/contratos/family/events/FamilyCreated.v1.json` | `168e3bfc0be588d6` | E2 |
| Contrato | `codigo/contratos/family/events/MemberJoined.v1.json` | `007709ef73a7b995` | E2 |
| Tela | `identidade-e-familia/CriarFamilia` | `1cebb4dac0faaf0d` | E2 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E2 |
| Componente | `Sheet` | `3bc0c698c67722db` | E9 |
| Fluxo | `identidade-e-familia/01-entrada` | `4ce184758e7f2cd7` | E12 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-FAMILIA-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Tela de primeira família | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-familia-001.test.ts` | Local (Vitest) | E3 | passou |
| C01 Tela de primeira família | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-familia.test.tsx` | Local (Vitest) | E11 | passou |
| C01 Tela de primeira família | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C01 Tela de primeira família | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E7 | passou |
| C02 Criar a família | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-familia-001.test.ts` | Local (Vitest) | E3 | passou |
| C02 Criar a família | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-familia.test.tsx` | Local (Vitest) | E11 | passou |
| C02 Criar a família | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C02 Criar a família | and | mockado (Compose, navegação do app) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/EnterFamilyNavigationTest.kt` | Local (JVM, Gradle) | E13 | passou |
| C02 Criar a família | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E7 | passou |
| C03 Desistir e usar um convite | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-familia-001.test.ts` | Local (Vitest) | E3 | passou |
| C03 Desistir e usar um convite | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/01-identidade-e-familia/03-convites-entre-duas-contas.spec.mjs` | dev | E8 | passou |
| C03 Desistir e usar um convite | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/01-identidade-e-familia/03-convites-entre-duas-contas.yaml` | dev | E14 | passou |
| C03 Desistir e usar um convite | ios | mockado (ViewInspector, tela SwiftUI com adaptadores em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/InviteScreenTests.swift` | Local (swift test, macOS) | E7 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E3 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E4 | 2026-12-17 | `ac1bdd6ec` | Local macOS: Vitest (web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | PR dos títulos e testes de tela (branch `claude/project-thread-n2oaao`); web-app family 156 e account 19; Android 1780; iOS Family 177, Account 30 e snapshots 115; nenhuma falha |
| E5 | 2026-12-17 | `54d52c62a` | dev: Playwright no Chromium | passou | Jornada 03 no web, 1 de 1 (01:54 UTC, depois do deploy do PR titsch-guilherme/my-family-pal#254). Gravações só no Mac, por mostrarem dados de teste |
| E6 | 2026-12-17 | `b2dbbaf41` | dev: Maestro no emulador Android | passou | Jornadas do módulo no Android, 4 de 4, descritas no PR titsch-guilherme/my-family-pal#267. Gravações só no Mac, por mostrarem dados de teste |
| E7 | 2026-12-17 | `60138c405` | Local macOS: Vitest, swift test e capturas no simulador (iOS) | passou | PR dos casos do iPhone (branch `claude/project-thread-n2oaao`); iOS: core 86, família 187, conta 30 e 115 capturas; web: família 162, conta 19, web-auth 20, shell 131, ui-web 84 e teclado 16 |
| E8 | 2026-12-17 | `b47abb508` | dev: Playwright no Chromium | passou | Jornada 03 no web, 1 de 1 (17:13 UTC, com os PRs 256, 276 e 279 em dev). Gravações só no Mac, por mostrarem dados de teste |
| E9 | 2026-12-23 | `1ee840fdc` | Local macOS: Gradle JVM (Android) | passou | PR titsch-guilherme/my-family-pal#485 (branch `claude/project-thread-qw2pdi`); Android: 2223 testes do app, dos quais 357 da família |
| E10 | 2026-12-23 | `1ee840fdc` | dev: Maestro no emulador Android | passou | PR titsch-guilherme/my-family-pal#485 (branch `claude/project-thread-qw2pdi`); jornadas do módulo no Android, 5 de 5, com a 01 (primeiro acesso) e a 03 (convites). Gravações só no Mac, por mostrarem dados de teste |
| E11 | 2026-12-26 | `a11a3969d` | Local Linux (nuvem): Vitest (web-app) e capturas no Chromium | passou | PR da branch `claude/project-thread-ir8laz` (DIV-2190, DIV-2191 e DIV-2192); web: conta 24, família 217, shell 162; capturas do módulo a partir de 95% do protótipo |
| E12 | 2026-12-26 | `59538cff1` | CI `ci-app-android` (JVM, app inteiro) | passou | [execução 51957471283](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51957471283), na `main` |
| E13 | 2027-01-01 | `7bb3109ff5` | Local (JVM, Gradle, nuvem) | passou | [PR 1165](https://github.com/titsch-guilherme/my-family-pal/pull/1165); app-android: 4824 testes do módulo 01, sem falha; entrar numa família recomeça a navegação, e nenhuma tela da família anterior fica aberta (DIV-2761); captura refeita |
| E14 | 2027-01-01 | `dc82ae683d` | Dev (Maestro, emulador Android do Air) | passou | [PR 1165](https://github.com/titsch-guilherme/my-family-pal/pull/1165), em lote; jornadas 01/01 e 01/03 contra dev, na primeira tentativa |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-11 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-13 | Componente `Sheet` 893ee580→d93df143 | C01, C02, C03 | — | E3 |
| V3 | 2026-12-17 | só ios, web: Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03 | — | E7 |
| V4 | 2026-12-23 | só and: Componente `Sheet` falta em and | C01, C02, C03 | — | E9 |
| V5 | 2026-12-26 | só web: Fluxo `identidade-e-familia/01-entrada` 478aeb6d→4ce18475 | C01, C02 | C03: o fluxo de entrada só ganhou os textos do bloqueio e do login por senha, e sair da conta em Criar sua família não mudou | E11 |
| V6 | 2026-12-26 | só ios: Fluxo `identidade-e-familia/01-entrada` falta em and, ios | — | C01: só texto, a r34 do 01 (DEC-1662) acrescentou o bloqueio e o login por senha ao fluxo, e criar a família não mudou; C02: só texto, a r34 do 01 (DEC-1662) acrescentou o bloqueio e o login por senha ao fluxo, e criar a família não mudou; C03: só texto, a r34 do 01 (DEC-1662) acrescentou o bloqueio e o login por senha ao fluxo, e criar a família não mudou | E12 |
| V7 | 2026-12-26 | só and: Fluxo `identidade-e-familia/01-entrada` falta em and | C01, C02 | C03: só texto, a r34 do 01 (DEC-1662) acrescentou o bloqueio e o login por senha ao fluxo, e desistir de criar a família não mudou | E12 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

- 2026-12-17: até esta data o teste que cria a primeira família só citava o C01, embora prove também o C02; agora cita os dois. O C03 apontava, nos três apps, para arquivos sem teste desse caso: no web e no Android quem o prova é a jornada 03 do E2E; no iOS, um teste de tela novo.
