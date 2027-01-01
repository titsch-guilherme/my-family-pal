---
id: VAL-RF-ALI-COMPRAS-003
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario]
afeta: []
rf: RF-ALI-COMPRAS-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-ALI-COMPRAS-003 Manter a lista em dia quando o cardápio muda

Requisito: [RF-ALI-COMPRAS-003](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario/README.md#rf-ali-compras-003--manter-a-lista-em-dia-quando-o-cardápio-muda) · capacidade `lista-de-compras` · matriz: [RF-ALI-COMPRAS-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-COMPRAS-003` | `9bac69d8db526706` | E1 |
| Cenário | `Tirar uma refeição do cardápio` | `47c8b73467dbe8dd` | E1 |
| Cenário | `Precisa de mais depois de comprado` | `ff619d44d6371c77` | E1 |
| Cenário | `Precisa de menos depois de comprado` | `9d12967a25903b80` | E1 |
| Cenário | `Item removido não volta na mesma semana` | `ba95b536f0e31816` | E1 |
| Cenário | `Gerar o cardápio de novo` | `ef72e01046c7a856` | E1 |
| Cenário | `A semana termina` | `30531d1ccbf385a4` | E1 |
| RN | `RN-ALI-COMPRAS-005` | `d25ede89926fad18` | E1 |
| RN | `RN-ALI-COMPRAS-007` | `11adec3b86e41ed3` | E1 |
| RN | `RN-ALI-COMPRAS-008` | `713d2d97052de5fd` | E1 |
| RN | `RN-ALI-COMPRAS-009` | `898969f399e6786a` | E1 |
| Contrato | `codigo/contratos/nutrition/commands/ApproveWeeklyMenu.v1.json` | `5dd29ca38f080cbc` | E1 |
| Contrato | `codigo/contratos/nutrition/commands/DuplicateMeal.v1.json` | `2d15cb2914617cb5` | E1 |
| Contrato | `codigo/contratos/nutrition/queries/GetShoppingList.v1.json` | `319a093f23fa5c47` | E1 |
| Contrato | `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` | `1b02b9ed82c13ac2` | E13 |
| Contrato | `codigo/contratos/nutrition/events/WeeklyMenuUpdated.v1.json` | `6d355a32a045ddfa` | E10 |
| Tela | `alimentacao/ListaDeCompras` | `1b6838ef344da547` | E7 |
| Componente | `Accordion` | `ceea928c8d42482f` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E1 |
| Componente | `Field` | `d52ff7b13a7cc200` | E1 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 |
| Componente | `Skeleton` | `8c231d77db883013` | E1 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E1 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-COMPRAS-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Tirar uma refeição do cardápio | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-003.test.ts` | Local (Vitest) | E11 | passou |
| C01 Tirar uma refeição do cardápio | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCompras003Test.kt` | Local (JVM, Gradle) | E12 | passou |
| C01 Tirar uma refeição do cardápio | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCompras003Tests.swift` | Local (swift test, macOS) | E13 | passou |
| C01 Tirar uma refeição do cardápio | web | mockado | `codigo/apps/web-app/modules/menu/tests/rf-ali-compras-003.test.tsx` | Local (Vitest) | E11 | passou |
| C02 Precisa de mais depois de comprado | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-003.test.ts` | Local (Vitest) | E11 | passou |
| C02 Precisa de mais depois de comprado | and | N/A | N/A — regra do serviço, provada em `ali`; no Android entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C02 Precisa de mais depois de comprado | ios | N/A | N/A — regra do serviço, provada em `ali`; no iPhone entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C02 Precisa de mais depois de comprado | web | N/A | N/A — regra do serviço, provada em `ali`; no web entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C03 Precisa de menos depois de comprado | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-003.test.ts` | Local (Vitest) | E11 | passou |
| C03 Precisa de menos depois de comprado | and | N/A | N/A — regra do serviço, provada em `ali`; no Android entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C03 Precisa de menos depois de comprado | ios | N/A | N/A — regra do serviço, provada em `ali`; no iPhone entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C03 Precisa de menos depois de comprado | web | N/A | N/A — regra do serviço, provada em `ali`; no web entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C04 Item removido não volta na mesma semana | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-003.test.ts` | Local (Vitest) | E11 | passou |
| C04 Item removido não volta na mesma semana | and | N/A | N/A — regra do serviço, provada em `ali`; no Android entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C04 Item removido não volta na mesma semana | ios | N/A | N/A — regra do serviço, provada em `ali`; no iPhone entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C04 Item removido não volta na mesma semana | web | N/A | N/A — regra do serviço, provada em `ali`; no web entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C05 Gerar o cardápio de novo | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-003.test.ts` | Local (Vitest) | E11 | passou |
| C05 Gerar o cardápio de novo | and | N/A | N/A — regra do serviço, provada em `ali`; no Android entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C05 Gerar o cardápio de novo | ios | N/A | N/A — regra do serviço, provada em `ali`; no iPhone entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C05 Gerar o cardápio de novo | web | N/A | N/A — regra do serviço, provada em `ali`; no web entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C06 A semana termina | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-003.test.ts` | Local (Vitest) | E11 | passou |
| C06 A semana termina | and | N/A | N/A — regra do serviço, provada em `ali`; no Android entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C06 A semana termina | ios | N/A | N/A — regra do serviço, provada em `ali`; no iPhone entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C06 A semana termina | web | N/A | N/A — regra do serviço, provada em `ali`; no web entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `0289b969` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#475; `command-side` 214 de 214 e `query-side` 190 de 190 |
| E2 | 2026-12-24 | `3d5d65ab` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#475; módulo `menu` do web-app 85 de 85 |
| E3 | 2026-12-24 | `40ab6e4d` | dev | passou | PR titsch-guilherme/my-family-pal#634; site e API de dev (entrega `a7b552f0`): jornada web `14-lista-de-compras` passou inteira, com os casos E2E deste RF no web |
| E4 | 2026-12-25 | `b6611159` | dev | passou | PR titsch-guilherme/my-family-pal#634; suíte web do 02 no site de dev (entrega `d619c775`), 15 de 15, com a jornada `14-lista-de-compras` |
| E5 | 2026-12-25 | `c92897a44` | Local (Vitest) | passou | PR do web das receitas (branch `claude/project-thread-lr1tbl`): `UpdateMenuMeal` ganhou o campo opcional das quantidades ajustadas (PR 675); command-side (409) e query-side (333) do `servico-alimentacao`, módulo `menu` (101) do web-app |
| E6 | 2026-12-25 | `2ca8c40b6` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#702; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E7 | 2026-12-25 | `671c8f345` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#751; pacote `Menu` do app-ios 96 de 96 |
| E8 | 2026-12-30 | `889289dc3e` | Local (Vitest, nuvem) | passou | [PR 1051](https://github.com/titsch-guilherme/my-family-pal/pull/1051): servico-alimentacao command-side 499 e query-side 365; web-app foods 356, menu 205, recipes 82 e shell 223, sem falha |
| E9 | 2026-12-30 | `53e05ba78d` | Local (JVM, Gradle, nuvem) | passou | [PR 1047](https://github.com/titsch-guilherme/my-family-pal/pull/1047): suíte do módulo 02 no Android, 4.286 testes sem falha |
| E10 | 2026-12-31 | `24e35a763e` | Local (swift test, macOS) | passou | [PR 1029](https://github.com/titsch-guilherme/my-family-pal/pull/1029): Menu 198, Foods 321 e Recipes 73, sem falha |
| E11 | 2027-01-01 | `b609db63b2` | Local (Vitest, nuvem) | passou | [PR 1154](https://github.com/titsch-guilherme/my-family-pal/pull/1154): servico-alimentacao command-side 558 e query-side 369; web-app menu 232, sem falha |
| E12 | 2027-01-01 | `caeb29c984` | CI ci-app-android | passou | [run 53096117126](https://github.com/titsch-guilherme/my-family-pal/actions/runs/53096117126) na `main`, já com o contrato do [PR 1125](https://github.com/titsch-guilherme/my-family-pal/pull/1125) |
| E13 | 2026-12-31 | `538c3a8b8b` | Local (swift test, macOS) | passou | [PR 1127](https://github.com/titsch-guilherme/my-family-pal/pull/1127): pacote `Menu` do app-ios 215 de 215, já com o contrato do PR 1125 |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-24 | validação inicial | C01, C02, C03, C04, C05, C06 | — | E1 |
| V2 | 2026-12-25 | Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` ea8f8908→1bfd1439 | C01, C02, C03, C04, C05, C06 | — | E5 |
| V3 | 2026-12-26 | Tela `alimentacao/ListaDeCompras` 4c24bbb9→1b6838ef | — | C01: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C02: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C03: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C04: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C05: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C06: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF | E7 |
| V4 | 2026-12-31 | só ali, web: Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` 1bfd1439→3e17a70a; Contrato `codigo/contratos/nutrition/events/WeeklyMenuUpdated.v1.json` f5bce598→6d355a32 | C01, C02, C03, C04, C05, C06 | — | E8 |
| V5 | 2026-12-31 | só and: Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em and, ios; Contrato `codigo/contratos/nutrition/events/WeeklyMenuUpdated.v1.json` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E9 |
| V6 | 2026-12-31 | só ios: Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em ios; Contrato `codigo/contratos/nutrition/events/WeeklyMenuUpdated.v1.json` falta em ios | C01, C02, C03, C04, C05, C06 | — | E10 |
| V7 | 2027-01-01 | só ali: Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` 3e17a70a→1b02b9ed | C01, C02, C03, C04, C05, C06 | — | E11 |
| V8 | 2027-01-01 | só web: Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em and, ios, web | C01, C02, C03, C04, C05, C06 | — | E11 |
| V9 | 2027-01-01 | só and: Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E12 |
| V10 | 2027-01-01 | só ios: Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em ios | C01, C02, C03, C04, C05, C06 | — | E13 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
