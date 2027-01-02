---
id: VAL-RF-IDF-CONVITE-009
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario]
afeta: [web-app, app-android, app-ios, landing-page]
rf: RF-IDF-CONVITE-009
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-IDF-CONVITE-009 Tela de aceite: convite válido

Requisito: [RF-IDF-CONVITE-009](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-009--tela-de-aceite-convite-válido) · capacidade `convites` · matriz: [RF-IDF-CONVITE-009](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-CONVITE-009` | `1b6c3422ef8f55f2` | E2 |
| Cenário | `Convite válido` | `71d1ff3bfb89e57e` | E2 |
| Cenário | `Sem recusa explícita (decidido em 2026-12-08, PQ-034)` | `cd6ccbcccf759a67` | E2 |
| RN | `RN-IDF-CONVITE-015` | `ac03aa3851e1c80a` | E2 |
| Contrato | `codigo/contratos/family/queries/GetInvitePreview.v1.json` | `80234b6d0ef06489` | E2 |
| Tela | `identidade-e-familia/AceitarConvite` | `37c68950fc9cd51e` | E6 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E2 |
| Componente | `Sheet` | `3bc0c698c67722db` | E6 |
| Fluxo | `identidade-e-familia/03-aceitar-convite` | `458ca73cf75cdfd9` | E6 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-CONVITE-009` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Convite válido | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-aceite.test.tsx` | Local (Vitest) | E7 | passou |
| C01 Convite válido | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C01 Convite válido | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E8 | passou |
| C01 Convite válido | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/invite-fallback.test.tsx` | Local (Vitest) | E6 | passou |
| C02 Sem recusa explícita (decidido em 2026-12-08, PQ-034) | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/family/tests/rf-idf-aceite.test.tsx` | Local (Vitest) | E7 | passou |
| C02 Sem recusa explícita (decidido em 2026-12-08, PQ-034) | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyScreenContentTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C02 Sem recusa explícita (decidido em 2026-12-08, PQ-034) | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E8 | passou |
| C02 Sem recusa explícita (decidido em 2026-12-08, PQ-034) | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/invite-fallback.test.tsx` | Local (Vitest) | E6 | passou |
| C01 Convite válido | web | unidade (Vitest, rota pública sem poder renovar a sessão) | `codigo/apps/web-app/modules/family/tests/http-family-gateway.test.ts` | Local (Vitest) | E7 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E3 | 2026-12-12 | `8ccdf5b2` | Local macOS: Vitest (landing-page) | passou | Linhas da landing-page (página do convite, ConviteWeb) incluídas; PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`) |
| E4 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E5 | 2026-12-16 | `98d21922d` | Local macOS: Vitest (web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | PR do convite relido (branch `claude/project-thread-n2oaao`, DEC-473); web-app family 155, landing-page 176, Android 1756, iOS Family 168 e snapshots 115; nenhum falhou. Jornada 03 do Maestro no emulador Android contra dev com este código: passou (2026-12-16). No iOS o app de dev não recebe o link do convite (PQ-182): sem E2E do aceite no app |
| E6 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest, swift test e JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#256; suítes inteiras de and, ios, land, web, depois da mudança do Sheet e do ActionDock |
| E7 | 2027-01-01 | `a1cbe1487d` | Local Linux (nuvem): Vitest (web) e capturas no Chromium | passou | [PR 1209](https://github.com/titsch-guilherme/my-family-pal/pull/1209), `DIV-2786`: sem conseguir renovar a sessão agora, o pedido conta como falha de rede, e as rotas públicas seguem abrindo; web-auth 90, web-networking 64, web-runtime 8, família 241, conta 49, shell 257 e teclado 70, sem falha; capturas do login, da conta e do convite refeitas, 99,6% ou mais |
| E8 | 2027-01-01 | `0aac8c03db` | Local (swift test e simulador de iPhone, MacBook Air) | passou | PR da DIV-2778 e da DIV-2617, em cima do [PR 1221](https://github.com/titsch-guilherme/my-family-pal/pull/1221); sem conseguir renovar a sessão agora, a prévia do convite, que é pública, segue abrindo; Core 217, família 271 e capturas do módulo 190, sem falha; capturas `aceitar-convite` de 96,4% a 99,0% do protótipo |
| E9 | 2027-01-02 | `d6adb96bd3` | Local Linux (nuvem): Vitest (serviço) | passou | [PR 1305](https://github.com/titsch-guilherme/my-family-pal/pull/1305), `DIV-2960`: a reentrega grava de novo as prévias que uma projeção interrompida não gravou; `projector.test.ts`; serviço 324 no command-side e 232 no query-side, sem falha |
| E10 | 2027-01-02 | `3711644bc5` | Local Linux (nuvem): Vitest (serviço) | passou | [PR 1305](https://github.com/titsch-guilherme/my-family-pal/pull/1305), `DIV-2961`: uma entrega atrasada não traz de volta o convite cancelado nem a família ou a conta excluída; `projector.test.ts`; serviço 324 no command-side e 236 no query-side, sem falha |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-11 | validação inicial | C01, C02 | — | E2 |
| V2 | 2026-12-13 | Componente `Sheet` 893ee580→d93df143 | C01, C02 | — | E4 |
| V3 | 2026-12-16 | Tela `identidade-e-familia/AceitarConvite` d67a1e89→8e8304c3 | C01, C02 | — | E5 |
| V4 | 2026-12-16 | Componente `Sheet` d93df143→3bc0c698 | C01, C02 | — | E6 |
| V5 | 2027-01-01 | só web: Tela `identidade-e-familia/AceitarConvite` 8e8304c3→37c68950; Fluxo `identidade-e-familia/03-aceitar-convite` d0a13056→458ca73c | C01, C02 | — | E7 |
| V6 | 2027-01-01 | só and, ios, land: Tela `identidade-e-familia/AceitarConvite` falta em and, ios, land; Fluxo `identidade-e-familia/03-aceitar-convite` falta em and, ios, land | — | C01: no protótipo só mudou o estado de quem já está em outra família (textos, ícone e botões), e no fluxo só o convite indisponível; C02: no protótipo só mudou o estado de quem já está em outra família, e no fluxo só o convite indisponível | E6 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
