---
id: VAL-RF-IDF-MEMBRO-004
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario]
afeta: [servico-identidade-familia, app-android, app-ios]
rf: RF-IDF-MEMBRO-004
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-17
---

# Validação — RF-IDF-MEMBRO-004 Conta Google opcional do dependente

Requisito: [RF-IDF-MEMBRO-004](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-004--conta-google-opcional-do-dependente) · capacidade `cadastro-de-membros` · matriz: [RF-IDF-MEMBRO-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-IDF-MEMBRO-004` | `bc474c5616fc13a2` | E2 | — |
| Cenário | `Perfil sem conta` | `115dc099d571a29f` | E2 | — |
| Cenário | `Vínculo pendente` | `ef8bc59895fa8147` | E2 | — |
| Cenário | `Conta vinculada` | `dfaaff63dfdaa1bc` | E2 | — |
| RN | `RN-IDF-MEMBRO-005` | `5d7b906bb180b129` | E2 | — |
| Contrato | `codigo/contratos/family/events/AccountLinkedToMember.v1.json` | `3738b24f5a6c202f` | E2 | — |
| Contrato | `codigo/contratos/family/commands/CreateAccountLinkInvite.v1.json` | `7e416898023d46e3` | E6 | and, id-fam |
| Tela | `identidade-e-familia/Dependente` | `b95613b41e591c9c` | E2 | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `Card` | `b02205848c0fef54` | E2 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E2 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E6 | and |
| Componente | `Sheet` | `3bc0c698c67722db` | E4 | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | E2 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 | — |
| Fluxo | `identidade-e-familia/02-adicionar-membro-e-convidar` | `4c52b2b7b395e6e6` | E3 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-MEMBRO-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Perfil sem conta | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-004.test.ts` | Local (Vitest) | E4 | passou |
| C01 Perfil sem conta | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyScreenContentTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C01 Perfil sem conta | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E6 | passou |
| C02 Vínculo pendente | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-004.test.ts` | Local (Vitest) | E4 | passou |
| C02 Vínculo pendente | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyScreenContentTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C02 Vínculo pendente | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E6 | passou |
| C02 Vínculo pendente | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseFlowTests.swift` | Local (swift test, macOS) | E6 | passou |
| C03 Conta vinculada | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-004.test.ts` | Local (Vitest) | E4 | passou |
| C03 Conta vinculada | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyScreenContentTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C03 Conta vinculada | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E6 | passou |
| C03 Conta vinculada | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseFlowTests.swift` | Local (swift test, macOS) | E6 | passou |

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

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-11 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-13 | Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→d93df143; Fluxo `identidade-e-familia/02-adicionar-membro-e-convidar` 85039378→4c52b2b7 | C01, C02, C03 | — | E3 |
| V3 | 2026-12-16 | Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03 | — | E4 |
| V4 | 2026-12-17 | só ios: Contrato `codigo/contratos/family/commands/CreateAccountLinkInvite.v1.json` 7ce05833→7e416898; Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03 | — | E6 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
