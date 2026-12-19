---
id: VAL-RF-IDF-CONVITE-002
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario]
afeta: [servico-identidade-familia, app-android, app-ios]
rf: RF-IDF-CONVITE-002
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-18
---

# Validação — RF-IDF-CONVITE-002 Compartilhar convite pela folha nativa

Requisito: [RF-IDF-CONVITE-002](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-002--compartilhar-convite-pela-folha-nativa) · capacidade `convites` · matriz: [RF-IDF-CONVITE-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-CONVITE-002` | `db894629ccfdd193` | E2 |
| Cenário | `Abrir a folha de compartilhamento` | `6d68b4e32b5a3ff2` | E2 |
| Cenário | `O app não escolhe canal` | `74e9c57fa6f213c2` | E2 |
| Cenário | `Falha ao criar o convite` | `fcd70856f79d2997` | E2 |
| RN | `RN-IDF-CONVITE-004` | `81931f5f10babfea` | E2 |
| RN | `RN-IDF-CONVITE-005` | `f731c2078bb1d55e` | E2 |
| RN | `RN-IDF-CONVITE-006` | `731fdeb4cbf85be1` | E2 |
| Contrato | `codigo/contratos/family/commands/CreateInvite.v1.json` | `d0743132c43a4cd1` | E2 |
| Contrato | `codigo/contratos/family/events/InviteCreated.v1.json` | `df66881664bfc5c7` | E2 |
| Tela | `identidade-e-familia/Compartilhar` | `e72db56ee8751372` | E2 |
| Tela | `identidade-e-familia/Convite` | `fdbc3a887738c487` | E3 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E4 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E7 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E2 |
| Componente | `Sheet` | `3bc0c698c67722db` | E4 |
| Componente | `Snackbar` | `40edabe787a2d1cc` | E2 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |
| Fluxo | `identidade-e-familia/02-adicionar-membro-e-convidar` | `4c52b2b7b395e6e6` | E3 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-CONVITE-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Abrir a folha de compartilhamento | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-002.test.ts` | Local (Vitest) | E4 | passou |
| C01 Abrir a folha de compartilhamento | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C01 Abrir a folha de compartilhamento | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E7 | passou |
| C01 Abrir a folha de compartilhamento | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseFlowTests.swift` | Local (swift test, macOS) | E7 | passou |
| C02 O app não escolhe canal | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-002.test.ts` | Local (Vitest) | E4 | passou |
| C02 O app não escolhe canal | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyScreenContentTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C02 O app não escolhe canal | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E7 | passou |
| C03 Falha ao criar o convite | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-002.test.ts` | Local (Vitest) | E4 | passou |
| C03 Falha ao criar o convite | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyRulesScenariosTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C03 Falha ao criar o convite | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E7 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E3 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E4 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest, swift test e JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#256; suítes inteiras de and, id-fam, ios, depois da mudança do Sheet e do ActionDock |
| E5 | 2026-12-17 | `1b6c0ce78` | Local macOS: swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#281; iOS família 213. Cada caso somado aqui foi visto falhar com a regra quebrada no app |
| E6 | 2026-12-17 | `2d8cd1182` | Local macOS: swift test e capturas no simulador (iOS) | passou | PR titsch-guilherme/my-family-pal#281; iOS: família 213, conta 30 e 115 capturas (código de `edd68f184`, igual) |
| E7 | 2026-12-18 | `89718c03c` | Local macOS: Gradle JVM e Roborazzi (Android), swift test e capturas no simulador (iOS), Vitest (web), Maestro no emulador Android e no simulador iOS contra dev | passou | PR da DEC-721 (branch `claude/convite-nome-familia`): a mensagem da folha traz o nome da família; Android 2.052 JVM e 148 capturas, iOS família 216 e 115 capturas, web família 168, shell 131 e ui-web 88, teclado 16; Maestro do 01 com 4 jornadas no Android e 4 no iPhone, nenhuma falhou |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-11 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-13 | Tela `identidade-e-familia/Convite` 234aa23a→fdbc3a88; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→d93df143; Fluxo `identidade-e-familia/02-adicionar-membro-e-convidar` 85039378→4c52b2b7 | C01, C02, C03 | — | E3 |
| V3 | 2026-12-16 | Componente `ActionDock` 8b6041c4→d67f7589; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03 | — | E4 |
| V4 | 2026-12-17 | só ios: Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03 | — | E6 |
| V5 | 2026-12-18 | só and: Componente `NavigationRail` falta em and | C01, C02, C03 | — | E7 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

- **C01 no iOS (2026-12-17):** o cenário pede o nome da família na mensagem. O texto aprovado no catálogo tem só quem convida e o link, e o app segue o catálogo. A diferença vai para a próxima rodada de decisões.
- **C02 no iOS (2026-12-17):** o teste prova a mensagem entregue à folha do sistema e que o app não envia nada. A lista de destinos é do sistema: aparece só na captura `compartilhar-convite`.
