---
id: VAL-RF-IDF-CONVITE-004
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario]
afeta: [servico-identidade-familia, app-android, app-ios, landing-page]
rf: RF-IDF-CONVITE-004
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-26
---

# Validação — RF-IDF-CONVITE-004 Abertura do link (app instalado ou não)

Requisito: [RF-IDF-CONVITE-004](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-004--abertura-do-link-decidido-em-2026-12-07-pq-021) · capacidade `convites` · matriz: [RF-IDF-CONVITE-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-CONVITE-004` | `0c9959a223ba99e3` | E2 |
| Cenário | `App instalado` | `f6f72fbdcfb514a2` | E2 |
| Cenário | `App não instalado em celular` | `14681ca03d98f242` | E2 |
| Cenário | `Convite preservado após instalar (decidido em 2026-12-07, PQ-021)` | `03e9ad4dc22c5223` | E2 |
| Cenário | `O link funciona em qualquer ambiente` | `7e01ce8e9bd549e7` | E2 |
| Cenário | `App de outro ambiente instalado` | `5f659ad766dd9694` | E2 |
| Cenário | `Continuar no navegador ou link aberto no computador` | `57a17c8ebb1f94cb` | E2 |
| RN | `RN-IDF-CONVITE-006` | `731fdeb4cbf85be1` | E2 |
| RN | `RN-IDF-CONVITE-018` | `4e2b9fc8e8eabb51` | E2 |
| Contrato | `codigo/contratos/family/queries/GetInvitePreview.v1.json` | `80234b6d0ef06489` | E2 |
| Tela | `identidade-e-familia/AceitarConvite` | `37c68950fc9cd51e` | E7 |
| Tela | `identidade-e-familia/ConviteWeb` | `7fa3b59ca508a76b` | E3 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E2 |
| Componente | `Sheet` | `3bc0c698c67722db` | E6 |
| Fluxo | `identidade-e-familia/02-adicionar-membro-e-convidar` | `e301676c803ad211` | E7 |
| Fluxo | `identidade-e-familia/03-aceitar-convite` | `458ca73cf75cdfd9` | E7 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-CONVITE-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 App instalado | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-convite-004.test.ts` | Local (Vitest) | E6 | passou |
| C01 App instalado | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/app/src/test/kotlin/com/myfamilypal/app/InviteLinkTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C01 App instalado | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/InviteLinkTests.swift` | Local (swift test, macOS) | E6 | passou |
| C01 App instalado | land | — | N/A — com o app instalado, o sistema abre o app pelo link e a página do convite não é carregada | — | E3 | passou |
| C02 App não instalado em celular | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-convite-004.test.ts` | Local (Vitest) | E6 | passou |
| C02 App não instalado em celular | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyRulesScenariosTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C02 App não instalado em celular | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E6 | passou |
| C02 App não instalado em celular | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/invite-fallback.test.tsx` | Local (Vitest) | E6 | passou |
| C03 Convite preservado após instalar (decidido em 2026-12-07, PQ-021) | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-convite-004.test.ts` | Local (Vitest) | E6 | passou |
| C03 Convite preservado após instalar (decidido em 2026-12-07, PQ-021) | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/app/src/test/kotlin/com/myfamilypal/app/InviteLinkTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C03 Convite preservado após instalar (decidido em 2026-12-07, PQ-021) | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/IntroTests.swift` | Local (swift test, macOS) | E6 | passou |
| C03 Convite preservado após instalar (decidido em 2026-12-07, PQ-021) | land | unidade (domínio) | `codigo/apps/landing-page/tests/invite-fallback.test.tsx` | Local (Vitest) | E6 | passou |
| C04 O link funciona em qualquer ambiente | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-convite-004.test.ts` | Local (Vitest) | E6 | passou |
| C04 O link funciona em qualquer ambiente | and | unitário (JVM, manifesto e flavors) | `codigo/apps/app-android/app/src/test/kotlin/com/myfamilypal/app/InviteLinkTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C04 O link funciona em qualquer ambiente | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/InviteLinkTests.swift` | Local (swift test, macOS) | E6 | passou |
| C04 O link funciona em qualquer ambiente | land | — | N/A — a página do convite é servida no domínio do próprio ambiente e consulta a API desse ambiente pela configuração de runtime; abrir o app certo é dos App Links e Universal Links de cada app, provados no Android e no iOS | — | E3 | passou |
| C05 App de outro ambiente instalado | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-convite-004.test.ts` | Local (Vitest) | E6 | passou |
| C05 App de outro ambiente instalado | and | unitário (JVM, manifesto e flavors) | `codigo/apps/app-android/app/src/test/kotlin/com/myfamilypal/app/InviteLinkTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C05 App de outro ambiente instalado | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/InviteLinkTests.swift` | Local (swift test, macOS) | E6 | passou |
| C05 App de outro ambiente instalado | land | — | N/A — a página do convite é servida no domínio do próprio ambiente e consulta a API desse ambiente pela configuração de runtime; abrir o app certo é dos App Links e Universal Links de cada app, provados no Android e no iOS | — | E3 | passou |
| C06 Continuar no navegador ou link aberto no computador | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-convite-004.test.ts` | Local (Vitest) | E6 | passou |
| C06 Continuar no navegador ou link aberto no computador | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyRulesScenariosTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C06 Continuar no navegador ou link aberto no computador | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E6 | passou |
| C06 Continuar no navegador ou link aberto no computador | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/invite-fallback.test.tsx` | Local (Vitest) | E6 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E3 | 2026-12-12 | `8ccdf5b2` | Local macOS: Vitest (landing-page) | passou | Linhas da landing-page (página do convite, ConviteWeb) incluídas; PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`) |
| E4 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E5 | 2026-12-17 | `a3072a99` | Local macOS: Vitest, Gradle JVM (Android) e swift test (iOS) | passou | main depois do PR titsch-guilherme/my-family-pal#260; serviço command-side 166 e query-side 89; web-app family 155 e account 19; landing-page 176; Android family 307, account 39 e app 20; iOS `Core` 88, Account 30 e Family 168; nenhuma falha |
| E6 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest, swift test e JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#256; suítes inteiras de and, id-fam, ios, land, depois da mudança do Sheet e do ActionDock |
| E7 | 2026-12-26 | `0c733a7ea` | Nuvem: JVM (Gradle), testes de unidade de todos os módulos do Android | passou | PR titsch-guilherme/my-family-pal#872 (DIV-1620: a tela recriada não abre de novo o link já aberto); 3.086 testes, nenhuma falha. Depois, neste SHA, a jornada 01/07 passou contra dev no Android e no iPhone, e passou de novo nos dois em `79ba9663d4`, depois do PR 890 |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-11 | validação inicial | C01, C02, C03, C04, C05, C06 | — | E2 |
| V2 | 2026-12-11 | Tela `identidade-e-familia/ConviteWeb` e3096ba4→7fa3b59c | — | C01: só a linha Requisitos do README da tela mudou (passou a listar o RF-IDF-CONVITE-011), o protótipo ConviteWeb.dc.html não mudou; C02: só a linha Requisitos do README da tela mudou (passou a listar o RF-IDF-CONVITE-011), o protótipo ConviteWeb.dc.html não mudou; C03: só a linha Requisitos do README da tela mudou (passou a listar o RF-IDF-CONVITE-011), o protótipo ConviteWeb.dc.html não mudou; C04: só a linha Requisitos do README da tela mudou (passou a listar o RF-IDF-CONVITE-011), o protótipo ConviteWeb.dc.html não mudou; C05: só a linha Requisitos do README da tela mudou (passou a listar o RF-IDF-CONVITE-011), o protótipo ConviteWeb.dc.html não mudou; C06: só a linha Requisitos do README da tela mudou (passou a listar o RF-IDF-CONVITE-011), o protótipo ConviteWeb.dc.html não mudou | E3 |
| V3 | 2026-12-13 | Componente `Sheet` 893ee580→d93df143; Fluxo `identidade-e-familia/02-adicionar-membro-e-convidar` 85039378→4c52b2b7 | C01, C02, C03, C04, C05, C06 | — | E4 |
| V4 | 2026-12-16 | Tela `identidade-e-familia/AceitarConvite` d67a1e89→8e8304c3 | C01, C02, C03, C04, C05, C06 | — | E5 |
| V5 | 2026-12-16 | Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03, C04, C05, C06 | — | E6 |
| V6 | 2026-12-26 | só and: Tela `identidade-e-familia/AceitarConvite` 8e8304c3→37c68950; Fluxo `identidade-e-familia/02-adicionar-membro-e-convidar` 4c52b2b7→e301676c; Fluxo `identidade-e-familia/03-aceitar-convite` d0a13056→458ca73c | C01, C02, C03, C04, C05, C06 | — | E7 |
| V7 | 2026-12-26 | só ios, land: Tela `identidade-e-familia/AceitarConvite` falta em ios, land; Fluxo `identidade-e-familia/02-adicionar-membro-e-convidar` falta em ios, land; Fluxo `identidade-e-familia/03-aceitar-convite` falta em ios, land | — | C01: os três artefatos mudaram fora da abertura do link: o diálogo de quem já está em outra família (RF-IDF-CONVITE-012), o botão do convite indisponível na página web e a permissão do dependente com conta; C02: os três artefatos mudaram fora da abertura do link: o diálogo de quem já está em outra família (RF-IDF-CONVITE-012), o botão do convite indisponível na página web e a permissão do dependente com conta; C03: os três artefatos mudaram fora da abertura do link: o diálogo de quem já está em outra família (RF-IDF-CONVITE-012), o botão do convite indisponível na página web e a permissão do dependente com conta; C04: os três artefatos mudaram fora da abertura do link: o diálogo de quem já está em outra família (RF-IDF-CONVITE-012), o botão do convite indisponível na página web e a permissão do dependente com conta; C05: os três artefatos mudaram fora da abertura do link: o diálogo de quem já está em outra família (RF-IDF-CONVITE-012), o botão do convite indisponível na página web e a permissão do dependente com conta; C06: os três artefatos mudaram fora da abertura do link: o diálogo de quem já está em outra família (RF-IDF-CONVITE-012), o botão do convite indisponível na página web e a permissão do dependente com conta | E7 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
