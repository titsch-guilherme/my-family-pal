---
id: VAL-RF-ALI-COMPRAS-005
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario]
afeta: []
rf: RF-ALI-COMPRAS-005
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-26
---

# Validação — RF-ALI-COMPRAS-005 Marcar como comprado e desmarcar

Requisito: [RF-ALI-COMPRAS-005](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario/README.md#rf-ali-compras-005--marcar-como-comprado-e-desmarcar) · capacidade `lista-de-compras` · matriz: [RF-ALI-COMPRAS-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-COMPRAS-005` | `470d8952992a92a8` | E1 |
| Cenário | `Marcar um item` | `61d5d1fb2eb3ac8d` | E1 |
| Cenário | `Ver os comprados` | `166bf3e67556fed9` | E1 |
| Cenário | `Desmarcar` | `7631fc11030ac026` | E1 |
| Cenário | `Duas pessoas marcando ao mesmo tempo` | `e1688c1b55095ebf` | E1 |
| RN | `RN-ALI-COMPRAS-010` | `8d9abbb067560e74` | E1 |
| RN | `RN-ALI-COMPRAS-014` | `b8f61a504fa7d917` | E1 |
| Contrato | `codigo/contratos/nutrition/commands/SetShoppingItemsChecked.v1.json` | `e2d2904802e9e2bf` | E1 |
| Contrato | `codigo/contratos/nutrition/events/ShoppingListUpdated.v1.json` | `f18338984d67ae87` | E1 |
| Tela | `alimentacao/ListaDeCompras` | `1b6838ef344da547` | E6 |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-COMPRAS-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Marcar um item | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-005.test.ts` | Local (Vitest) | E1 | passou |
| C01 Marcar um item | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCompras005Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C01 Marcar um item | web | mockado | `codigo/apps/web-app/modules/menu/tests/rf-ali-compras-005.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Ver os comprados | ali | N/A | N/A — abrir os comprados é só da tela | — | — | — |
| C02 Ver os comprados | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCompras005Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C02 Ver os comprados | web | mockado | `codigo/apps/web-app/modules/menu/tests/rf-ali-compras-005.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Desmarcar | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-005.test.ts` | Local (Vitest) | E1 | passou |
| C03 Desmarcar | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCompras005Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C03 Desmarcar | web | mockado | `codigo/apps/web-app/modules/menu/tests/rf-ali-compras-005.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Duas pessoas marcando ao mesmo tempo | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-005.test.ts` | Local (Vitest) | E1 | passou |
| C04 Duas pessoas marcando ao mesmo tempo | ios | N/A | N/A — regra do serviço, provada em `ali`; no iPhone entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C04 Duas pessoas marcando ao mesmo tempo | and | N/A | N/A — regra do serviço, provada em `ali`; no Android entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C04 Duas pessoas marcando ao mesmo tempo | web | N/A | N/A — regra do serviço, provada em `ali`; no web entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C01 Marcar um item | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCompras005Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C02 Ver os comprados | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCompras005Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C03 Desmarcar | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCompras005Test.kt` | Local (JVM, Gradle) | E5 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `0289b969` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#475; `command-side` 214 de 214 e `query-side` 190 de 190 |
| E2 | 2026-12-24 | `0793f8e7` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#475; módulo `menu` do web-app 84 de 84 |
| E3 | 2026-12-24 | `40ab6e4d` | dev | passou | PR titsch-guilherme/my-family-pal#634; site e API de dev (entrega `a7b552f0`): jornada web `14-lista-de-compras` passou inteira, com os casos E2E deste RF no web |
| E4 | 2026-12-25 | `b6611159` | dev | passou | PR titsch-guilherme/my-family-pal#634; suíte web do 02 no site de dev (entrega `d619c775`), 15 de 15, com a jornada `14-lista-de-compras` |
| E5 | 2026-12-25 | `2ca8c40b6` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#702; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E6 | 2026-12-25 | `671c8f345` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#751; pacote `Menu` do app-ios 96 de 96 |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-24 | validação inicial | C01, C02, C03, C04 | — | E1 |
| V2 | 2026-12-26 | Tela `alimentacao/ListaDeCompras` 4c24bbb9→1b6838ef | — | C01: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C02: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C03: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C04: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF | E6 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
