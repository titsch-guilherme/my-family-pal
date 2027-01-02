---
id: VAL-RF-ALI-MACRO-013
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario]
afeta: []
rf: RF-ALI-MACRO-013
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-ALI-MACRO-013 Alimentos do dia a dia, descontados da meta no cardápio

Requisito: [RF-ALI-MACRO-013](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario/README.md#rf-ali-macro-013--alimentos-do-dia-a-dia-descontados-da-meta-no-cardápio) · capacidade `macros-por-membro` · matriz: [RF-ALI-MACRO-013](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-ALI-MACRO-013` | `fac98c7cbbbd82e7` | E1 | — |
| Cenário | `Marcar um alimento do dia a dia` | `5e120257897b7e70` | E1 | — |
| Cenário | `O cardápio desconta da meta` | `97eeee3993bc5da4` | E1 | — |
| Cenário | `Membro sem meta` | `df02706a8bf83b93` | E1 | — |
| Cenário | `Tirar um alimento` | `ec61796a94d2b46f` | E1 | — |
| RN | `RN-ALI-MACRO-017` | `1d6330e1f998bad1` | E1 | — |
| Contrato | `codigo/contratos/nutrition/commands/ApproveWeeklyMenu.v1.json` | `5dd29ca38f080cbc` | E1 | — |
| Contrato | `codigo/contratos/nutrition/events/DailyFoodSet.v1.json` | `9bd5580a0b257c24` | E1 | — |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `de0288b96110a449` | E13 | and, ios, web |
| Contrato | `codigo/contratos/nutrition/queries/GetMemberMacroTargets.v1.json` | `77fecef80bfbe2ce` | E3 | — |
| Contrato | `codigo/contratos/nutrition/commands/SetDailyFood.v1.json` | `733470abd7f8741e` | E1 | — |
| Contrato | `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` | `1b02b9ed82c13ac2` | E13 | and, ios, web |
| Tela | `alimentacao/MetaNutricional` | `ac0db82d7e5c0af2` | E2 | and, ios, web |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E1 | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 | — |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 | — |
| Componente | `Button` | `14619664fcc3d575` | E1 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E1 | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | E1 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E1 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E1 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 | — |
| Componente | `MacroSplit` | `86205948271f3231` | E1 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E1 | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 | — |
| Fluxo | `alimentacao/03-meta-restricoes-e-catalogo` | `09d021757fa3bab1` | E13 | and, ios, web |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-MACRO-013` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Marcar um alimento do dia a dia | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-macro-013.test.ts` | Local (Vitest) | E13 | passou |
| C01 Marcar um alimento do dia a dia | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-013.test.ts` | Local (Vitest) | E13 | passou |
| C01 Marcar um alimento do dia a dia | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro-013.test.tsx` | Local (Vitest) | E11 | passou |
| C02 O cardápio desconta da meta | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-macro-013.test.ts` | Local (Vitest) | E13 | passou |
| C02 O cardápio desconta da meta | web | N/A | N/A — quem calcula as porções e a cobertura é o serviço; o web só mostra o que ele devolve | — | — | — |
| C02 O cardápio desconta da meta | and | N/A | N/A — quem calcula as porções e a cobertura é o serviço; o app só mostra o que ele devolve | — | — | — |
| C03 Membro sem meta | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-macro-013.test.ts` | Local (Vitest) | E13 | passou |
| C03 Membro sem meta | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro-013.test.tsx` | Local (Vitest) | E11 | passou |
| C04 Tirar um alimento | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-macro-013.test.ts` | Local (Vitest) | E13 | passou |
| C04 Tirar um alimento | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-013.test.ts` | Local (Vitest) | E13 | passou |
| C04 Tirar um alimento | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro-013.test.tsx` | Local (Vitest) | E11 | passou |
| C01 Marcar um alimento do dia a dia | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro013Test.kt` | Local (JVM, Gradle) | E12 | passou |
| C03 Membro sem meta | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro013Test.kt` | Local (JVM, Gradle) | E12 | passou |
| C04 Tirar um alimento | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro013Test.kt` | Local (JVM, Gradle) | E12 | passou |
| C01 Marcar um alimento do dia a dia | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro013Tests.swift` | Local (swift test, macOS) | E10 | passou |
| C02 O cardápio desconta da meta | ios | N/A | N/A — quem calcula as porções e a cobertura é o serviço; o app só mostra o que ele devolve | — | — | — |
| C03 Membro sem meta | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro013Tests.swift` | Local (swift test, macOS) | E10 | passou |
| C04 Tirar um alimento | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro013Tests.swift` | Local (swift test, macOS) | E10 | passou |
| C01 Marcar um alimento do dia a dia | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/MemberLeftWithScreenOpenTest.kt` | Local (JVM, Gradle) | E12 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `40dc14450` | Local (Vitest) | passou | branch claude/project-thread-2eoqjc (PR dos alimentos do dia a dia, serviço e web); anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-24 | `da1ada50c` | Local (Vitest) | passou | branch `claude/project-thread-2eoqjc` (PR dos alimentos do dia a dia): protótipo da r23; módulo `foods` do web-app; linha nas metas de outro adulto e na sugerida antiga (DEC-1674); capturas do web refeitas |
| E3 | 2026-12-24 | `9ef9f25c7` | Local (Vitest) | passou | PR dos alimentos do dia a dia (branch `claude/project-thread-2eoqjc`), com a main dos PRs 315 e 580: protótipo da r23 e nomes no idioma do app (DEC-347); command-side e query-side do `servico-alimentacao`, módulos `foods` e `menu` do web-app, capturas do web refeitas |
| E4 | 2026-12-25 | `759a824f2` | Local (Vitest) | passou | PR dos alimentos do dia a dia (branch `claude/project-thread-2eoqjc`), com a main dos PRs 595, 610, 612 e 613; command-side e query-side do `servico-alimentacao`, módulos `foods` e `menu` do web-app, capturas do web refeitas |
| E5 | 2026-12-25 | `2f656f1b2` | Local (Vitest) | passou | PR das receitas do app na família (branch `claude/project-thread-2eoqjc`): o alimento que a família excluiu não conta mais no limite de 20; command-side do `servico-alimentacao` |
| E6 | 2026-12-25 | `67cca4d92` | Local (Vitest) | passou | revisão do PR 686, com a main dos PRs 444, 673, 675, 677 e 679: command-side (405) e query-side (333) do `servico-alimentacao`, módulos `foods` (217) e `menu` (101) do web-app |
| E7 | 2026-12-25 | `99bd39875` | Local (JVM, Gradle) | passou | branch `claude/project-thread-qha5fg` (PR da meta sugerida e do dia a dia no Android); suíte `app-android/unit-jvm` do 02 e capturas do roteiro; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E8 | 2026-12-25 | `f153428ee` | Local (swift test, macOS) | passou | PR dos alimentos no iPhone (branch `claude/project-thread-ys3azg`); pacotes `Foods` 227 de 227 do app-ios |
| E9 | 2026-12-27 | `3eab62add` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#942; Android unit-jvm do 02: 3642 testes, nenhuma falha |
| E10 | 2026-12-28 | `3c0307b525` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#984; a lista de "Alimentos do dia a dia" pede os nomes no idioma do app (DIV-2135); pacote `Foods` do app-ios 281 de 281 |
| E11 | 2026-12-28 | `125d3fdd52` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#984, com a main dos PRs 966, 976 e 983: os testes deste RF no command-side (6) e no query-side (4) do `servico-alimentacao` e no módulo `foods` do web-app (5) |
| E12 | 2026-12-28 | `568a69ec92` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#976, com a main do PR 983: suíte do módulo 02 inteira no Android, 3.911 testes; `feature/foods`, `feature/menu` e os contratos não mudaram depois dela |
| E13 | 2027-01-02 | `c6fc9b8591` | Local (Vitest, nuvem) | passou | [PR 1275](https://github.com/titsch-guilherme/my-family-pal/pull/1275): servico-alimentacao command-side 560 e query-side 370, sem falha |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-24 | validação inicial | C01, C02, C03, C04 | — | E1 |
| V2 | 2026-12-24 | só web: Tela `alimentacao/MetaNutricional` f803fac3→8159be00 | C01, C02, C03, C04 | — | E2 |
| V3 | 2026-12-24 | Contrato `codigo/contratos/nutrition/queries/GetMemberMacroTargets.v1.json` 05ea85b3→77fecef8 | C01, C02, C03, C04 | — | E3 |
| V4 | 2026-12-25 | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` ef9f23e8→3a8813e2 | C01, C02, C03, C04 | — | E4 |
| V5 | 2026-12-25 | Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` ea8f8908→1bfd1439 | C01, C02, C03, C04 | — | E6 |
| V6 | 2026-12-28 | só ios: Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` 3a8813e2→dcec9ebe; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` 1bfd1439→3e17a70a | C01, C03, C04 | C02: N/A no iPhone, porque quem calcula é o serviço | E10 |
| V7 | 2026-12-28 | só and: Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em ali, and, web; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em ali, and, web | C01, C03, C04 | C02: N/A no Android, porque quem calcula é o serviço | E12 |
| V8 | 2026-12-28 | só ali, web: Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em ali, web; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em ali, web | C01, C02, C03, C04 | — | E11 |
| V9 | 2027-01-02 | só ali: Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` dcec9ebe→de0288b9; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` 3e17a70a→1b02b9ed; Tela `alimentacao/MetaNutricional` 8159be00→ac0db82d; Fluxo `alimentacao/03-meta-restricoes-e-catalogo` novo | C01, C02, C03, C04 | — | E13 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Serviço, contratos e web. Escolhas de desenho na DEC-1673. A linha aparece também na meta de outro adulto e na meta sugerida antiga (DEC-1674, DIV-1673). Android e iOS entram nos PRs de cada plataforma; a jornada E2E do web, depois do deploy em dev (DEC-673).
