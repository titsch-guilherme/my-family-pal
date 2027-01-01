---
id: VAL-RF-IDF-FAMILIA-008
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/historias-de-usuario]
afeta: [servico-identidade-familia, web-app, app-android, app-ios]
rf: RF-IDF-FAMILIA-008
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-IDF-FAMILIA-008 Sair da família (item no perfil, ao lado de "Excluir conta", `RF-IDF-AUTH-010`)

Requisito: [RF-IDF-FAMILIA-008](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/historias-de-usuario/README.md#rf-idf-familia-008--sair-da-família) · capacidade `gestao-de-familia` · matriz: [RF-IDF-FAMILIA-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-FAMILIA-008` | `298203522dc7bbca` | E2 |
| Cenário | `Membro sai` | `14c90cfba1b6ef15` | E2 |
| Cenário | `Último administrador com outros adultos (decidido em 2026-12-07, PQ-024)` | `91aeecc9f07352ac` | E2 |
| Cenário | `Único adulto ativo (decidido em 2026-12-08, PQ-029)` | `3563822e3a105126` | E2 |
| Cenário | `Dependente com conta vinculada (decidido em 2026-12-07, PQ-026)` | `c74b33971328973e` | E2 |
| RN | `RN-IDF-FAMILIA-001` | `531fe3d9482f843e` | E2 |
| RN | `RN-IDF-FAMILIA-009` | `308b6dfdbceb7d55` | E2 |
| RN | `RN-IDF-FAMILIA-011` | `0671181a6632a238` | E2 |
| Contrato | `codigo/contratos/family/commands/LeaveFamily.v1.json` | `fbc1f421ad05e4ad` | E2 |
| Contrato | `codigo/contratos/family/events/MemberLeft.v1.json` | `1879332691fb9709` | E2 |
| Tela | `identidade-e-familia/PerfilAdulto` | `7451d71a75d1abf1` | E12 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `45548f5420e11dbb` | E9 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E9 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E6 |
| Componente | `Sheet` | `3bc0c698c67722db` | E6 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |
| Fluxo | `identidade-e-familia/04-perfil-sair-e-excluir-conta` | `4bf12c461788c266` | E9 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-FAMILIA-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Membro sai | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-familia-008.test.ts` | Local (Vitest) | E3 | passou |
| C01 Membro sai | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-familia.test.tsx` | Local (Vitest) | E10 | passou |
| C01 Membro sai | web | integração (app inteiro com todos os módulos, servidor falso) | `codigo/apps/web-app/shell/tests/rf-idf-convite-013-nada-da-familia-anterior.test.tsx` | Local (Vitest) | E13 | passou |
| C01 Membro sai | web | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/01-identidade-e-familia/03-convites-entre-duas-contas.spec.mjs` | dev | E14 | passou |
| C01 Membro sai | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C01 Membro sai | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E11 | passou |
| C01 Membro sai | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseFlowTests.swift` | Local (swift test, macOS) | E11 | passou |
| C01 Membro sai | ios | unidade (memória do módulo) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/SignOutTests.swift` | Local (swift test, macOS) | E12 | passou |
| C01 Membro sai | ios | unidade (memória do módulo) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/AccountSwitchTests.swift` | Local (swift test, macOS) | E12 | passou |
| C02 Último administrador com outros adultos (decidido em 2026-12-07, PQ-024) | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-familia-008.test.ts` | Local (Vitest) | E3 | passou |
| C02 Último administrador com outros adultos (decidido em 2026-12-07, PQ-024) | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-familia.test.tsx` | Local (Vitest) | E10 | passou |
| C02 Último administrador com outros adultos (decidido em 2026-12-07, PQ-024) | web | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/01-identidade-e-familia/03-convites-entre-duas-contas.spec.mjs` | dev | E14 | passou |
| C02 Último administrador com outros adultos (decidido em 2026-12-07, PQ-024) | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C02 Último administrador com outros adultos (decidido em 2026-12-07, PQ-024) | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E11 | passou |
| C02 Último administrador com outros adultos (decidido em 2026-12-07, PQ-024) | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseFlowTests.swift` | Local (swift test, macOS) | E11 | passou |
| C03 Único adulto ativo (decidido em 2026-12-08, PQ-029) | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-familia-008.test.ts` | Local (Vitest) | E3 | passou |
| C03 Único adulto ativo (decidido em 2026-12-08, PQ-029) | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/family/tests/rf-idf-familia.test.tsx` | Local (Vitest) | E10 | passou |
| C03 Único adulto ativo (decidido em 2026-12-08, PQ-029) | web | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/01-identidade-e-familia/01-primeiro-acesso.spec.mjs` | dev | E14 | passou |
| C03 Único adulto ativo (decidido em 2026-12-08, PQ-029) | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C03 Único adulto ativo (decidido em 2026-12-08, PQ-029) | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseFlowTests.swift` | Local (swift test, macOS) | E11 | passou |
| C04 Dependente com conta vinculada (decidido em 2026-12-07, PQ-026) | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-familia-008.test.ts` | Local (Vitest) | E3 | passou |
| C04 Dependente com conta vinculada (decidido em 2026-12-07, PQ-026) | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/family/tests/rf-idf-familia.test.tsx` | Local (Vitest) | E10 | passou |
| C04 Dependente com conta vinculada (decidido em 2026-12-07, PQ-026) | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyScreenContentTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C04 Dependente com conta vinculada (decidido em 2026-12-07, PQ-026) | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E11 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E3 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E4 | 2026-12-17 | `879c7c6b8` | Local macOS: Vitest, swift test e capturas no simulador (iOS) | passou | PR dos casos do iPhone (branch `claude/project-thread-n2oaao`); iOS: core 86, família 187, conta 30 e 115 capturas; web: família 162, conta 19, web-auth 20, shell 80, ui-web 84 e teclado 16 |
| E5 | 2026-12-17 | `1b6c0ce78` | Local macOS: swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#281; iOS família 213. Cada caso somado aqui foi visto falhar com a regra quebrada no app |
| E6 | 2026-12-17 | `d2e20ea62` | Local macOS: Gradle JVM e Roborazzi (Android), Maestro no emulador Android contra dev | passou | PR do aviso a membro removido (branch `claude/project-thread-n2oaao`, DEC-619); Android 1.846 JVM, capturas de `perfil-proprio` e 4 jornadas Maestro do módulo 01 |
| E7 | 2026-12-18 | `cbdadb5db` | Local macOS: swift test e capturas no simulador (iOS), Gradle JVM, Roborazzi e Maestro no emulador Android contra dev, teclado do web no Playwright | passou | PR do aviso a membro removido (branch `claude/project-thread-vhlxng`, DEC-619), com a `main` de 2026-12-18 e o logo novo do PR 259; iOS família 216 e 115 capturas; Android 2.035 JVM e 4 jornadas Maestro do módulo 01 (a jornada 03 falhou uma vez esperando "Rui (você)" e passou na rodada seguinte, sem mudança); web teclado 16/16. No iOS, cada teste novo do C01 foi visto falhar com o aviso tirado do app |
| E8 | 2026-12-23 | `6fc314770` | Local macOS: Gradle JVM (Android) e swift test (iOS) | passou | a mesma execução da E9 do RF-IDF-AUTH-005, no [PR 463](https://github.com/titsch-guilherme/my-family-pal/pull/463): Android família 356; iOS família 232. É posterior à "Zona de perigo" do perfil, e desde então o protótipo só mudou de texto no README (r34, DEC-1662) |
| E9 | 2026-12-26 | `8c10e31dc` | Local Linux (nuvem): Vitest (web-app), teclado e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#813 (branch `claude/sair-da-familia-web`, DIV-2122); web: família 201, conta 24, shell 160, web-runtime 7 e teclado 16; 16 capturas do módulo, a menor em 96,7% do protótipo |
| E10 | 2026-12-26 | `ee67a33826` | Local Linux (nuvem): Vitest (web-app) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#879; web: conta 40, família 223, shell 212, web-auth 63 |
| E11 | 2026-12-26 | `c99950604` | Local (swift test, macOS) | passou | PR do cardápio no iPhone (branch `local/cardapio-729`, a abrir), sobre a main `59538cff1` e o PR dos alimentos: pacote `Family` 250 de 250. C01: quem sai deixa de ter no aparelho os dados da família |
| E12 | 2026-12-26 | `5499c440e` | Local (swift test, macOS) | passou | branch `local/saida-da-conta`, PR a abrir; quem sai da família e cria outra vê o Início e os treinos da nova (DIV-1998): Início 65 e Treinos 268. `SignOutCleanupTests` do app Mock ainda por rodar no simulador |
| E13 | 2027-01-01 | `a00392ccee` | Local Linux (nuvem): Vitest (web-app) e capturas no Chromium | passou | [PR 1180](https://github.com/titsch-guilherme/my-family-pal/pull/1180), DIV-2772; quem saiu por outro aparelho, ou foi removido, e cria outra família não vê nada da anterior; web: shell 251, família 240, conta 49 e os outros módulos sem falha; 25 capturas do módulo a partir de 99,8% do protótipo |
| E14 | 2027-01-01 | `62bfe86296` | dev (Playwright, Chromium na nuvem) | passou | [PR 1180](https://github.com/titsch-guilherme/my-family-pal/pull/1180), antes do merge: web-app inteiro desta branch servido na nuvem, com os serviços de dev publicados; jornada 01/01 e 01/03 na primeira tentativa, 12:31 UTC |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-11 | validação inicial | C01, C02, C03, C04 | — | E2 |
| V2 | 2026-12-13 | Tela `identidade-e-familia/PerfilAdulto` 232bcbdb→2efc7bd7; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→d93df143 | C01, C02, C03, C04 | — | E3 |
| V3 | 2026-12-17 | só ios, web: Tela `identidade-e-familia/PerfilAdulto` 2efc7bd7→cef4b6dc; Componente `NavigationRail` 4feab192→6018bfc4; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03, C04 | — | E4 |
| V4 | 2026-12-17 | só and: Tela `identidade-e-familia/PerfilAdulto` falta em and; Componente `NavigationRail` falta em and; Componente `Sheet` falta em and | C01, C02, C03, C04 | — | E6 |
| V5 | 2026-12-26 | só and, ios: Tela `identidade-e-familia/PerfilAdulto` cef4b6dc→9b3085db; Componente `Card` b0220584→45548f54; Componente `ListItem` novo; Fluxo `identidade-e-familia/04-perfil-sair-e-excluir-conta` 44ea7df8→4bf12c46 | C01, C02, C03, C04 | — | E8 |
| V6 | 2026-12-26 | só web: Tela `identidade-e-familia/PerfilAdulto` falta em web; Componente `Card` falta em web; Componente `ListItem` falta em web; Fluxo `identidade-e-familia/04-perfil-sair-e-excluir-conta` falta em web | C01, C02, C03, C04 | — | E9 |
| V7 | 2026-12-26 | só web: Tela `identidade-e-familia/PerfilAdulto` 9b3085db→28a209a2 | C01, C02, C03, C04 | — | E10 |
| V8 | 2026-12-26 | só and: Tela `identidade-e-familia/PerfilAdulto` falta em and, ios | — | C01: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram; C02: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram; C03: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram; C04: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram | E10 |
| V9 | 2026-12-26 | só ios: Tela `identidade-e-familia/PerfilAdulto` falta em ios | — | C01: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram; C02: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram; C03: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram; C04: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram | E10 |
| V10 | 2026-12-26 | Tela `identidade-e-familia/PerfilAdulto` 28a209a2→4274ed08 | — | C01: a DIV-2194 (7bcce1058f) só acrescentou ao protótipo a reautenticação de Excluir conta, com senha ou Google, e o aviso de recusa, e os estados de Sair da família não mudaram; C02: a DIV-2194 (7bcce1058f) só acrescentou ao protótipo a reautenticação de Excluir conta, com senha ou Google, e o aviso de recusa, e os estados de Sair da família não mudaram; C03: a DIV-2194 (7bcce1058f) só acrescentou ao protótipo a reautenticação de Excluir conta, com senha ou Google, e o aviso de recusa, e os estados de Sair da família não mudaram; C04: a DIV-2194 (7bcce1058f) só acrescentou ao protótipo a reautenticação de Excluir conta, com senha ou Google, e o aviso de recusa, e os estados de Sair da família não mudaram | E12 |
| V11 | 2027-01-01 | Tela `identidade-e-familia/PerfilAdulto` 4274ed08→7451d71a | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C04: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E12 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
