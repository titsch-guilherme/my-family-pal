---
id: VAL-RF-SAU-TREINO-018
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario]
afeta: [servico-saude, app-ios, web-app, api-agente]
rf: RF-SAU-TREINO-018
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-SAU-TREINO-018 Planos de treino da família: arquivar, escolher e excluir

Requisito: [RF-SAU-TREINO-018](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-018--planos-de-treino-da-família-arquivar-escolher-e-excluir) · capacidade `treinos` · matriz: [RF-SAU-TREINO-018](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-TREINO-018` | `138da444eb90ddbc` | E1 |
| Cenário | `Tela de planos de treino` | `bd188c4c9cdb8a07` | E1 |
| Cenário | `Arquivar o plano ativo` | `98370fc1b4c7374a` | E1 |
| Cenário | `Escolher um plano guardado próprio` | `4c6bae7d94256b05` | E1 |
| Cenário | `Escolher o plano guardado de outra pessoa` | `aeeeaeafd7bcb50c` | E1 |
| Cenário | `Excluir um plano guardado` | `0472086d1bf56767` | E1 |
| Cenário | `Dependente` | `7ff2cee2212151fe` | E1 |
| RN | `RN-SAU-TREINO-010` | `1642deefcbd2beff` | E1 |
| Contrato | `codigo/contratos/health/commands/ArchiveWorkoutPlan.v1.json` | `4f03f13eda96eca8` | E1 |
| Contrato | `codigo/contratos/health/commands/ChooseWorkoutPlan.v1.json` | `b1d2f48fa646f5b6` | E1 |
| Contrato | `codigo/contratos/health/commands/DeleteWorkoutPlan.v1.json` | `64bcbf40c85b6e11` | E1 |
| Contrato | `codigo/contratos/health/queries/ListWorkoutPlans.v1.json` | `58d43fd5c1c0c76d` | E5 |
| Contrato | `codigo/contratos/health/events/WorkoutCopied.v1.json` | `1ff08d31e3a23e48` | E1 |
| Contrato | `codigo/contratos/health/events/WorkoutPlanArchived.v1.json` | `c27eca5592d65440` | E1 |
| Contrato | `codigo/contratos/health/events/WorkoutPlanDeleted.v1.json` | `6f30c6e755e49657` | E1 |
| Tela | `saude-e-exercicios/TreinosPlano` | `dc8a5ff9b3757f6d` | E11 |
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
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E1 |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E1 |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E4 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-TREINO-018` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Tela de planos de treino | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-treinos-execucao.test.ts` | Local (Vitest) | E6 | passou |
| C02 Arquivar o plano ativo | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E6 | passou |
| C02 Arquivar o plano ativo | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-treinos-execucao.test.ts` | Local (Vitest) | E6 | passou |
| C03 Escolher um plano guardado próprio | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E6 | passou |
| C04 Escolher o plano guardado de outra pessoa | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E6 | passou |
| C05 Excluir um plano guardado | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E6 | passou |
| C06 Dependente | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treinos.test.ts` | Local (Vitest) | E6 | passou |
| C06 Dependente | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-treinos-execucao.test.ts` | Local (Vitest) | E6 | passou |
| C01 Tela de planos de treino | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-018.test.tsx` | Local (Vitest) | E13 | passou |
| C02 Arquivar o plano ativo | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-018.test.tsx` | Local (Vitest) | E13 | passou |
| C03 Escolher um plano guardado próprio | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-018.test.tsx` | Local (Vitest) | E13 | passou |
| C04 Escolher o plano guardado de outra pessoa | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-018.test.tsx` | Local (Vitest) | E13 | passou |
| C05 Excluir um plano guardado | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-018.test.tsx` | Local (Vitest) | E13 | passou |
| C06 Dependente | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-treino-018.test.tsx` | Local (Vitest) | E13 | passou |
| C01 Tela de planos de treino | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E13 | passou |
| C02 Arquivar o plano ativo | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E13 | passou |
| C03 Escolher um plano guardado próprio | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E13 | passou |
| C04 Escolher o plano guardado de outra pessoa | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E13 | passou |
| C05 Excluir um plano guardado | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E13 | passou |
| C01 Tela de planos de treino | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/PlansScreenTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C02 Arquivar o plano ativo | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/PlansScreenTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C03 Escolher um plano guardado próprio | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/PlansScreenTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C04 Escolher o plano guardado de outra pessoa | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/PlansScreenTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C05 Excluir um plano guardado | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/PlansScreenTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C06 Dependente | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/PlansScreenTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C03 Escolher um plano guardado próprio | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlansTests.swift` | Local (swift test, macOS) | E14 | passou |
| C05 Excluir um plano guardado | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlansTests.swift` | Local (swift test, macOS) | E14 | passou |
| C05 Excluir um plano guardado | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E8 | passou |
| C01 Tela de planos de treino | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlansTests.swift` | Local (swift test, macOS) | E14 | passou |
| C01 Tela de planos de treino | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E8 | passou |
| C04 Escolher o plano guardado de outra pessoa | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlansTests.swift` | Local (swift test, macOS) | E14 | passou |
| C06 Dependente | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlansTests.swift` | Local (swift test, macOS) | E14 | passou |
| C02 Arquivar o plano ativo | ios | mockado (SwiftUI + ViewInspector, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/PlansTests.swift` | Local (swift test, macOS) | E14 | passou |
| C02 Arquivar o plano ativo | agente | unidade | `codigo/servicos/api-agente/tests/conversations/rf-sau.test.ts` | Local (Vitest) | E8 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-19 | `957dba227` | Local (Vitest) | passou | [PR 386](https://github.com/titsch-guilherme/my-family-pal/pull/386); suítes do serviço: command-side 236 e query-side 93, todas passaram |
| E2 | 2026-12-20 | `5fea750a2` | Local (Vitest; capturas no Chromium) | passou | [PR 386](https://github.com/titsch-guilherme/my-family-pal/pull/386); web-app: workouts 259 testes, capturas dos estados r31 da tela de planos |
| E3 | 2026-12-19 | `4c6e14b5e` | Local (Vitest) | passou | [PR 386](https://github.com/titsch-guilherme/my-family-pal/pull/386); query-side 93 testes, depois de ListWorkoutPlans ganhar as posições e os dados dos treinos livres |
| E4 | 2026-12-24 | `610cd16ab` | Local (Vitest; capturas no Chromium) | passou | PR das sessões ordenadas por instante no web; workouts 353 testes e as capturas do Chromium das telas do RF, todas acima de 98% |
| E5 | 2026-12-24 | `ced580eaf` | Local (Vitest) | passou | PR das sessões ordenadas por instante no web; suítes do servico-saude |
| E6 | 2026-12-26 | `9ff8eae78` | Local Linux (nuvem): JVM (Gradle, Roborazzi) e Vitest | passou | [PR 810](https://github.com/titsch-guilherme/my-family-pal/pull/810); app-android unit-jvm 882; serviço de saúde 302 e 179, web-app workouts 411 |
| E7 | 2026-12-26 | `567e81c57` | Local (swift test, macOS; capturas no simulador iPhone 18 Pro Max) | passou | [PR 839](https://github.com/titsch-guilherme/my-family-pal/pull/839); app-ios workouts 319 testes e 240 capturas da tela de treinos |
| E8 | 2026-12-30 | `610699a451` | Local (Vitest) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); api-agente: 732 testes, sem falha, com o arquivo `rf-sau.test.ts` deste PR sobre esse commit |
| E9 | 2026-12-30 | `610699a451` | Local (Vitest e capturas no Chromium) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: web-app: workouts 506, goals 180, ui-web 138, sem falha; capturas refeitas em `2cde7b2646` e, na tela `treinos-plano-visao-geral`, em `fc0be0b754`, em 97% ou mais; o código dessas telas não mudou até `610699a451` |
| E10 | 2026-12-30 | `610699a451` | Local (JVM, Gradle e capturas Roborazzi) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-android: 1.219 testes, sem falha; capturas refeitas no PR 1008 |
| E11 | 2026-12-30 | `610699a451` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-ios: Core 197, Workouts 623, Goals 204 e capturas do 03 138 testes, sem falha; capturas refeitas neste PR |
| E12 | 2027-01-01 | `9eebce6413` | Local (JVM, Gradle, nuvem) | passou | [PR 1155](https://github.com/titsch-guilherme/my-family-pal/pull/1155); app-android: treinos, objetivos e design system 1534, sem falha; o resumo de um plano de um dia fala no singular (DIV-224); capturas das telas do RF refeitas, todas acima de 95% do protótipo |
| E13 | 2027-01-01 | `9eebce6413` | Local (Vitest e Chromium, nuvem) | passou | [PR 1155](https://github.com/titsch-guilherme/my-family-pal/pull/1155); web: treinos 518, objetivos 190, ui-web 144 e teclado 70; api-agente 800; sem falha; o resumo de um plano de um dia fala no singular (DIV-224); capturas das telas do RF refeitas, todas acima de 95% do protótipo |
| E14 | 2027-01-01 | `9c35d609b7` | Local (swift test no macOS e Xcode, simulador de iPhone) | passou | [PR 1155](https://github.com/titsch-guilherme/my-family-pal/pull/1155), em lote com o PR 1157; app-ios: core 208, objetivos 213 e treinos 645 testes, 3 fluxos Mock e 142 capturas do módulo, sem falha; o resumo de um plano de um dia fala no singular (DIV-224) |
| E15 | 2027-01-01 | `9c35d609b7` | Dev (Maestro, simuladores de iPhone do Air) | passou | [PR 1155](https://github.com/titsch-guilherme/my-family-pal/pull/1155), em lote; jornadas 03/33 e 65 contra dev, na primeira tentativa |
| E16 | 2027-01-01 | `dc82ae683d` | Dev (Maestro, emulador Android do Air) | passou | [PR 1155](https://github.com/titsch-guilherme/my-family-pal/pull/1155), em lote; jornadas 03/33 e 65 contra dev |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-19 | validação inicial | C01, C02, C03, C04, C05, C06 | — | E1 |
| V2 | 2026-12-19 | só web: Contrato `codigo/contratos/health/queries/ListWorkoutPlans.v1.json` 4e6fcb3e→0aea6c65 | C01, C02, C03, C04, C05, C06 | — | E2 |
| V3 | 2026-12-19 | só sau: Contrato `codigo/contratos/health/queries/ListWorkoutPlans.v1.json` falta em sau | C01 | C02: os comandos não mudaram e o teste da leitura foi reexecutado em E3; C03: o contrato só ganhou campos de leitura da tela de planos e os comandos não mudaram; C04: o contrato só ganhou campos de leitura da tela de planos e os comandos não mudaram; C05: o contrato só ganhou campos de leitura da tela de planos e os comandos não mudaram; C06: os comandos não mudaram e o teste da leitura foi reexecutado em E3 | E3 |
| V4 | 2026-12-24 | só web: Contrato `codigo/contratos/health/queries/ListWorkoutPlans.v1.json` 0aea6c65→58d43fd5; Tela `saude-e-exercicios/TreinosPlano` b08667f0→ae9fbef8; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03, C04, C05, C06 | — | E4 |
| V5 | 2026-12-24 | só sau: Contrato `codigo/contratos/health/queries/ListWorkoutPlans.v1.json` falta em sau | C01, C02, C03, C04, C05, C06 | — | E5 |
| V6 | 2026-12-30 | só web: Tela `saude-e-exercicios/TreinosPlano` ae9fbef8→7ef133d3 | C01, C02, C03, C04, C05, C06 | — | E9 |
| V7 | 2026-12-30 | só and: Tela `saude-e-exercicios/TreinosPlano` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E10 |
| V8 | 2026-12-30 | só ios: Tela `saude-e-exercicios/TreinosPlano` falta em ios | C01, C02, C03, C04, C05, C06 | — | E11 |
| V9 | 2027-01-01 | Tela `saude-e-exercicios/TreinosPlano` 7ef133d3→dc8a5ff9 | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C04: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C05: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C06: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E11 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
