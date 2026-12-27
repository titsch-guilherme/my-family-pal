---
id: VAL-RF-ALI-COMPRAS-004
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario]
afeta: []
rf: RF-ALI-COMPRAS-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-26
---

# Validação — RF-ALI-COMPRAS-004 Adicionar, editar e remover um item

Requisito: [RF-ALI-COMPRAS-004](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario/README.md#rf-ali-compras-004--adicionar-editar-e-remover-um-item) · capacidade `lista-de-compras` · matriz: [RF-ALI-COMPRAS-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-COMPRAS-004` | `93db14d65ddff93a` | E1 |
| Cenário | `Adicionar vários itens seguidos` | `c72ab68e1e38435b` | E1 |
| Cenário | `Texto vazio` | `8d1fc86de49956a5` | E1 |
| Cenário | `Editar um item escrito` | `83b913c8d22c288a` | E1 |
| Cenário | `Editar um item do cardápio` | `2ff5221805720d2c` | E1 |
| Cenário | `Remover e desfazer` | `ae7b148ee3cacb15` | E1 |
| Cenário | `Lista no limite` | `1d599612450a5579` | E1 |
| RN | `RN-ALI-COMPRAS-002` | `a6960a7de0e4ac08` | E1 |
| RN | `RN-ALI-COMPRAS-008` | `713d2d97052de5fd` | E1 |
| RN | `RN-ALI-COMPRAS-016` | `0b455d403e4492d2` | E1 |
| Contrato | `codigo/contratos/nutrition/commands/AddShoppingItems.v1.json` | `94032edf0395443f` | E1 |
| Contrato | `codigo/contratos/nutrition/commands/RemoveShoppingItem.v1.json` | `2f5ae4beaaa7058d` | E1 |
| Contrato | `codigo/contratos/nutrition/commands/RestoreShoppingItems.v1.json` | `b682459e0f1d862a` | E1 |
| Contrato | `codigo/contratos/nutrition/events/ShoppingListUpdated.v1.json` | `f18338984d67ae87` | E1 |
| Contrato | `codigo/contratos/nutrition/commands/UpdateShoppingItem.v1.json` | `37648dba0636948a` | E1 |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-COMPRAS-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Adicionar vários itens seguidos | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-004.test.ts` | Local (Vitest) | E1 | passou |
| C01 Adicionar vários itens seguidos | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCompras004Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C01 Adicionar vários itens seguidos | web | mockado | `codigo/apps/web-app/modules/menu/tests/rf-ali-compras-004.test.tsx` | Local (Vitest) | E4 | passou |
| C02 Texto vazio | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-004.test.ts` | Local (Vitest) | E1 | passou |
| C02 Texto vazio | ios | mockado (modelo de tela, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCompras004Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C02 Texto vazio | web | mockado | `codigo/apps/web-app/modules/menu/tests/rf-ali-compras-004.test.tsx` | Local (Vitest) | E4 | passou |
| C03 Editar um item escrito | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-004.test.ts` | Local (Vitest) | E1 | passou |
| C03 Editar um item escrito | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCompras004Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C03 Editar um item escrito | web | mockado | `codigo/apps/web-app/modules/menu/tests/rf-ali-compras-004.test.tsx` | Local (Vitest) | E4 | passou |
| C04 Editar um item do cardápio | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-004.test.ts` | Local (Vitest) | E1 | passou |
| C04 Editar um item do cardápio | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCompras004Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C04 Editar um item do cardápio | web | mockado | `codigo/apps/web-app/modules/menu/tests/rf-ali-compras-004.test.tsx` | Local (Vitest) | E4 | passou |
| C05 Remover e desfazer | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-004.test.ts` | Local (Vitest) | E1 | passou |
| C05 Remover e desfazer | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCompras004Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C05 Remover e desfazer | web | mockado | `codigo/apps/web-app/modules/menu/tests/rf-ali-compras-004.test.tsx` | Local (Vitest) | E4 | passou |
| C06 Lista no limite | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-004.test.ts` | Local (Vitest) | E1 | passou |
| C06 Lista no limite | ios | mockado (modelo de tela, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCompras004Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C06 Lista no limite | web | mockado | `codigo/apps/web-app/modules/menu/tests/rf-ali-compras-004.test.tsx` | Local (Vitest) | E4 | passou |
| C01 Adicionar vários itens seguidos | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCompras004Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C02 Texto vazio | and | mockado | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCompras004Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C03 Editar um item escrito | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCompras004Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C04 Editar um item do cardápio | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCompras004Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C05 Remover e desfazer | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCompras004Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C06 Lista no limite | and | mockado | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCompras004Test.kt` | Local (JVM, Gradle) | E6 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `0289b969` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#475; `command-side` 214 de 214 e `query-side` 190 de 190 |
| E2 | 2026-12-24 | `0793f8e7` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#475; módulo `menu` do web-app 84 de 84 |
| E3 | 2026-12-24 | `40ab6e4d` | dev | passou | PR titsch-guilherme/my-family-pal#634; site e API de dev (entrega `a7b552f0`): jornada web `14-lista-de-compras` passou inteira, com os casos E2E deste RF no web |
| E4 | 2026-12-24 | `40ab6e4d` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#634; módulo `menu` do web-app 97 de 97 |
| E5 | 2026-12-25 | `b6611159` | dev | passou | PR titsch-guilherme/my-family-pal#634; suíte web do 02 no site de dev (entrega `d619c775`), 15 de 15, com a jornada `14-lista-de-compras` |
| E6 | 2026-12-25 | `2ca8c40b6` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#702; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E7 | 2026-12-25 | `671c8f345` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#751; pacote `Menu` do app-ios 96 de 96 |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-24 | validação inicial | C01, C02, C03, C04, C05, C06 | — | E1 |
| V2 | 2026-12-26 | Tela `alimentacao/ListaDeCompras` 4c24bbb9→1b6838ef | — | C01: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C02: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C03: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C04: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C05: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C06: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF | E7 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
