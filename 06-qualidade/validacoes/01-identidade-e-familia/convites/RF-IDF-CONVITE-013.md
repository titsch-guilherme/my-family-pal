---
id: VAL-RF-IDF-CONVITE-013
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario]
afeta: [servico-identidade-familia, web-app, app-android, app-ios]
rf: RF-IDF-CONVITE-013
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-IDF-CONVITE-013 Convidado já é membro de outra família

Requisito: [RF-IDF-CONVITE-013](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-013--convidado-já-é-membro-de-outra-família-decidido-em-2026-12-07-pq-023) · capacidade `convites` · matriz: [RF-IDF-CONVITE-013](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-CONVITE-013` | `6ccf52ab5a15994e` | E1 |
| Cenário | `Conta participa de outra família` | `3784c118737dc4c0` | E1 |
| Cenário | `Trocar de família` | `21c5372d7aaf0b70` | E1 |
| Cenário | `Saída bloqueada` | `94fbb586edaf247b` | E1 |
| Contrato | `codigo/contratos/family/commands/AcceptInvite.v1.json` | `232c24422c7c1ae9` | E6 |
| Contrato | `codigo/contratos/family/commands/LeaveFamily.v1.json` | `fbc1f421ad05e4ad` | E1 |
| Tela | `identidade-e-familia/AceitarConvite` | `37c68950fc9cd51e` | E13 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E1 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E1 |
| Componente | `Sheet` | `3bc0c698c67722db` | E9 |
| Fluxo | `identidade-e-familia/03-aceitar-convite` | `458ca73cf75cdfd9` | E10 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-CONVITE-013` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Conta participa de outra família | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-013.test.ts` | Local (Vitest) | E6 | passou |
| C01 Conta participa de outra família | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-aceite.test.tsx` | Local (Vitest) | E11 | passou |
| C01 Conta participa de outra família | web | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/01-identidade-e-familia/03-convites-entre-duas-contas.spec.mjs` | dev | E19 | passou |
| C01 Conta participa de outra família | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle, nuvem) | E20 | passou |
| C01 Conta participa de outra família | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/01-identidade-e-familia/03-convites-entre-duas-contas.yaml` | dev | E21 | passou |
| C01 Conta participa de outra família | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E24 | passou |
| C01 Conta participa de outra família | ios | mockado (ViewInspector, tela SwiftUI com adaptadores em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/InviteScreenTests.swift` | Local (swift test, macOS) | E24 | passou |
| C02 Trocar de família | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-013.test.ts` | Local (Vitest) | E6 | passou |
| C02 Trocar de família | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-aceite.test.tsx` | Local (Vitest) | E11 | passou |
| C02 Trocar de família | web | integração (app inteiro com todos os módulos, servidor falso) | `codigo/apps/web-app/shell/tests/rf-idf-convite-013-nada-da-familia-anterior.test.tsx` | Local (Vitest) | E18 | passou |
| C02 Trocar de família | web | unidade (o que conta como troca, e de quem é cada armazenamento) | `codigo/apps/web-app/shell/tests/family-watch.test.ts` | Local (Vitest) | E18 | passou |
| C02 Trocar de família | web | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/01-identidade-e-familia/03-convites-entre-duas-contas.spec.mjs` | dev | E19 | passou |
| C02 Trocar de família | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle, nuvem) | E20 | passou |
| C02 Trocar de família | and | mockado (Compose, navegação do app) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/EnterFamilyNavigationTest.kt` | Local (JVM, Gradle, nuvem) | E20 | passou |
| C02 Trocar de família | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/01-identidade-e-familia/03-convites-entre-duas-contas.yaml` | dev | E21 | passou |
| C02 Trocar de família | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E24 | passou |
| C02 Trocar de família | ios | mockado (ViewInspector, tela SwiftUI com adaptadores em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/InviteScreenTests.swift` | Local (swift test, macOS) | E24 | passou |
| C02 Trocar de família | ios | integração (app montado, adaptadores em memória, no simulador) | `codigo/apps/app-ios/MyFamilyPalMockTests/PersonChangeTests.swift` | Local (simulador iPhone, macOS) | E22 | passou |
| C03 Saída bloqueada | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-013.test.ts` | Local (Vitest) | E6 | passou |
| C03 Saída bloqueada | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-aceite.test.tsx` | Local (Vitest) | E11 | passou |
| C03 Saída bloqueada | web | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/01-identidade-e-familia/03-convites-entre-duas-contas.spec.mjs` | dev | E19 | passou |
| C03 Saída bloqueada | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle, nuvem) | E20 | passou |
| C03 Saída bloqueada | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/01-identidade-e-familia/03-convites-entre-duas-contas.yaml` | dev | E21 | passou |
| C03 Saída bloqueada | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E24 | passou |
| C03 Saída bloqueada | ios | mockado (ViewInspector, tela SwiftUI com adaptadores em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/InviteScreenTests.swift` | Local (swift test, macOS) | E24 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-11 | `fc6e0e7` | Local macOS: Gradle JVM e Roborazzi (Android), Maestro no emulador Android (API 37) | passou | branch `claude/project-thread-mt46xf` (e `claude/project-thread-cp0i4n`); ainda sem CI nem PR, anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` (relatório publicado localmente). Gradle JVM 205 passou / 0 falhou / 0 pulou, Maestro 22 passou / 0 falhou / 0 pulou; capturas nativas comparadas aos protótipos (auditoria de desenvolvimento do módulo 01). Só a parte Android: web, iOS e serviço ainda não reexecutados nesta rodada |
| E3 | 2026-12-11 | `19af37aa` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Serviço 126 passou (89 command-side, 37 query-side); web-app 132 passou (family 45, account 12, shell 47, ui-web 28); Android Gradle JVM 215 e Maestro 22 passou; iOS core 17, family 38, account 17, snapshots 15 e Maestro 22 passou; nenhum falhou. Revalida as telas aprovadas na r06/r07 (`Field`, Dependente, MembroPendente, AceitarConvite, Compartilhar, Familia/FamiliaAdaptativa, PerfilAdulto, Login) |
| E4 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E5 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E6 | 2026-12-17 | `a3072a99` | Local macOS: Vitest, Gradle JVM (Android) e swift test (iOS) | passou | main depois do PR titsch-guilherme/my-family-pal#260; serviço command-side 166 e query-side 89; web-app family 155 e account 19; landing-page 176; Android family 307, account 39 e app 20; iOS `Core` 88, Account 30 e Family 168; nenhuma falha |
| E7 | 2026-12-17 | `ac1bdd6ec` | Local macOS: Vitest (web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | PR dos títulos e testes de tela (branch `claude/project-thread-n2oaao`); web-app family 156 e account 19; Android 1780; iOS Family 177, Account 30 e snapshots 115; nenhuma falha |
| E8 | 2026-12-17 | `6d8a8ccd9` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#256; web: família 158, conta 19 e shell 80 testes; NavigationRail da r15 |
| E9 | 2026-12-23 | `6fc314770` | Local macOS: Gradle JVM (Android) e swift test (iOS) | passou | a mesma execução da E9 do RF-IDF-AUTH-005, no [PR 463](https://github.com/titsch-guilherme/my-family-pal/pull/463): Android família 356; iOS família 232. Desde então a tela do aceite e o `Sheet` não mudaram, e o fluxo só mudou de texto no README (r34, DEC-1662) |
| E10 | 2026-12-26 | `c5c4f1e19` | Local Linux (nuvem): Vitest (web-app), teclado e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#813 (branch `claude/sair-da-familia-web`, DIV-2122); web: família 202 e teclado 16; capturas do módulo a partir de 95% do protótipo |
| E11 | 2026-12-26 | `118ea2497` | Local Linux (nuvem): Vitest (web-app) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#876 (DIV-2190, DIV-2191 e DIV-2192); web: conta 25, família 217, shell 164; capturas do módulo a partir de 95% do protótipo |
| E12 | 2026-12-26 | `59538cff1` | CI `ci-app-android` (JVM, app inteiro) | passou | [execução 51957471283](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51957471283), na `main` |
| E13 | 2026-12-25 | `6dbcc1250` | Local macOS (swift test, snapshots) | passou | suíte `family` do iPhone no PR da cópia aberta, posterior às mudanças do `Card`, do `Snackbar` e do perfil; o PR 876 não muda o iPhone, e as mudanças da DIV-2190 nos protótipos são de texto ou de estados fora destes casos |
| E14 | 2026-12-26 | `b90174b65` | Local (swift test e simulador iPhone, macOS) | passou | PR titsch-guilherme/my-family-pal#805, com as correções da revisão: a troca de família limpa o Início e o que o aparelho guarda, e relê o selo de Família (`DIV-2101`); Core 136, conta 31, família 248, Início 62, Treinos 269, capturas 130 do módulo 01 e 11 do Início, Core no simulador 32, app montado 3 |
| E15 | 2026-12-26 | `c99950604` | Local (swift test, macOS) | passou | PR do cardápio no iPhone (branch `local/cardapio-729`, a abrir), sobre a main `59538cff1` e o PR dos alimentos: pacote `Family` 250 de 250. C02: quem troca de família deixa de ter no aparelho os dados da anterior |
| E16 | 2027-01-01 | `7bb3109ff5` | Local (JVM, Gradle, nuvem) | passou | [PR 1165](https://github.com/titsch-guilherme/my-family-pal/pull/1165); app-android: 4824 testes do módulo 01, sem falha; entrar numa família recomeça a navegação, e nenhuma tela da família anterior fica aberta (DIV-2761); captura refeita |
| E17 | 2027-01-01 | `dc82ae683d` | Dev (Maestro, emulador Android do Air) | passou | [PR 1165](https://github.com/titsch-guilherme/my-family-pal/pull/1165), em lote; jornada 01/03 contra dev, na primeira tentativa |
| E18 | 2027-01-01 | `a00392ccee` | Local Linux (nuvem): Vitest (web-app) e capturas no Chromium | passou | [PR 1180](https://github.com/titsch-guilherme/my-family-pal/pull/1180), DIV-2772; nada da família anterior fica na página, em todos os módulos; web: shell 251, família 240, conta 49 e os outros módulos sem falha; 25 capturas do módulo a partir de 99,8% do protótipo |
| E19 | 2027-01-01 | `62bfe86296` | dev (Playwright, Chromium na nuvem) | passou | [PR 1180](https://github.com/titsch-guilherme/my-family-pal/pull/1180), antes do merge: web-app inteiro desta branch servido na nuvem, com os serviços de dev publicados; jornada 01/03 na primeira tentativa, 12:31 UTC |
| E20 | 2027-01-01 | `69e4ebe984` | Local (JVM, Gradle, nuvem) | passou | [PR 1187](https://github.com/titsch-guilherme/my-family-pal/pull/1187), `DIV-2773` e `DIV-2781` no Android: o aviso de outra família some quando a sessão termina; família, conta, login e app sem falha |
| E21 | 2027-01-01 | `1e2884b705` | dev (Maestro, emulador Android) | passou | [PR 1187](https://github.com/titsch-guilherme/my-family-pal/pull/1187); jornada 01/03 do Android, com o app de dev desse commit |
| E22 | 2027-01-01 | `a4d4db8486` | Local (swift test e simulador de iPhone, MacBook Air) | passou | [PR 1221](https://github.com/titsch-guilherme/my-family-pal/pull/1221), `DIV-2772` e `DIV-2773` no iPhone: com a sessão encerrada, a família da conta anterior sai do convite, e a resposta atrasada não a traz de volta; família 271, sem falha; capturas `aceitar-convite` refeitas, 96,4% a 99,0% do protótipo |
| E23 | 2027-01-01 | `427a0c97ae` | Local (swift test e simulador de iPhone, MacBook Air) | passou | [PR 1221](https://github.com/titsch-guilherme/my-family-pal/pull/1221) com a main trazida; Core 213 e 89 no simulador, sem falha, e as capturas dos módulos 00 (88) e 01 (190) rodadas de novo; o código do app deste PR é o mesmo de `a4d4db8486` |
| E24 | 2027-01-01 | `fa9598f973` | Local (swift test e simulador de iPhone, MacBook Air) | passou | [PR 1261](https://github.com/titsch-guilherme/my-family-pal/pull/1261); `DIV-2617` no iPhone: a resposta de um convite pedido numa sessão encerrada não mexe na tela de quem entrou depois; core 219, família 275, conta 65, core no simulador 89 e capturas 191, sem falha |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-09 | validação inicial | C01, C02, C03 | — | E1 |
| V2 | 2026-12-11 | Tela `identidade-e-familia/AceitarConvite` 7ac20c14→d67a1e89 | C01, C02, C03 | — | E3 |
| V3 | 2026-12-13 | Componente `Sheet` 893ee580→d93df143 | C01, C02, C03 | — | E5 |
| V4 | 2026-12-16 | Contrato `codigo/contratos/family/commands/AcceptInvite.v1.json` e1b297f5→232c2442; Tela `identidade-e-familia/AceitarConvite` d67a1e89→8e8304c3 | C01, C02, C03 | — | E6 |
| V5 | 2026-12-17 | só web: Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03 | — | E8 |
| V6 | 2026-12-26 | só and, ios: Componente `Sheet` falta em and, ios; Fluxo `identidade-e-familia/03-aceitar-convite` d0a13056→458ca73c | C01, C02, C03 | — | E9 |
| V7 | 2026-12-26 | só web: Fluxo `identidade-e-familia/03-aceitar-convite` falta em web | C01, C02, C03 | — | E10 |
| V8 | 2026-12-26 | só web: Tela `identidade-e-familia/AceitarConvite` 8e8304c3→37c68950 | C01, C02, C03 | — | E11 |
| V9 | 2026-12-26 | só and: Tela `identidade-e-familia/AceitarConvite` falta em and, ios | C01, C02, C03 | — | E12 |
| V10 | 2026-12-26 | só ios: Tela `identidade-e-familia/AceitarConvite` falta em ios | C01, C02, C03 | — | E13 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

- 2026-12-17: no Android e no iOS o C02 era provado por um teste que só citava o C01; o título passou a citar os dois. O iOS ganhou testes de tela para C01, C02 e C03.
- No teste de tela do C02 no iOS, a folha de confirmação não é exercitada: o ViewInspector não a mantém aberta. O teste confere o botão "Sair da família atual e aceitar" na tela e executa no mesmo modelo a troca já confirmada. O caminho inteiro, com a confirmação, é exercitado no web (teste de componente) e no Android (jornada 03 do E2E).
