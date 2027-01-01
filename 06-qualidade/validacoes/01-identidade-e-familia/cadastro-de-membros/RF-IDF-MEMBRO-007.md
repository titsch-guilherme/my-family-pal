---
id: VAL-RF-IDF-MEMBRO-007
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario]
afeta: [servico-identidade-familia, web-app, app-android, app-ios]
rf: RF-IDF-MEMBRO-007
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-IDF-MEMBRO-007 Converter perfil de dependente em adulto

Requisito: [RF-IDF-MEMBRO-007](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-007--converter-perfil-de-dependente-em-adulto-decidido-em-2026-12-08-pq-027) · capacidade `cadastro-de-membros` · matriz: [RF-IDF-MEMBRO-007](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-MEMBRO-007` | `3a7b662355befde7` | E2 |
| Cenário | `Converter com conta vinculada` | `11a4bbcbc0c592c5` | E2 |
| Cenário | `Sem conta vinculada` | `18d3f7d610abd996` | E2 |
| Cenário | `Sem transição automática` | `73f15d4359bcd9cf` | E2 |
| RN | `RN-IDF-MEMBRO-004` | `e4bc9b62279472a6` | E3 |
| RN | `RN-IDF-MEMBRO-009` | `d8bdbecf0e9278a6` | E3 |
| Contrato | `codigo/contratos/family/commands/ConvertDependentToAdult.v1.json` | `18010f9fbbf3bff4` | E2 |
| Contrato | `codigo/contratos/family/events/DependentConvertedToAdult.v1.json` | `96852365dfd44859` | E2 |
| Tela | `identidade-e-familia/Dependente` | `cc5e39ea3f6f14ba` | E10 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `45548f5420e11dbb` | E10 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E9 |
| Componente | `Sheet` | `3bc0c698c67722db` | E4 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E10 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-MEMBRO-007` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Converter com conta vinculada | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-007.test.ts` | Local (Vitest) | E4 | passou |
| C01 Converter com conta vinculada | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-membro.test.tsx` | Local (Vitest) | E8 | passou |
| C01 Converter com conta vinculada | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | Local (JVM, Gradle) | E9 | passou |
| C01 Converter com conta vinculada | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E10 | passou |
| C01 Converter com conta vinculada | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseFlowTests.swift` | Local (swift test, macOS) | E10 | passou |
| C02 Sem conta vinculada | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-007.test.ts` | Local (Vitest) | E4 | passou |
| C02 Sem conta vinculada | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-membro.test.tsx` | Local (Vitest) | E8 | passou |
| C02 Sem conta vinculada | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | Local (JVM, Gradle) | E9 | passou |
| C02 Sem conta vinculada | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E10 | passou |
| C03 Sem transição automática | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-007.test.ts` | Local (Vitest) | E4 | passou |
| C03 Sem transição automática | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/family/tests/rf-idf-membro.test.tsx` | Local (Vitest) | E8 | passou |
| C03 Sem transição automática | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyRulesScenariosTest.kt` | Local (JVM, Gradle) | E9 | passou |
| C03 Sem transição automática | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E10 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E3 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E4 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest, swift test e JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#256; suítes inteiras de and, id-fam, ios, web, depois da mudança do Sheet e do ActionDock |
| E5 | 2026-12-17 | `6d8a8ccd9` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#256; web: família 158, conta 19 e shell 80 testes; NavigationRail da r15 |
| E6 | 2026-12-17 | `879c7c6b8` | Local macOS: Vitest, swift test e capturas no simulador (iOS) | passou | PR dos casos do iPhone (branch `claude/project-thread-n2oaao`); iOS: core 86, família 187, conta 30 e 115 capturas; web: família 162, conta 19, web-auth 20, shell 80, ui-web 84 e teclado 16 |
| E7 | 2026-12-17 | `1b6c0ce78` | Local macOS: swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#281; iOS família 213. Cada caso somado aqui foi visto falhar com a regra quebrada no app |
| E8 | 2026-12-26 | `118ea2497` | Local Linux (nuvem): Vitest (web-app) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#876 (DIV-2190, DIV-2191 e DIV-2192); web: conta 25, família 217, shell 164; capturas do módulo a partir de 95% do protótipo |
| E9 | 2026-12-26 | `59538cff1` | CI `ci-app-android` (JVM, app inteiro) | passou | [execução 51957471283](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51957471283), na `main` |
| E10 | 2026-12-25 | `6dbcc1250` | Local macOS (swift test, snapshots) | passou | suíte `family` do iPhone no PR da cópia aberta, posterior às mudanças do `Card`, do `Snackbar` e do perfil; o PR 876 não muda o iPhone, e as mudanças da DIV-2190 nos protótipos são de texto ou de estados fora destes casos |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-11 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-13 | RN `RN-IDF-MEMBRO-004` novo; RN `RN-IDF-MEMBRO-009` 315184dd→d8bdbecf; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→d93df143 | C01, C02, C03 | — | E3 |
| V3 | 2026-12-16 | Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03 | — | E4 |
| V4 | 2026-12-17 | só web: Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03 | — | E5 |
| V5 | 2026-12-17 | só ios: Componente `NavigationRail` falta em and, ios | C01, C02, C03 | — | E6 |
| V6 | 2026-12-26 | só web: Tela `identidade-e-familia/Dependente` b95613b4→66bb3c7a; Componente `Card` b0220584→45548f54; Componente `NavigationRail` falta em and; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03 | — | E8 |
| V7 | 2026-12-26 | só and: Tela `identidade-e-familia/Dependente` falta em and, ios; Componente `Card` falta em and, ios; Componente `NavigationRail` falta em and; Componente `Snackbar` falta em and, ios | C01, C02, C03 | — | E9 |
| V8 | 2026-12-26 | só ios: Tela `identidade-e-familia/Dependente` falta em ios; Componente `Card` falta em ios; Componente `Snackbar` falta em ios | C01, C02, C03 | — | E10 |
| V9 | 2027-01-01 | Tela `identidade-e-familia/Dependente` 66bb3c7a→cc5e39ea | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E10 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
