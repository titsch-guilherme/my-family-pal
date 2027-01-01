---
id: VAL-RF-IDF-FAMILIA-006
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/historias-de-usuario]
afeta: [servico-identidade-familia, web-app, app-android, app-ios]
rf: RF-IDF-FAMILIA-006
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-IDF-FAMILIA-006 Remover membro adulto

Requisito: [RF-IDF-FAMILIA-006](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/historias-de-usuario/README.md#rf-idf-familia-006--remover-membro-adulto) · capacidade `gestao-de-familia` · matriz: [RF-IDF-FAMILIA-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-FAMILIA-006` | `cec25e31a32edfc2` | E2 |
| Cenário | `Remover adulto ativo` | `df4c7a233937cfa7` | E2 |
| Cenário | `Não remove a si mesmo` | `57a21df468eb1fb6` | E2 |
| Cenário | `Remover administrador mantendo ao menos um (decidido em 2026-12-07, PQ-024)` | `f2f342e3b25b46ef` | E2 |
| Cenário | `Membro pendente` | `4e0c6f2d43cb80e0` | E2 |
| RN | `RN-IDF-FAMILIA-001` | `531fe3d9482f843e` | E2 |
| RN | `RN-IDF-FAMILIA-006` | `25968bf7bc9dde0d` | E3 |
| RN | `RN-IDF-FAMILIA-007` | `358f4b3baa26e9f3` | E2 |
| RN | `RN-IDF-FAMILIA-011` | `0671181a6632a238` | E2 |
| Contrato | `codigo/contratos/family/events/MemberRemoved.v1.json` | `c6c9f3e88a6daaef` | E2 |
| Contrato | `codigo/contratos/family/commands/RemoveMember.v1.json` | `4f1085ed8b7373c0` | E3 |
| Tela | `identidade-e-familia/PerfilAdulto` | `7451d71a75d1abf1` | E13 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `45548f5420e11dbb` | E11 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E11 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E6 |
| Componente | `Sheet` | `3bc0c698c67722db` | E6 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |
| Fluxo | `identidade-e-familia/04-perfil-sair-e-excluir-conta` | `4bf12c461788c266` | E11 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-FAMILIA-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Remover adulto ativo | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-familia-006.test.ts` | Local (Vitest) | E3 | passou |
| C01 Remover adulto ativo | id-fam | unidade (projeção + consulta em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-familia-006.test.ts` | Local (Vitest) | E6 | passou |
| C01 Remover adulto ativo | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-familia.test.tsx` | Local (Vitest) | E12 | passou |
| C01 Remover adulto ativo | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | Local (JVM, Gradle) | E10 | passou |
| C01 Remover adulto ativo | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E10 | passou |
| C01 Remover adulto ativo | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseFlowTests.swift` | Local (swift test, macOS) | E10 | passou |
| C01 Remover adulto ativo | ios | unidade (adaptador HTTP) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/HTTPFamilyGatewayTests.swift` | Local (swift test, macOS) | E10 | passou |
| C01 Remover adulto ativo | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/01-identidade-e-familia/03-convites-entre-duas-contas.spec.mjs` | dev | E12 | passou |
| C01 Remover adulto ativo | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/01-identidade-e-familia/03-convites-entre-duas-contas.yaml` | dev | E9 | passou |
| C01 Remover adulto ativo | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/01-identidade-e-familia/03-convites-com-aceite-pelo-web.yaml` | dev | E9 | passou |
| C01 Remover adulto ativo | ios | unidade (modelo + dados guardados no aparelho) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DataAndConnectionTests.swift` | Local (swift test, macOS) | E13 | passou |
| C02 Não remove a si mesmo | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-familia-006.test.ts` | Local (Vitest) | E3 | passou |
| C02 Não remove a si mesmo | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/family/tests/rf-idf-familia.test.tsx` | Local (Vitest) | E12 | passou |
| C02 Não remove a si mesmo | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyScreenContentTest.kt` | Local (JVM, Gradle) | E10 | passou |
| C02 Não remove a si mesmo | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E10 | passou |
| C03 Remover administrador mantendo ao menos um (decidido em 2026-12-07, PQ-024) | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-familia-006.test.ts` | Local (Vitest) | E3 | passou |
| C03 Remover administrador mantendo ao menos um (decidido em 2026-12-07, PQ-024) | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/family/tests/rf-idf-familia.test.tsx` | Local (Vitest) | E12 | passou |
| C03 Remover administrador mantendo ao menos um (decidido em 2026-12-07, PQ-024) | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyRulesScenariosTest.kt` | Local (JVM, Gradle) | E10 | passou |
| C03 Remover administrador mantendo ao menos um (decidido em 2026-12-07, PQ-024) | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E10 | passou |
| C03 Remover administrador mantendo ao menos um (decidido em 2026-12-07, PQ-024) | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseFlowTests.swift` | Local (swift test, macOS) | E10 | passou |
| C04 Membro pendente | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-familia-006.test.ts` | Local (Vitest) | E3 | passou |
| C04 Membro pendente | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/family/tests/rf-idf-familia.test.tsx` | Local (Vitest) | E12 | passou |
| C04 Membro pendente | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyScreenContentTest.kt` | Local (JVM, Gradle) | E10 | passou |
| C04 Membro pendente | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E10 | passou |
| C04 Membro pendente | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseFlowTests.swift` | Local (swift test, macOS) | E10 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E3 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E4 | 2026-12-17 | `1b6c0ce78` | Local macOS: swift test (iOS) | passou, com C01 em falta | PR titsch-guilherme/my-family-pal#281; iOS família 213. Cada caso somado aqui foi visto falhar com a regra quebrada no app. C01 não vale nos três apps: quem é removido por outro administrador não vê "Você não faz mais parte da família" (backlog, EP-26). No web e no Android isso foi lido no código, sem rodar testes |
| E5 | 2026-12-17 | `2d8cd1182` | Local macOS: Vitest, swift test e capturas no simulador (iOS) e no Playwright (web) | passou, com C01 em falta | PR titsch-guilherme/my-family-pal#281; iOS: família 213, conta 30 e 115 capturas (código de `edd68f184`, igual); web: família 162, conta 19, shell 131, web-auth 20 e ui-web 84, mais as capturas das telas do RF |
| E6 | 2026-12-17 | `d2e20ea62` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), Maestro no emulador Android contra dev | passou, com C01 do iOS em falta | PR do aviso a membro removido (branch `claude/project-thread-n2oaao`, DEC-619); serviço 170 command-side + 96 query-side, web família 168, conta 19, shell 131, ui-web 88, web-auth 20; Android 1.846 JVM e 4 jornadas Maestro do módulo 01. Cada teste novo do C01 foi visto falhar com o aviso tirado do app ou do serviço |
| E7 | 2026-12-18 | `cbdadb5db` | Local macOS: swift test e capturas no simulador (iOS), Gradle JVM, Roborazzi e Maestro no emulador Android contra dev, teclado do web no Playwright | passou | PR do aviso a membro removido (branch `claude/project-thread-vhlxng`, DEC-619), com a `main` de 2026-12-18 e o logo novo do PR 259; iOS família 216 e 115 capturas; Android 2.035 JVM e 4 jornadas Maestro do módulo 01 (a jornada 03 falhou uma vez esperando "Rui (você)" e passou na rodada seguinte, sem mudança); web teclado 16/16. No iOS, cada teste novo do C01 foi visto falhar com o aviso tirado do app |
| E8 | 2026-12-18 | `a6cf4341a` | Maestro no emulador Android e no simulador iOS contra dev, Playwright contra o web-app de dev | passou | PR das jornadas do aviso (branch `claude/aviso-removido-jornadas`), com o serviço do PR titsch-guilherme/my-family-pal#314 já em dev (deploy-dev de 9dc93aa4a); jornadas 03 do web, do Android e do iPhone conferem "Você não faz mais parte da família {nome}" na conta removida; web 4, Android 4 e iOS 4 jornadas do 01, nenhuma falhou |
| E9 | 2026-12-18 | `b0d0a908a` | Maestro no emulador Android e no simulador iOS contra dev, Playwright contra o web-app de dev | passou | Revisão do PR titsch-guilherme/my-family-pal#347: as jornadas 03 conferem também "Os dados pessoais de {nome} (metas, objetivos, progresso, treinos) deixam a família." e "As receitas que {nome} criou continuam na família." na folha de remoção, com a `main` de 2026-12-18; web 4, Android 4 e iOS 4 jornadas do 01, nenhuma falhou |
| E10 | 2026-12-23 | `6fc314770` | Local macOS: Gradle JVM (Android) e swift test (iOS) | passou | a mesma execução da E9 do RF-IDF-AUTH-005, no [PR 463](https://github.com/titsch-guilherme/my-family-pal/pull/463): Android família 356; iOS família 232. É posterior à "Zona de perigo" do perfil, e desde então o protótipo só mudou de texto no README (r34, DEC-1662) |
| E11 | 2026-12-26 | `8c10e31dc` | Local Linux (nuvem): Vitest (web-app), teclado e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#813 (branch `claude/sair-da-familia-web`, DIV-2122); web: família 201, conta 24, shell 160, web-runtime 7 e teclado 16; 16 capturas do módulo, a menor em 96,7% do protótipo |
| E12 | 2026-12-26 | `ee67a33826` | Local Linux (nuvem): Vitest (web-app) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#879; web: conta 40, família 223, shell 212, web-auth 63 |
| E13 | 2026-12-30 | `f8ff18c8c2` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1033; Família 267 testes; quem foi removido deixa de ver a família mesmo com a leitura da conta fora do ar (DIV-2490) |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-11 | validação inicial | C01, C02, C03, C04 | — | E2 |
| V2 | 2026-12-13 | RN `RN-IDF-FAMILIA-006` bc3896f4→25968bf7; Contrato `codigo/contratos/family/commands/RemoveMember.v1.json` 294d5a83→4f1085ed; Tela `identidade-e-familia/PerfilAdulto` 232bcbdb→2efc7bd7; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→d93df143 | C01, C02, C03, C04 | — | E3 |
| V3 | 2026-12-17 | só ios, web: Tela `identidade-e-familia/PerfilAdulto` 2efc7bd7→cef4b6dc; Componente `NavigationRail` 4feab192→6018bfc4; Componente `Sheet` d93df143→3bc0c698 | C02, C03, C04 | C01: já estava falho e segue assim (DEC-617). A confirmação foi reexecutada e passa, e a mudança das telas não mexe no aviso que falta a quem foi removido | E5 |
| V4 | 2026-12-17 | só and: Tela `identidade-e-familia/PerfilAdulto` falta em and; Componente `NavigationRail` falta em and; Componente `Sheet` falta em and | C01, C02, C03, C04 | — | E6 |
| V5 | 2026-12-26 | só and, ios: Tela `identidade-e-familia/PerfilAdulto` cef4b6dc→9b3085db; Componente `Card` b0220584→45548f54; Componente `ListItem` novo; Fluxo `identidade-e-familia/04-perfil-sair-e-excluir-conta` 44ea7df8→4bf12c46 | C02, C03, C04 | C01: os testes locais foram refeitos e passam nesta execução, e as jornadas contra dev continuam sendo as da E9, porque a mudança da tela (Zona de perigo e item Preferências) é no próprio perfil e a remoção acontece no perfil da outra pessoa | E10 |
| V6 | 2026-12-26 | só web: Tela `identidade-e-familia/PerfilAdulto` falta em web; Componente `Card` falta em web; Componente `ListItem` falta em web; Fluxo `identidade-e-familia/04-perfil-sair-e-excluir-conta` falta em web | C02, C03, C04 | C01: os testes locais foram refeitos e passam nesta execução, e as jornadas contra dev continuam sendo as da E9, porque a mudança da tela (Zona de perigo e item Preferências) é no próprio perfil e a remoção acontece no perfil da outra pessoa | E11 |
| V7 | 2026-12-26 | só web: Tela `identidade-e-familia/PerfilAdulto` 9b3085db→28a209a2 | C01, C02, C03, C04 | — | E12 |
| V8 | 2026-12-26 | só and: Tela `identidade-e-familia/PerfilAdulto` falta em and, ios | — | C01: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram; C02: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram; C03: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram; C04: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram | E12 |
| V9 | 2026-12-26 | só ios: Tela `identidade-e-familia/PerfilAdulto` falta em ios | — | C01: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram; C02: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram; C03: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram; C04: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram | E12 |
| V10 | 2026-12-30 | Tela `identidade-e-familia/PerfilAdulto` 28a209a2→4274ed08 | — | C01: a DIV-2194 só acrescentou ao protótipo a reautenticação de Excluir conta, no próprio perfil, e os estados deste cenário não mudaram; C02: a DIV-2194 só acrescentou ao protótipo a reautenticação de Excluir conta, no próprio perfil, e os estados deste cenário não mudaram; C03: a DIV-2194 só acrescentou ao protótipo a reautenticação de Excluir conta, no próprio perfil, e os estados deste cenário não mudaram; C04: a DIV-2194 só acrescentou ao protótipo a reautenticação de Excluir conta, no próprio perfil, e os estados deste cenário não mudaram | E13 |
| V11 | 2027-01-01 | Tela `identidade-e-familia/PerfilAdulto` 4274ed08→7451d71a | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C04: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E13 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

- **C01 (2026-12-17):** quem é removido por outro administrador chega a "Criar sua família" sem o aviso "Você não faz mais parte da família {nome}", nos três apps. Os testes citados provam a remoção e a confirmação, não o aviso; por isso o resultado é `falhou`. Conserto no backlog, EP-26.
- **C01, aviso (2026-12-17, DEC-619):** `GetMyContext` passa a trazer `removedFromFamilyName` para quem foi removido e ainda não está em outra família, e os apps mostram o aviso com esse nome ao abrir e na próxima ação recusada. Provado no serviço, no web e no Android (E6), no iOS (E7) e nas jornadas E2E dos três apps contra dev (E8), que conferem também os outros dois itens da folha de remoção (E9).
