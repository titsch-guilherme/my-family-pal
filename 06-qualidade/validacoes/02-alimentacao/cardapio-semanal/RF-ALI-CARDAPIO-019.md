---
id: VAL-RF-ALI-CARDAPIO-019
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario]
afeta: [, app-android]
rf: RF-ALI-CARDAPIO-019
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-ALI-CARDAPIO-019 Limpar o planejamento de um dia

Requisito: [RF-ALI-CARDAPIO-019](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-019--limpar-o-planejamento-de-um-dia) · capacidade `cardapio-semanal` · matriz: [RF-ALI-CARDAPIO-019](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-ALI-CARDAPIO-019` | `ba251c5c48092e94` | E1 | — |
| Cenário | `Limpar o dia` | `1b49af8a6bda7510` | E1 | — |
| Cenário | `Cancelar` | `db72d4612b5b40ce` | E1 | — |
| Cenário | `Escolher de novo depois de limpar` | `049143b033c0925c` | E9 | — |
| Cenário | `O diário não muda` | `e6e5be87ed8cef52` | E1 | — |
| Cenário | `A lista de compras acompanha` | `b6785b44f11f0857` | E1 | — |
| Cenário | `Dia já vazio` | `e82c452ba296dd74` | E1 | — |
| Cenário | `Sem permissão ou semana passada` | `5f65175a010a9aa3` | E1 | — |
| RN | `RN-ALI-CARDAPIO-024` | `a7ef70270b5b52a1` | E9 | — |
| RN | `RN-ALI-CARDAPIO-027` | `1a061057385c7e5b` | E9 | — |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `a891ebebae4b38fd` | E9 | — |
| Contrato | `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` | `1b02b9ed82c13ac2` | E9 | — |
| Tela | `alimentacao/Cardapio` | `7519d96c2a45cc80` | E10 | and, ios |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E1 | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 | — |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 | — |
| Componente | `BannerStack` | `9d22d682b2284825` | E1 | — |
| Componente | `Button` | `14619664fcc3d575` | E1 | — |
| Componente | `Card` | `45548f5420e11dbb` | E1 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E1 | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | E1 | — |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | E1 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E1 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E1 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 | — |
| Componente | `MealCard` | `9641d3c1801d0c47` | E1 | — |
| Componente | `ModuleScene` | `77aaa83ea60dc251` | E1 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E1 | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E1 | — |
| Componente | `SetupGuide` | `90d8ae17502a4a3c` | E1 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 | — |
| Componente | `Slider` | `6680928fe2752492` | E1 | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | E1 | — |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E1 | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 | — |
| Fluxo | `alimentacao/02-planejar-a-semana` | `fee2a7d9a80f6abf` | E9 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-CARDAPIO-019` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Limpar o dia | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-019.test.ts` | Local (Vitest) | E6 | passou |
| C01 Limpar o dia | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-019.test.tsx` | Local (Vitest) | E10 | passou |
| C02 Cancelar | ali | N/A | N/A — cancelar é da tela, sem chamada ao serviço | — | — | — |
| C02 Cancelar | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-019.test.tsx` | Local (Vitest) | E10 | passou |
| C03 Escolher de novo depois de limpar | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-019.test.ts` | Local (Vitest) | E6 | passou |
| C03 Escolher de novo depois de limpar | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-019.test.tsx` | Local (Vitest) | E10 | passou |
| C04 O diário não muda | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-019.test.ts` | Local (Vitest) | E6 | passou |
| C04 O diário não muda | web | N/A | N/A — os registros do diário ficam no serviço, que não os toca; provado em `ali` | — | — | — |
| C05 A lista de compras acompanha | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-019.test.ts` | Local (Vitest) | E6 | passou |
| C05 A lista de compras acompanha | web | N/A | N/A — a lista de compras é recalculada no serviço; provado em `ali` | — | — | — |
| C06 Dia já vazio | ali | N/A | N/A — a tela não oferece a ação; a recusa do serviço (`day-already-empty`) está no teste do C01 | — | — | — |
| C06 Dia já vazio | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-019.test.tsx` | Local (Vitest) | E10 | passou |
| C07 Sem permissão ou semana passada | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-019.test.ts` | Local (Vitest) | E6 | passou |
| C07 Sem permissão ou semana passada | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-019.test.tsx` | Local (Vitest) | E10 | passou |
| C01 Limpar o dia | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio019Test.kt` | Local (JVM, Gradle, nuvem) | E8 | passou |
| C02 Cancelar | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio019Test.kt` | Local (JVM, Gradle, nuvem) | E8 | passou |
| C03 Escolher de novo depois de limpar | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio019Test.kt` | Local (JVM, Gradle, nuvem) | E8 | passou |
| C04 O diário não muda | and | N/A | N/A — os registros do diário ficam no serviço, que não os toca; provado em `ali` | — | — | — |
| C05 A lista de compras acompanha | and | N/A | N/A — a lista de compras é recalculada no serviço; provado em `ali` | — | — | — |
| C06 Dia já vazio | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio019Test.kt` | Local (JVM, Gradle, nuvem) | E8 | passou |
| C07 Sem permissão ou semana passada | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio019Test.kt` | Local (JVM, Gradle, nuvem) | E8 | passou |
| C04 O diário não muda | ios | N/A | N/A — os registros do diário ficam no serviço, que não os toca; provado em `ali` | — | — | — |
| C05 A lista de compras acompanha | ios | N/A | N/A — a lista de compras é recalculada no serviço; provado em `ali` | — | — | — |
| C01 Limpar o dia | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio019Tests.swift` | Local (swift test, macOS) | E9 | passou |
| C02 Cancelar | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio019Tests.swift` | Local (swift test, macOS) | E9 | passou |
| C03 Escolher de novo depois de limpar | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio019Tests.swift` | Local (swift test, macOS) | E9 | passou |
| C06 Dia já vazio | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio019Tests.swift` | Local (swift test, macOS) | E9 | passou |
| C07 Sem permissão ou semana passada | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio019Tests.swift` | Local (swift test, macOS) | E9 | passou |
| C01 Limpar o dia | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/34-limpar-o-dia-e-descartar-o-cardapio.yaml` | dev (Maestro, simulador) | E9 | passou |
| C02 Cancelar | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/34-limpar-o-dia-e-descartar-o-cardapio.yaml` | dev (Maestro, simulador) | E9 | passou |
| C03 Escolher de novo depois de limpar | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/34-limpar-o-dia-e-descartar-o-cardapio.yaml` | dev (Maestro, simulador) | E9 | passou |
| C04 O diário não muda | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/34-limpar-o-dia-e-descartar-o-cardapio.yaml` | dev (Maestro, simulador) | E9 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-28 | `732b0a66f4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#983; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-28 | `732b0a66f4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#983; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-28 | `f13ecd74c14bee80312d0f363cf9312efc1b8e5c` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#1011: suíte do módulo 02 inteira no Android, 4.216 testes sem falha; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E4 | 2026-12-30 | `9215b126ca` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1029; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E5 | 2026-12-30 | `c1dd06ffe3` | dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | PR titsch-guilherme/my-family-pal#1029: jornada 02/34 passou; o app é o de `61d04aecf7`; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E6 | 2026-12-31 | `59f41d00d` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#1125 |
| E7 | 2027-01-01 | `90ab1f90c` | Local (Vitest, nuvem) | passou | [PR 1133](https://github.com/titsch-guilherme/my-family-pal/pull/1133); web-app: foods 397, menu 227, recipes 84, teclado 70, sem falha; capturas da busca e do cardápio acima de 95% |
| E8 | 2027-01-01 | `a64e3ccf25` | Local (JVM, Gradle, nuvem) | passou | PR do `RF-ALI-CARDAPIO-021` no Android: suíte do app em dev, prod e mock, Lint e `verifyArchitecture` sem falha; capturas das telas em 95% ou mais |
| E9 | 2027-01-01 | `ef9789fa24` | Local (swift test, macOS) e dev (Maestro, simulador do iPhone) | passou | [PR 1158](https://github.com/titsch-guilherme/my-family-pal/pull/1158): suítes `Foods` 373, `Menu` 228, `Recipes` 76 e `Core` 208, sem falha; jornada 02/34 em `7d844683b2`, com o mesmo código do cardápio |
| E10 | 2027-01-01 | `b6c75b37fa` | Local (Vitest, nuvem) | passou | [PR 1214](https://github.com/titsch-guilherme/my-family-pal/pull/1214), rodada r43: suítes `web-app/foods` 436, `web-app/menu` 256 e `web-app/recipes` 84, sem falha; capturas das telas mudadas refeitas |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-28 | validação inicial | C01, C02, C03, C04, C05, C06, C07 | — | E1 |
| V2 | 2026-12-28 | só web: Tela `alimentacao/Cardapio` ba6f6f10→75abd7f9 | C01, C02, C03, C04, C05, C06, C07 | — | E2 |
| V3 | 2026-12-28 | Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` e57a82df→92f8b102 | C01, C02, C03, C04, C05, C06, C07 | — | E2 |
| V4 | 2026-12-31 | só ali: Cenário `Escolher de novo depois de limpar` 1326b9ae→049143b0; RN `RN-ALI-CARDAPIO-024` fa47e0be→a7ef7027; RN `RN-ALI-CARDAPIO-027` novo; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` 92f8b102→a891ebeb; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` 3e17a70a→1b02b9ed; Tela `alimentacao/Cardapio` 75abd7f9→6a365010; Fluxo `alimentacao/02-planejar-a-semana` aada71a3→fee2a7d9 | C01, C02, C03, C04, C05, C06, C07 | — | E6 |
| V5 | 2027-01-01 | só web: Cenário `Escolher de novo depois de limpar` falta em and, ios, web; RN `RN-ALI-CARDAPIO-024` falta em and, ios, web; RN `RN-ALI-CARDAPIO-027` falta em and, ios, web; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em and, ios, web; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em and, ios, web; Tela `alimentacao/Cardapio` falta em and, ios, web; Fluxo `alimentacao/02-planejar-a-semana` falta em and, ios, web | C01, C02, C03, C04, C05, C06, C07 | — | E7 |
| V6 | 2027-01-01 | só and: Cenário `Escolher de novo depois de limpar` falta em and, ios; RN `RN-ALI-CARDAPIO-024` falta em and, ios; RN `RN-ALI-CARDAPIO-027` falta em and, ios; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em and, ios; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em and, ios; Tela `alimentacao/Cardapio` falta em and, ios; Fluxo `alimentacao/02-planejar-a-semana` falta em and, ios | C01, C02, C03, C04, C05, C06, C07 | — | E8 |
| V7 | 2027-01-01 | só and: Cenário `Escolher de novo depois de limpar` falta em ios; RN `RN-ALI-CARDAPIO-024` falta em ios; RN `RN-ALI-CARDAPIO-027` falta em ios; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em ios; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em ios; Tela `alimentacao/Cardapio` 6a365010→33c0b402; Fluxo `alimentacao/02-planejar-a-semana` falta em ios | — | C01: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C02: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C03: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C04: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C05: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C06: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C07: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue | E8 |
| V8 | 2027-01-01 | só ios: Cenário `Escolher de novo depois de limpar` falta em ios; RN `RN-ALI-CARDAPIO-024` falta em ios; RN `RN-ALI-CARDAPIO-027` falta em ios; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em ios; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em ios; Tela `alimentacao/Cardapio` falta em ios, web; Fluxo `alimentacao/02-planejar-a-semana` falta em ios | C01, C02, C03, C04, C05, C06, C07 | — | E9 |
| V9 | 2027-01-01 | só web: Tela `alimentacao/Cardapio` 33c0b402→7519d96c | C01, C02, C03, C06, C07 | C04: no web a tela mostra o que o serviço devolve, e este PR não muda o serviço nem esse passo; C05: no web a tela mostra o que o serviço devolve, e este PR não muda o serviço nem esse passo | E10 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
