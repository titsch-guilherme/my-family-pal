---
id: VAL-RF-IDF-CONVITE-011
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario]
afeta: [web-app, app-android, app-ios, landing-page]
rf: RF-IDF-CONVITE-011
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-IDF-CONVITE-011 Convite indisponível (expirado, usado, cancelado ou inexistente)

Requisito: [RF-IDF-CONVITE-011](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-011--convite-indisponível) · capacidade `convites` · matriz: [RF-IDF-CONVITE-011](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-IDF-CONVITE-011` | `711787f986d3d27a` | E5 | — |
| Cenário | `Convite expirado, usado, cancelado ou inexistente` | `8b1bfa560833b536` | E5 | — |
| Cenário | `Token inexistente não revela nada` | `19913c567bf48421` | E1 | — |
| RN | `RN-IDF-CONVITE-015` | `ac03aa3851e1c80a` | E1 | — |
| RN | `RN-IDF-CONVITE-017` | `71efc1b5ad067024` | E1 | — |
| Contrato | `codigo/contratos/family/queries/GetInvitePreview.v1.json` | `80234b6d0ef06489` | E1 | — |
| Tela | `identidade-e-familia/AceitarConvite` | `37c68950fc9cd51e` | E12 | and, land, web |
| Tela | `identidade-e-familia/ConviteWeb` | `7fa3b59ca508a76b` | E5 | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 | — |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 | — |
| Componente | `Button` | `14619664fcc3d575` | E1 | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | E1 | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E1 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E8 | — |
| Fluxo | `identidade-e-familia/03-aceitar-convite` | `458ca73cf75cdfd9` | E12 | and, land, web |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-CONVITE-011` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Convite expirado, usado, cancelado ou inexistente | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-aceite.test.tsx` | Local (Vitest) | E8 | passou |
| C01 Convite expirado, usado, cancelado ou inexistente | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C01 Convite expirado, usado, cancelado ou inexistente | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E12 | passou |
| C01 Convite expirado, usado, cancelado ou inexistente | ios | mockado (ViewInspector, tela SwiftUI com adaptadores em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/InviteScreenTests.swift` | Local (swift test, macOS) | E12 | passou |
| C01 Convite expirado, usado, cancelado ou inexistente | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/invite-fallback.test.tsx` | Local (Vitest) | E8 | passou |
| C02 Token inexistente não revela nada | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-aceite.test.tsx` | Local (Vitest) | E8 | passou |
| C02 Token inexistente não revela nada | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C02 Token inexistente não revela nada | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E12 | passou |
| C02 Token inexistente não revela nada | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/invite-fallback.test.tsx` | Local (Vitest) | E8 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-11 | `fc6e0e7` | Local macOS: Gradle JVM e Roborazzi (Android), Maestro no emulador Android (API 37) | passou | branch `claude/project-thread-mt46xf` (e `claude/project-thread-cp0i4n`); ainda sem CI nem PR, anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` (relatório publicado localmente). Gradle JVM 205 passou / 0 falhou / 0 pulou, Maestro 22 passou / 0 falhou / 0 pulou; capturas nativas comparadas aos protótipos (auditoria de desenvolvimento do módulo 01). Só a parte Android: web, iOS e serviço ainda não reexecutados nesta rodada |
| E3 | 2026-12-11 | `19af37aa` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Serviço 126 passou (89 command-side, 37 query-side); web-app 132 passou (family 45, account 12, shell 47, ui-web 28); Android Gradle JVM 215 e Maestro 22 passou; iOS core 17, family 38, account 17, snapshots 15 e Maestro 22 passou; nenhum falhou. Revalida as telas aprovadas na r06/r07 (`Field`, Dependente, MembroPendente, AceitarConvite, Compartilhar, Familia/FamiliaAdaptativa, PerfilAdulto, Login) |
| E4 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E5 | 2026-12-12 | `a70d1d9e` | Local macOS: Vitest (web-app family, landing-page), Gradle JVM e Roborazzi (Android), swift test (iOS family) | passou | Rodada depois do ajuste do botão da página web do convite ("Conhecer o My Family Pal"); PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`) |
| E6 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E7 | 2026-12-16 | `98d21922d` | Local macOS: Vitest (web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS) | passou | PR do convite relido (branch `claude/project-thread-n2oaao`, DEC-473); web-app family 155, landing-page 176, Android 1756, iOS Family 168 e snapshots 115; nenhum falhou. Jornada 03 do Maestro no emulador Android contra dev com este código: passou (2026-12-16). No iOS o app de dev não recebe o link do convite (PQ-182): sem E2E do aceite no app |
| E8 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest, swift test e JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#256; suítes inteiras de and, ios, land, web, depois da mudança do Sheet e do ActionDock |
| E9 | 2026-12-23 | `228b1136b` | Nuvem (Linux), Vitest | passou (web, land) | branch `claude/project-thread-u1c1oo`; DIV-183 e PQ-191: web-app family 184, landing-page 177; capturas do convite refeitas. Android e iOS não reexecutados (DIV-540) |
| E10 | 2026-12-23 | `2ade6a272` | dev, Playwright (Chromium), jornada `06-landing-page/01-visitar-a-landing` | passou (land, web) | branch `claude/project-thread-u1c1oo`; C01: link curto e inexistente mostra o convite indisponível em `/invite/` e em `/app/invite/`, sem consultar o convite (DIV-183) |
| E11 | 2026-12-23 | `5fe1f2a23` | Local macOS: Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#485 (branch `claude/project-thread-qw2pdi`); DIV-540: token fora do formato mostra o convite indisponível sem chamar a API; Android família 357 e navegação 67; iOS família 234 |
| E12 | 2027-01-01 | `a4d4db8486` | Local (swift test e simulador de iPhone, MacBook Air) | passou | [PR 1221](https://github.com/titsch-guilherme/my-family-pal/pull/1221), `DIV-2772` no iPhone: sem sessão, "Ir para o app" só fecha o convite; família 271, sem falha; capturas `convite-indisponivel` refeitas, 97,7% a 99,3% do protótipo |
| E13 | 2027-01-01 | `427a0c97ae` | Local (swift test e simulador de iPhone, MacBook Air) | passou | [PR 1221](https://github.com/titsch-guilherme/my-family-pal/pull/1221) com a main trazida; Core 213 e 89 no simulador, sem falha, e as capturas dos módulos 00 (88) e 01 (190) rodadas de novo; o código do app deste PR é o mesmo de `a4d4db8486` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-09 | validação inicial | C01, C02 | — | E1 |
| V2 | 2026-12-11 | Tela `identidade-e-familia/AceitarConvite` 7ac20c14→d67a1e89 | C01, C02 | — | E3 |
| V3 | 2026-12-11 | RF `RF-IDF-CONVITE-011` 8fb6d1b3→711787f9; Cenário `Convite expirado, usado, cancelado ou inexistente` b5d075d6→8b1bfa56 | C01, C02 | — | E5 |
| V4 | 2026-12-11 | Tela `identidade-e-familia/ConviteWeb` novo | — | C01: a tela ConviteWeb entrou na base do RF ao listar o RF no README, e o estado indisponivel já era provado pelos testes da landing e pelas capturas convite-web-indisponivel; C02: a tela ConviteWeb entrou na base do RF ao listar o RF no README, e o estado indisponivel já era provado pelos testes da landing e pelas capturas convite-web-indisponivel | E5 |
| V5 | 2026-12-13 | Componente `Sheet` 893ee580→d93df143 | C01, C02 | — | E6 |
| V6 | 2026-12-16 | Tela `identidade-e-familia/AceitarConvite` d67a1e89→8e8304c3 | C01, C02 | — | E7 |
| V7 | 2026-12-16 | Componente `Sheet` d93df143→3bc0c698 | C01, C02 | — | E8 |
| V8 | 2027-01-01 | só ios: Tela `identidade-e-familia/AceitarConvite` 8e8304c3→37c68950; Fluxo `identidade-e-familia/03-aceitar-convite` d0a13056→458ca73c | C01, C02 | — | E12 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
