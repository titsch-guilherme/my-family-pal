---
id: VAL-RF-IDF-CONVITE-001
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario]
afeta: [web-app, app-android, app-ios]
rf: RF-IDF-CONVITE-001
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-IDF-CONVITE-001 Adicionar membro: nome e "É dependente" (com aviso ao marcar, `RF-IDF-MEMBRO-001`)

Requisito: [RF-IDF-CONVITE-001](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-001--adicionar-membro-nome-e-é-dependente) · capacidade `convites` · matriz: [RF-IDF-CONVITE-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-CONVITE-001` | `061f4efe936c506e` | E3 |
| Cenário | `Formulário de adicionar membro` | `815f03945723ccf3` | E2 |
| Cenário | `Botão principal para adulto` | `cc8161597ef383cc` | E2 |
| Cenário | `Botão principal para dependente` | `1e01be7b0fca3f6a` | E2 |
| Cenário | `Aviso ao marcar "É dependente" (proposto, decidido em 2026-12-07, PQ-051)` | `802894842d78bfa8` | E2 |
| Cenário | `Nome obrigatório` | `4fc2a9ab46bb7365` | E2 |
| Cenário | `Membro adiciona só dependente (revisto em 2026-12-13, DIV-015)` | `ac15159b7467d49b` | E3 |
| RN | `RN-IDF-CONVITE-001` | `da77a896575af413` | E3 |
| RN | `RN-IDF-CONVITE-002` | `34749cc2e5d9d04e` | E2 |
| RN | `RN-IDF-CONVITE-003` | `4d55e34b38dfcebe` | E2 |
| Contrato | `codigo/contratos/family/commands/AddDependent.v1.json` | `4798891ebf8fb207` | E3 |
| Contrato | `codigo/contratos/family/commands/CreateInvite.v1.json` | `d0743132c43a4cd1` | E2 |
| Tela | `identidade-e-familia/Convite` | `9d1f520a7cb87328` | E9 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E4 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E9 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E2 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |
| Fluxo | `identidade-e-familia/02-adicionar-membro-e-convidar` | `e301676c803ad211` | E9 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-CONVITE-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Formulário de adicionar membro | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-convite.test.tsx` | Local (Vitest) | E8 | passou |
| C01 Formulário de adicionar membro | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle) | E9 | passou |
| C01 Formulário de adicionar membro | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E6 | passou |
| C01 Formulário de adicionar membro | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseScreenTests.swift` | Local (swift test, macOS) | E7 | passou |
| C02 Botão principal para adulto | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-convite.test.tsx` | Local (Vitest) | E8 | passou |
| C02 Botão principal para adulto | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle) | E9 | passou |
| C02 Botão principal para adulto | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E6 | passou |
| C02 Botão principal para adulto | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseScreenTests.swift` | Local (swift test, macOS) | E7 | passou |
| C03 Botão principal para dependente | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/family/tests/rf-idf-convite.test.tsx` | Local (Vitest) | E8 | passou |
| C03 Botão principal para dependente | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle) | E9 | passou |
| C03 Botão principal para dependente | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E6 | passou |
| C03 Botão principal para dependente | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseScreenTests.swift` | Local (swift test, macOS) | E7 | passou |
| C04 Aviso ao marcar "É dependente" (proposto, decidido em 2026-12-07, PQ-051) | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/family/tests/rf-idf-convite.test.tsx` | Local (Vitest) | E8 | passou |
| C04 Aviso ao marcar "É dependente" (proposto, decidido em 2026-12-07, PQ-051) | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyScreenContentTest.kt` | Local (JVM, Gradle) | E9 | passou |
| C04 Aviso ao marcar "É dependente" (proposto, decidido em 2026-12-07, PQ-051) | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E6 | passou |
| C04 Aviso ao marcar "É dependente" (proposto, decidido em 2026-12-07, PQ-051) | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseScreenTests.swift` | Local (swift test, macOS) | E7 | passou |
| C05 Nome obrigatório | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-convite.test.tsx` | Local (Vitest) | E8 | passou |
| C05 Nome obrigatório | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle) | E9 | passou |
| C05 Nome obrigatório | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E6 | passou |
| C05 Nome obrigatório | ios | mockado (tela com ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseScreenTests.swift` | Local (swift test, macOS) | E6 | passou |
| C07 Membro adiciona só dependente (revisto em 2026-12-13, DIV-015) | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/family/tests/rf-idf-membro.test.tsx` | Local (Vitest) | E8 | passou |
| C07 Membro adiciona só dependente (revisto em 2026-12-13, DIV-015) | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyScreenContentTest.kt` | Local (JVM, Gradle) | E9 | passou |
| C07 Membro adiciona só dependente (revisto em 2026-12-13, DIV-015) | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E6 | passou |
| C07 Membro adiciona só dependente (revisto em 2026-12-13, DIV-015) | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseFlowTests.swift` | Local (swift test, macOS) | E7 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E3 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E4 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest, swift test e JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#256; suítes inteiras de and, ios, web, depois da mudança do Sheet e do ActionDock |
| E5 | 2026-12-17 | `6d8a8ccd9` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#256; web: família 158, conta 19 e shell 80 testes; NavigationRail da r15 |
| E6 | 2026-12-17 | `879c7c6b8` | Local macOS: Vitest, swift test e capturas no simulador (iOS) | passou | PR dos casos do iPhone (branch `claude/project-thread-n2oaao`); iOS: core 86, família 187, conta 30 e 115 capturas; web: família 162, conta 19, web-auth 20, shell 80, ui-web 84 e teclado 16 |
| E7 | 2026-12-17 | `1b6c0ce78` | Local macOS: swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#281; iOS família 213. Cada caso somado aqui foi visto falhar com a regra quebrada no app |
| E8 | 2026-12-26 | `a11a3969d` | Local Linux (nuvem): Vitest (web-app) e capturas no Chromium | passou | PR da branch `claude/project-thread-ir8laz` (DIV-2190, DIV-2191 e DIV-2192); web: conta 24, família 217, shell 162; capturas do módulo a partir de 95% do protótipo |
| E9 | 2026-12-26 | `59538cff1` | CI `ci-app-android` (JVM, app inteiro) | passou | [execução 51957471283](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51957471283), na `main` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-11 | validação inicial | C01, C02, C03, C04, C05, C06 | — | E2 |
| V2 | 2026-12-13 | RF `RF-IDF-CONVITE-001` 604ce60b→061f4efe; Cenário `Membro adiciona só dependente (revisto em 2026-12-13, DIV-015)` novo; Cenário `Membro sem permissão` retirado; RN `RN-IDF-CONVITE-001` 33d4f34c→da77a896; Contrato `codigo/contratos/family/commands/AddDependent.v1.json` ec0b850e→4798891e; Tela `identidade-e-familia/Convite` 234aa23a→fdbc3a88; Componente `NavigationRail` 1ef68b25→4feab192; Fluxo `identidade-e-familia/02-adicionar-membro-e-convidar` 85039378→4c52b2b7 | C01, C02, C03, C04, C05, C07 | — | E3 |
| V3 | 2026-12-16 | Componente `ActionDock` 8b6041c4→d67f7589 | C01, C02, C03, C04, C05, C07 | — | E4 |
| V4 | 2026-12-17 | só web: Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03, C04, C05, C07 | — | E5 |
| V5 | 2026-12-17 | só ios: Componente `NavigationRail` falta em and, ios | C01, C02, C03, C04, C05, C07 | — | E6 |
| V6 | 2026-12-26 | só web: Componente `NavigationRail` falta em and; Fluxo `identidade-e-familia/02-adicionar-membro-e-convidar` 4c52b2b7→e301676c | C01, C02, C03, C04, C05, C07 | — | E8 |
| V7 | 2026-12-26 | só and: Componente `NavigationRail` falta em and; Fluxo `identidade-e-familia/02-adicionar-membro-e-convidar` falta em and, ios | C01, C02, C03, C04, C05, C07 | — | E9 |
| V8 | 2026-12-26 | só ios: Fluxo `identidade-e-familia/02-adicionar-membro-e-convidar` falta em ios | — | C01: só texto, a r34 do 01 (DEC-1662) mudou no fluxo a linha do perfil do dependente, e adicionar membro não mudou; C02: só texto, a r34 do 01 (DEC-1662) mudou no fluxo a linha do perfil do dependente, e adicionar membro não mudou; C03: só texto, a r34 do 01 (DEC-1662) mudou no fluxo a linha do perfil do dependente, e adicionar membro não mudou; C04: só texto, a r34 do 01 (DEC-1662) mudou no fluxo a linha do perfil do dependente, e adicionar membro não mudou; C05: só texto, a r34 do 01 (DEC-1662) mudou no fluxo a linha do perfil do dependente, e adicionar membro não mudou; C07: só texto, a r34 do 01 (DEC-1662) mudou no fluxo a linha do perfil do dependente, e adicionar membro não mudou | E9 |
| V9 | 2027-01-01 | Tela `identidade-e-familia/Convite` fdbc3a88→9d1f520a | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C04: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C05: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C07: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E9 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|
| C06 Membro sem permissão | 2026-12-13 | V2 | E3 | passou |

## 6. Desvios e observações

Nenhum.
