---
id: VAL-RF-IDF-CONVITE-006
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario]
afeta: [web-app, app-android, app-ios]
rf: RF-IDF-CONVITE-006
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-18
---

# Validação — RF-IDF-CONVITE-006 Compartilhar de novo um convite pendente

Requisito: [RF-IDF-CONVITE-006](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-006--compartilhar-de-novo-um-convite-pendente) · capacidade `convites` · matriz: [RF-IDF-CONVITE-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-CONVITE-006` | `acfb83277fa4d330` | E1 |
| Cenário | `Reenviar convite válido` | `7ef79e6ad488181f` | E1 |
| RN | `RN-IDF-CONVITE-009` | `cc3fe8a0a3f44935` | E1 |
| RN | `RN-IDF-CONVITE-010` | `76dd43ee80787420` | E1 |
| Contrato | `codigo/contratos/family/queries/GetInviteShareLink.v1.json` | `99c598ec92ccbf07` | E1 |
| Tela | `identidade-e-familia/MembroPendente` | `21453ae31220c328` | E4 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E7 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `Card` | `45548f5420e11dbb` | E11 |
| Componente | `Field` | `d52ff7b13a7cc200` | E4 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E11 |
| Componente | `Sheet` | `3bc0c698c67722db` | E7 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |
| Fluxo | `identidade-e-familia/02-adicionar-membro-e-convidar` | `4c52b2b7b395e6e6` | E6 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-CONVITE-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Reenviar convite válido | id-fam | integração (command + projetor + query, memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-convite-006.test.ts` | Local (Vitest) | E7 | passou |
| C01 Reenviar convite válido | id-fam | unidade (handlers + cifra local) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-006.test.ts` | Local (Vitest) | E7 | passou |
| C01 Reenviar convite válido | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-convite.test.tsx` | Local (Vitest) | E11 | passou |
| C01 Reenviar convite válido | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (Gradle JVM) | E11 | passou |
| C01 Reenviar convite válido | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E11 | passou |
| C01 Reenviar convite válido | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseFlowTests.swift` | Local (swift test, macOS) | E11 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-09 | `8312919` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR. Link recuperado pelo serviço (`QRY-GetInviteShareLink`, ADR-0041) |
| E3 | 2026-12-11 | `fc6e0e7` | Local macOS: Gradle JVM e Roborazzi (Android), Maestro no emulador Android (API 37) | passou | branch `claude/project-thread-mt46xf` (e `claude/project-thread-cp0i4n`); ainda sem CI nem PR, anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` (relatório publicado localmente). Gradle JVM 205 passou / 0 falhou / 0 pulou, Maestro 22 passou / 0 falhou / 0 pulou; capturas nativas comparadas aos protótipos (auditoria de desenvolvimento do módulo 01). Só a parte Android: web, iOS e serviço ainda não reexecutados nesta rodada |
| E4 | 2026-12-11 | `19af37aa` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Serviço 126 passou (89 command-side, 37 query-side); web-app 132 passou (family 45, account 12, shell 47, ui-web 28); Android Gradle JVM 215 e Maestro 22 passou; iOS core 17, family 38, account 17, snapshots 15 e Maestro 22 passou; nenhum falhou. Revalida as telas aprovadas na r06/r07 (`Field`, Dependente, MembroPendente, AceitarConvite, Compartilhar, Familia/FamiliaAdaptativa, PerfilAdulto, Login) |
| E5 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E6 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E7 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest, swift test e JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#256; suítes inteiras de and, id-fam, ios, web, depois da mudança do Sheet e do ActionDock |
| E8 | 2026-12-17 | `6d8a8ccd9` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#256; web: família 158, conta 19 e shell 80 testes; NavigationRail da r15 |
| E9 | 2026-12-17 | `1b6c0ce78` | Local macOS: swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#281; iOS família 213. Cada caso somado aqui foi visto falhar com a regra quebrada no app |
| E10 | 2026-12-17 | `2d8cd1182` | Local macOS: swift test e capturas no simulador (iOS) | passou | PR titsch-guilherme/my-family-pal#281; iOS: família 213, conta 30 e 115 capturas (código de `edd68f184`, igual) |
| E11 | 2026-12-18 | `89718c03c` | Local macOS: Gradle JVM e Roborazzi (Android), swift test e capturas no simulador (iOS), Vitest (web), Maestro no emulador Android e no simulador iOS contra dev | passou | PR da DEC-721 (branch `claude/convite-nome-familia`): a mensagem da folha traz o nome da família; Android 2.052 JVM e 148 capturas, iOS família 216 e 115 capturas, web família 168, shell 131 e ui-web 88, teclado 16; Maestro do 01 com 4 jornadas no Android e 4 no iPhone, nenhuma falhou |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-09 | validação inicial | C01 | — | E1 |
| V2 | 2026-12-11 | Tela `identidade-e-familia/MembroPendente` 84b2d0ce→21453ae3; Componente `Field` d0756c9f→d52ff7b1 | C01 | — | E4 |
| V3 | 2026-12-13 | Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→d93df143; Fluxo `identidade-e-familia/02-adicionar-membro-e-convidar` 85039378→4c52b2b7 | C01 | — | E6 |
| V4 | 2026-12-16 | Componente `ActionDock` 8b6041c4→d67f7589; Componente `Sheet` d93df143→3bc0c698 | C01 | — | E7 |
| V5 | 2026-12-17 | só web: Componente `NavigationRail` 4feab192→6018bfc4 | C01 | — | E8 |
| V6 | 2026-12-17 | só ios: Componente `NavigationRail` falta em and, ios | C01 | — | E10 |
| V7 | 2026-12-18 | só and, ios, web: Componente `Card` b0220584→45548f54; Componente `NavigationRail` falta em and | C01 | — | E11 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

- Em AWS, a cifra usa a chave KMS do serviço (ADR-0041); os testes usam o adaptador local AES-GCM. A chave e as permissões entram com a infra do serviço (`codigo/infra` ainda vazio).
