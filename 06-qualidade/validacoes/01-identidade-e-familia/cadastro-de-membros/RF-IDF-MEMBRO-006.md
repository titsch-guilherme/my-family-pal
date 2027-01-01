---
id: VAL-RF-IDF-MEMBRO-006
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario]
afeta: [servico-identidade-familia, web-app, app-android, app-ios]
rf: RF-IDF-MEMBRO-006
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-IDF-MEMBRO-006 Desvincular conta Google do dependente

Requisito: [RF-IDF-MEMBRO-006](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-006--desvincular-conta-google-do-dependente-decidido-em-2026-12-08-pq-027) · capacidade `cadastro-de-membros` · matriz: [RF-IDF-MEMBRO-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-MEMBRO-006` | `40d29fe440b6c88f` | E1 |
| Cenário | `Desvincular` | `7e7253046b8ab66e` | E1 |
| RN | `RN-IDF-MEMBRO-004` | `e4bc9b62279472a6` | E5 |
| RN | `RN-IDF-MEMBRO-008` | `43928335f33ca9e8` | E1 |
| Contrato | `codigo/contratos/family/events/AccountUnlinkedFromMember.v1.json` | `0d9c3844dbb411be` | E1 |
| Contrato | `codigo/contratos/family/commands/UnlinkAccountFromMember.v1.json` | `bd42a5731edb8a81` | E1 |
| Tela | `identidade-e-familia/Dependente` | `cc5e39ea3f6f14ba` | E12 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `Card` | `45548f5420e11dbb` | E12 |
| Componente | `Field` | `d52ff7b13a7cc200` | E3 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E11 |
| Componente | `Sheet` | `3bc0c698c67722db` | E6 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E12 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-MEMBRO-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Desvincular | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-006.test.ts` | Local (Vitest) | E6 | passou |
| C01 Desvincular | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-membro.test.tsx` | Local (Vitest) | E10 | passou |
| C01 Desvincular | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C01 Desvincular | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E12 | passou |
| C01 Desvincular | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseFlowTests.swift` | Local (swift test, macOS) | E12 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-11 | `fc6e0e7` | Local macOS: Gradle JVM e Roborazzi (Android), Maestro no emulador Android (API 37) | passou | branch `claude/project-thread-mt46xf` (e `claude/project-thread-cp0i4n`); ainda sem CI nem PR, anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` (relatório publicado localmente). Gradle JVM 205 passou / 0 falhou / 0 pulou, Maestro 22 passou / 0 falhou / 0 pulou; capturas nativas comparadas aos protótipos (auditoria de desenvolvimento do módulo 01). Só a parte Android: web, iOS e serviço ainda não reexecutados nesta rodada |
| E3 | 2026-12-11 | `19af37aa` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Serviço 126 passou (89 command-side, 37 query-side); web-app 132 passou (family 45, account 12, shell 47, ui-web 28); Android Gradle JVM 215 e Maestro 22 passou; iOS core 17, family 38, account 17, snapshots 15 e Maestro 22 passou; nenhum falhou. Revalida as telas aprovadas na r06/r07 (`Field`, Dependente, MembroPendente, AceitarConvite, Compartilhar, Familia/FamiliaAdaptativa, PerfilAdulto, Login) |
| E4 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E5 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E6 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest, swift test e JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#256; suítes inteiras de and, id-fam, ios, web, depois da mudança do Sheet e do ActionDock |
| E7 | 2026-12-17 | `6d8a8ccd9` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#256; web: família 158, conta 19 e shell 80 testes; NavigationRail da r15 |
| E8 | 2026-12-17 | `879c7c6b8` | Local macOS: Vitest, swift test e capturas no simulador (iOS) | passou | PR dos casos do iPhone (branch `claude/project-thread-n2oaao`); iOS: core 86, família 187, conta 30 e 115 capturas; web: família 162, conta 19, web-auth 20, shell 80, ui-web 84 e teclado 16 |
| E9 | 2026-12-17 | `1b6c0ce78` | Local macOS: swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#281; iOS família 213. Cada caso somado aqui foi visto falhar com a regra quebrada no app |
| E10 | 2026-12-26 | `118ea2497` | Local Linux (nuvem): Vitest (web-app) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#876 (DIV-2190, DIV-2191 e DIV-2192); web: conta 25, família 217, shell 164; capturas do módulo a partir de 95% do protótipo |
| E11 | 2026-12-26 | `59538cff1` | CI `ci-app-android` (JVM, app inteiro) | passou | [execução 51957471283](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51957471283), na `main` |
| E12 | 2026-12-25 | `6dbcc1250` | Local macOS (swift test, snapshots) | passou | suíte `family` do iPhone no PR da cópia aberta, posterior às mudanças do `Card`, do `Snackbar` e do perfil; o PR 876 não muda o iPhone, e as mudanças da DIV-2190 nos protótipos são de texto ou de estados fora destes casos |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-09 | validação inicial | C01 | — | E1 |
| V2 | 2026-12-11 | Tela `identidade-e-familia/Dependente` 2a7d5478→b95613b4; Componente `Field` d0756c9f→d52ff7b1 | C01 | — | E3 |
| V3 | 2026-12-13 | RN `RN-IDF-MEMBRO-004` novo; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→d93df143 | C01 | — | E5 |
| V4 | 2026-12-16 | Componente `Sheet` d93df143→3bc0c698 | C01 | — | E6 |
| V5 | 2026-12-17 | só web: Componente `NavigationRail` 4feab192→6018bfc4 | C01 | — | E7 |
| V6 | 2026-12-17 | só ios: Componente `NavigationRail` falta em and, ios | C01 | — | E8 |
| V7 | 2026-12-26 | só web: Tela `identidade-e-familia/Dependente` b95613b4→66bb3c7a; Componente `Card` b0220584→45548f54; Componente `NavigationRail` falta em and; Componente `Snackbar` 40edabe7→4043294f | C01 | — | E10 |
| V8 | 2026-12-26 | só and: Tela `identidade-e-familia/Dependente` falta em and, ios; Componente `Card` falta em and, ios; Componente `NavigationRail` falta em and; Componente `Snackbar` falta em and, ios | C01 | — | E11 |
| V9 | 2026-12-26 | só ios: Tela `identidade-e-familia/Dependente` falta em ios; Componente `Card` falta em ios; Componente `Snackbar` falta em ios | C01 | — | E12 |
| V10 | 2027-01-01 | Tela `identidade-e-familia/Dependente` 66bb3c7a→cc5e39ea | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E12 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
