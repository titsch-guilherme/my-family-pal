---
id: VAL-RF-IDF-CONVITE-005
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario]
afeta: [servico-identidade-familia]
rf: RF-IDF-CONVITE-005
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-16
---

# Validação — RF-IDF-CONVITE-005 Validade e uso único do convite

Requisito: [RF-IDF-CONVITE-005](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-005--validade-e-uso-único-do-convite-decidido-em-2026-12-07-pq-020) · capacidade `convites` · matriz: [RF-IDF-CONVITE-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-CONVITE-005` | `44836bdd3b10cb97` | E1 |
| Cenário | `Validade exibida ao compartilhar` | `5ba1d1f52faa9626` | E1 |
| Cenário | `Convite expira` | `305fb5859ad2ba18` | E1 |
| Cenário | `Uso único` | `bbbea3ace324fcbf` | E1 |
| RN | `RN-IDF-CONVITE-007` | `55b6c3972d2cb470` | E1 |
| RN | `RN-IDF-CONVITE-008` | `53b19ee45336fdcf` | E1 |
| Contrato | `codigo/contratos/family/commands/ExpireInvite.v1.json` | `dbe8adced358c582` | E1 |
| Contrato | `codigo/contratos/family/events/InviteExpired.v1.json` | `90377938d72ec828` | E1 |
| Tela | `identidade-e-familia/Compartilhar` | `e72db56ee8751372` | E2 |
| Tela | `identidade-e-familia/Familia` | `c992c05b7a94ade2` | E6 |
| Tela | `identidade-e-familia/MembroPendente` | `21453ae31220c328` | E2 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E7 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `Card` | `b02205848c0fef54` | E1 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 |
| Componente | `NavigationRail` | `4feab1921408b8f9` | E4 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E1 |
| Componente | `Sheet` | `3bc0c698c67722db` | E7 |
| Componente | `Snackbar` | `40edabe787a2d1cc` | E1 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |
| Fluxo | `identidade-e-familia/02-adicionar-membro-e-convidar` | `4c52b2b7b395e6e6` | E4 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-CONVITE-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Validade exibida ao compartilhar | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-005.test.ts` | Local (Vitest) | E7 | passou |
| C02 Convite expira | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-005.test.ts` | Local (Vitest) | E7 | passou |
| C03 Uso único | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-005.test.ts` | Local (Vitest) | E7 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-11 | `19af37aa` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Serviço 126 passou (89 command-side, 37 query-side); web-app 132 passou (family 45, account 12, shell 47, ui-web 28); Android Gradle JVM 215 e Maestro 22 passou; iOS core 17, family 38, account 17, snapshots 15 e Maestro 22 passou; nenhum falhou. Revalida as telas aprovadas na r06/r07 (`Field`, Dependente, MembroPendente, AceitarConvite, Compartilhar, Familia/FamiliaAdaptativa, PerfilAdulto, Login) |
| E3 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E4 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E4 | 2026-12-13 | `3887349d` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#79 (branch `claude/project-thread-28t4jm`; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`; protótipos Familia e FamiliaAdaptativa reaprovados na rodada r14 e código das três plataformas alinhado); serviço 94+42, web-app 17+93+61+49, landing 162, Android 714 JVM + 22 Maestro, iOS 57+88+23 + 100 snapshots + 22 Maestro; todas passaram. |
| E5 | 2026-12-13 | `279e4141` | Local macOS: Vitest (serviço command-side 94 e query-side 44; web-app family 121, account 17, shell 65, ui-web 49), Gradle JVM e Roborazzi (Android), swift test (iOS core 57, family 116, account 23) e snapshots (106); capturas do módulo refeitas no web, Android e iOS | passou | PR titsch-guilherme/my-family-pal#94 |
| E6 | 2026-12-14 | `1cef4d23` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#114: suítes web e serviço do módulo 01 depois da rodada r21 do protótipo (Família carregando): web-app family 127, account 17, shell 71, ui-web 49, web-auth 19, landing 163, command-side 107, query-side 58; suítes nativas reexecutadas na recaptura |
| E7 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest, swift test e JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#256; suítes inteiras de id-fam, depois da mudança do Sheet e do ActionDock |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-09 | validação inicial | C01, C02, C03 | — | E1 |
| V2 | 2026-12-11 | Tela `identidade-e-familia/Compartilhar` b84918db→e72db56e; Tela `identidade-e-familia/Familia` 10c217d2→15eae810; Tela `identidade-e-familia/MembroPendente` 84b2d0ce→21453ae3; Componente `Field` d0756c9f→d52ff7b1 | C01, C02, C03 | — | E2 |
| V3 | 2026-12-13 | Tela `identidade-e-familia/Familia` 15eae810→1c3c3b7d; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→d93df143; Fluxo `identidade-e-familia/02-adicionar-membro-e-convidar` 85039378→4c52b2b7 | C01, C02, C03 | — | E4 |
| V4 | 2026-12-13 | Tela `identidade-e-familia/Familia` 1c3c3b7d→3c8fe091 | C01, C02, C03 | — | E4 |
| V5 | 2026-12-13 | Tela `identidade-e-familia/Familia` 3c8fe091→461fe61e | C01, C02, C03 | — | E5 |
| V6 | 2026-12-13 | Tela `identidade-e-familia/Familia` 461fe61e→c992c05b | C01, C02, C03 | — | E6 |
| V7 | 2026-12-16 | Componente `ActionDock` 8b6041c4→d67f7589; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03 | — | E7 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
