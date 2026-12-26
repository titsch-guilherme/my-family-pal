---
id: VAL-RF-SAU-EXECUCAO-015
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: []
rf: RF-SAU-EXECUCAO-015
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-26
---

# Validação — RF-SAU-EXECUCAO-015 Treino em andamento à vista nas telas principais

Requisito: [RF-SAU-EXECUCAO-015](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-015--treino-em-andamento-à-vista-nas-telas-principais) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-015](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-015` | `01168bdd51de4939` | E1 |
| Cenário | `Cartão Continuar` | `bb6a609675da4665` | E1 |
| Cenário | `Onde não aparece` | `6af304f292a48be9` | E1 |
| Cenário | `Descanso correndo` | `b3a67878a18ddaf3` | E1 |
| Cenário | `Pausado` | `7ab237cb96bef09c` | E1 |
| Cenário | `Tela larga` | `ad0485f10249bb2e` | E1 |
| Cenário | `Sessão de outro membro` | `46eb3984ba3436d1` | E1 |
| Cenário | `Leitor de tela` | `e1afa37463292873` | E1 |
| Contrato | `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` | `6d984d273edf072b` | E4 |
| Tela | `saude-e-exercicios/Objetivos` | `d41b5bf0cb2d1786` | E1 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E1 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E1 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E1 |
| Componente | `Field` | `d52ff7b13a7cc200` | E1 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E1 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E1 |
| Componente | `SessionBar` | `ec1771b240ca363b` | E1 |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E2 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-015` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Cartão Continuar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-015.test.tsx` | CI (Vitest) | E4 | passou |
| C01 Cartão Continuar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | CI (Vitest) | E4 | passou |
| C01 Cartão Continuar | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C01 Cartão Continuar | and | N/A | N/A — ainda sem código: o teste entra no PR da plataforma que implementar | — | — | — |
| C01 Cartão Continuar | ios | unidade (roteador) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E3 | passou |
| C01 Cartão Continuar | ios | mockado (modelo do cartão, repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao015Tests.swift` | Local (swift test, macOS) | E3 | passou |
| C01 Cartão Continuar | ios | mockado (app Mock inteiro) | `codigo/apps/app-ios/MyFamilyPalMockTests/NavigationSnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E3 | passou |
| C01 Cartão Continuar | ios | screenshot (comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/GoalsSnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E3 | passou |
| C02 Onde não aparece | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-015.test.tsx` | CI (Vitest) | E4 | passou |
| C02 Onde não aparece | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | CI (Vitest) | E4 | passou |
| C02 Onde não aparece | and | N/A | N/A — ainda sem código: o teste entra no PR da plataforma que implementar | — | — | — |
| C02 Onde não aparece | ios | unidade (roteador) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E3 | passou |
| C02 Onde não aparece | ios | mockado (modelo do cartão, repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao015Tests.swift` | Local (swift test, macOS) | E3 | passou |
| C03 Descanso correndo | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-015.test.tsx` | CI (Vitest) | E4 | passou |
| C03 Descanso correndo | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C03 Descanso correndo | and | N/A | N/A — ainda sem código: o teste entra no PR da plataforma que implementar | — | — | — |
| C03 Descanso correndo | ios | mockado (modelo do cartão, repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao015Tests.swift` | Local (swift test, macOS) | E3 | passou |
| C03 Descanso correndo | ios | screenshot (comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/GoalsSnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E3 | passou |
| C04 Pausado | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-015.test.tsx` | CI (Vitest) | E4 | passou |
| C04 Pausado | and | N/A | N/A — ainda sem código: o teste entra no PR da plataforma que implementar | — | — | — |
| C04 Pausado | ios | mockado (modelo do cartão, repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao015Tests.swift` | Local (swift test, macOS) | E3 | passou |
| C05 Tela larga | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | CI (Vitest) | E4 | passou |
| C05 Tela larga | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C05 Tela larga | and | N/A | N/A — ainda sem código: o teste entra no PR da plataforma que implementar | — | — | — |
| C05 Tela larga | ios | mockado (app Mock inteiro) | `codigo/apps/app-ios/MyFamilyPalMockTests/NavigationSnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E3 | passou |
| C05 Tela larga | ios | screenshot (comparado ao protótipo) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/GoalsSnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E3 | passou |
| C06 Sessão de outro membro | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-015.test.tsx` | CI (Vitest) | E4 | passou |
| C06 Sessão de outro membro | and | N/A | N/A — ainda sem código: o teste entra no PR da plataforma que implementar | — | — | — |
| C06 Sessão de outro membro | ios | mockado (modelo do cartão, repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao015Tests.swift` | Local (swift test, macOS) | E3 | passou |
| C07 Leitor de tela | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-015.test.tsx` | CI (Vitest) | E4 | passou |
| C07 Leitor de tela | and | N/A | N/A — ainda sem código: o teste entra no PR da plataforma que implementar | — | — | — |
| C07 Leitor de tela | ios | mockado (modelo do cartão, repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao015Tests.swift` | Local (swift test, macOS) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-23 | `da03318d4` | Local Linux (nuvem): Vitest (web-app: workouts 310, shell 138, ui-web 94, web-navigation 56), teclado 16 e capturas no Chromium | passou | branch `claude/cartao-continuar` (TRE-04, cartão Continuar no web); [PR 441](https://github.com/titsch-guilherme/my-family-pal/pull/441) |
| E2 | 2026-12-24 | `e58a3fcd4` | Local Linux (nuvem): Vitest (web-app: workouts 316, shell 150, ui-web 119, web-navigation 60), teclado 16 e capturas no Chromium | passou | [PR 441](https://github.com/titsch-guilherme/my-family-pal/pull/441), com a main de 2026-12-24 |
| E3 | 2026-12-26 | `6fb0b01a5` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 849](https://github.com/titsch-guilherme/my-family-pal/pull/849); app-ios: Core 133, Workouts 275, Goals 105, capturas do 03 94, Core no simulador 32 (em `30b13336e`, mesmo código do app), e o teste do cartão no app inteiro |
| E4 | 2026-12-26 | `6fb0b01a5` | CI ci-web-app (Vitest) | passou | [run 51921964648](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51921964648), no PR 849, que não muda o web |
| E5 | 2026-12-26 | `c264e6cc60` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 849](https://github.com/titsch-guilherme/my-family-pal/pull/849), depois da revisão (o cartão entra por um `ViewModifier`); app-ios: Core 133, Workouts 275, Goals 105, capturas do 03 94, Core no simulador 32 e o cartão no app inteiro |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-23 | validação inicial | C01, C02, C03, C04, C05, C06, C07 | — | E1 |
| V2 | 2026-12-24 | Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03, C04, C05, C06, C07 | — | E2 |
| V3 | 2026-12-26 | só ios: Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` 6f96ab9e→6d984d27 | C01, C02, C03, C04, C05, C06, C07 | — | E3 |
| V4 | 2026-12-26 | só web: Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and, web | C02, C04, C06, C07 | C01: o contrato só ganhou campos opcionais que o cartão não lê e um teto de duração maior, e os testes mockados passaram de novo na E4; C03: o contrato só ganhou campos opcionais que o cartão não lê e um teto de duração maior, e os testes mockados passaram de novo na E4; C05: o contrato só ganhou campos opcionais que o cartão não lê e um teto de duração maior, e os testes mockados passaram de novo na E4 | E4 |
| V5 | 2026-12-26 | só and: Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` falta em and | — | C01: o Android ainda não tem código do cartão na main (PR 545 aberto); C02: o Android ainda não tem código do cartão na main (PR 545 aberto); C03: o Android ainda não tem código do cartão na main (PR 545 aberto); C04: o Android ainda não tem código do cartão na main (PR 545 aberto); C05: o Android ainda não tem código do cartão na main (PR 545 aberto); C06: o Android ainda não tem código do cartão na main (PR 545 aberto); C07: o Android ainda não tem código do cartão na main (PR 545 aberto) | E4 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
