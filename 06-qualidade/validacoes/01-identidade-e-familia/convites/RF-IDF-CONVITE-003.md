---
id: VAL-RF-IDF-CONVITE-003
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario]
afeta: [servico-identidade-familia, web-app, app-android, app-ios]
rf: RF-IDF-CONVITE-003
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-17
---

# Validação — RF-IDF-CONVITE-003 Membro pendente após compartilhar

Requisito: [RF-IDF-CONVITE-003](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-003--membro-pendente-após-compartilhar) · capacidade `convites` · matriz: [RF-IDF-CONVITE-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-IDF-CONVITE-003` | `42e94672eae2ae16` | E2 | — |
| Cenário | `Membro pendente aparece na lista` | `85fd0cebaab88d7f` | E2 | — |
| Cenário | `Folha de compartilhamento fechada sem enviar` | `04b0cfe52752cc0b` | E2 | — |
| RN | `RN-IDF-CONVITE-004` | `81931f5f10babfea` | E2 | — |
| Contrato | `codigo/contratos/family/queries/ListFamilyMembers.v1.json` | `0f942220e7b67379` | E2 | — |
| Contrato | `codigo/contratos/family/queries/ListPendingInvites.v1.json` | `6aa6900c4ade182c` | E9 | and, id-fam |
| Tela | `identidade-e-familia/Familia` | `c992c05b7a94ade2` | E6 | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E7 | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E2 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E9 | and |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E2 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E7 | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | E2 | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 | — |
| Fluxo | `identidade-e-familia/02-adicionar-membro-e-convidar` | `4c52b2b7b395e6e6` | E3 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-CONVITE-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Membro pendente aparece na lista | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-convite-003.test.ts` | Local (Vitest) | E7 | passou |
| C01 Membro pendente aparece na lista | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-convite.test.tsx` | Local (Vitest) | E9 | passou |
| C01 Membro pendente aparece na lista | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C01 Membro pendente aparece na lista | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E9 | passou |
| C01 Membro pendente aparece na lista | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseScreenTests.swift` | Local (swift test, macOS) | E10 | passou |
| C02 Folha de compartilhamento fechada sem enviar | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-convite-003.test.ts` | Local (Vitest) | E7 | passou |
| C02 Folha de compartilhamento fechada sem enviar | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/family/tests/rf-idf-convite.test.tsx` | Local (Vitest) | E9 | passou |
| C02 Folha de compartilhamento fechada sem enviar | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyRulesScenariosTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C02 Folha de compartilhamento fechada sem enviar | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E9 | passou |
| C02 Folha de compartilhamento fechada sem enviar | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseFlowTests.swift` | Local (swift test, macOS) | E10 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E3 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E4 | 2026-12-13 | `3887349d` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#79 (branch `claude/project-thread-28t4jm`; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`; protótipos Familia e FamiliaAdaptativa reaprovados na rodada r14 e código das três plataformas alinhado); serviço 94+42, web-app 17+93+61+49, landing 162, Android 714 JVM + 22 Maestro, iOS 57+88+23 + 100 snapshots + 22 Maestro; todas passaram. |
| E5 | 2026-12-13 | `279e4141` | Local macOS: Vitest (serviço command-side 94 e query-side 44; web-app family 121, account 17, shell 65, ui-web 49), Gradle JVM e Roborazzi (Android), swift test (iOS core 57, family 116, account 23) e snapshots (106); capturas do módulo refeitas no web, Android e iOS | passou | PR titsch-guilherme/my-family-pal#94 |
| E6 | 2026-12-14 | `1cef4d23` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#114: suítes web e serviço do módulo 01 depois da rodada r21 do protótipo (Família carregando): web-app family 127, account 17, shell 71, ui-web 49, web-auth 19, landing 163, command-side 107, query-side 58; suítes nativas reexecutadas na recaptura |
| E7 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest, swift test e JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#256; suítes inteiras de and, id-fam, ios, web, depois da mudança do Sheet e do ActionDock |
| E8 | 2026-12-17 | `6d8a8ccd9` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#256; web: família 158, conta 19 e shell 80 testes; NavigationRail da r15 |
| E9 | 2026-12-17 | `879c7c6b8` | Local macOS: Vitest, swift test e capturas no simulador (iOS) | passou | PR dos casos do iPhone (branch `claude/project-thread-n2oaao`); iOS: core 86, família 187, conta 30 e 115 capturas; web: família 162, conta 19, web-auth 20, shell 80, ui-web 84 e teclado 16 |
| E10 | 2026-12-17 | `1b6c0ce78` | Local macOS: swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#281; iOS família 213. Cada caso somado aqui foi visto falhar com a regra quebrada no app |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-11 | validação inicial | C01, C02 | — | E2 |
| V2 | 2026-12-13 | Contrato `codigo/contratos/family/queries/ListPendingInvites.v1.json` 89ce610b→f70e0f03; Tela `identidade-e-familia/Familia` 15eae810→1c3c3b7d; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→d93df143; Fluxo `identidade-e-familia/02-adicionar-membro-e-convidar` 85039378→4c52b2b7 | C01, C02 | — | E3 |
| V3 | 2026-12-13 | Tela `identidade-e-familia/Familia` 1c3c3b7d→3c8fe091 | C01, C02 | — | E4 |
| V4 | 2026-12-13 | Tela `identidade-e-familia/Familia` 3c8fe091→461fe61e | C01, C02 | — | E5 |
| V5 | 2026-12-13 | Tela `identidade-e-familia/Familia` 461fe61e→c992c05b | C01, C02 | — | E6 |
| V6 | 2026-12-16 | Componente `ActionDock` 8b6041c4→d67f7589; Componente `Sheet` d93df143→3bc0c698 | C01, C02 | — | E7 |
| V7 | 2026-12-17 | só web: Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02 | — | E8 |
| V8 | 2026-12-17 | só ios, web: Contrato `codigo/contratos/family/queries/ListPendingInvites.v1.json` f70e0f03→6aa6900c; Componente `NavigationRail` falta em and, ios | C01, C02 | — | E9 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
