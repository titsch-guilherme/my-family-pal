---
id: VAL-RF-ALI-COMPRAS-002
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario]
afeta: []
rf: RF-ALI-COMPRAS-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-ALI-COMPRAS-002 Receber na lista os ingredientes do cardápio aprovado

Requisito: [RF-ALI-COMPRAS-002](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario/README.md#rf-ali-compras-002--receber-na-lista-os-ingredientes-do-cardápio-aprovado) · capacidade `lista-de-compras` · matriz: [RF-ALI-COMPRAS-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-ALI-COMPRAS-002` | `cbf719a50987af13` | E1 | — |
| Cenário | `Aprovar o cardápio preenche a lista` | `2c773ba1f2f2139d` | E1 | — |
| Cenário | `Rascunho não mexe na lista` | `6c3cb85e0847f74f` | E1 | — |
| Cenário | `O mesmo alimento em duas receitas` | `5335286ae7897f5f` | E1 | — |
| Cenário | `Aprovar no meio da semana` | `ac79a8f51e27151a` | E1 | — |
| Cenário | `Ingrediente flexível ajustado` | `2253919a6ad33536` | E1 | — |
| Cenário | `Unidade configurada no app` | `cb97859f9d23405e` | E1 | — |
| RN | `RN-ALI-COMPRAS-002` | `a6960a7de0e4ac08` | E1 | — |
| RN | `RN-ALI-COMPRAS-003` | `af042c941d552439` | E1 | — |
| RN | `RN-ALI-COMPRAS-004` | `c06aa2b396c0fac1` | E1 | — |
| RN | `RN-ALI-COMPRAS-005` | `d25ede89926fad18` | E1 | — |
| RN | `RN-ALI-COMPRAS-006` | `656b26995f3adb53` | E1 | — |
| Contrato | `codigo/contratos/nutrition/commands/ApproveWeeklyMenu.v1.json` | `5dd29ca38f080cbc` | E1 | — |
| Contrato | `codigo/contratos/nutrition/queries/GetShoppingList.v1.json` | `319a093f23fa5c47` | E1 | — |
| Contrato | `codigo/contratos/nutrition/commands/PrepareShoppingList.v1.json` | `736ee1280774420a` | E1 | — |
| Contrato | `codigo/contratos/nutrition/events/WeeklyMenuApproved.v1.json` | `7d87be2ae0a1240e` | E1 | — |
| Tela | `alimentacao/Cardapio` | `e7483a7e2f2c5d33` | E8 | ios |
| Tela | `alimentacao/ListaDeCompras` | `4c24bbb93344952c` | E1 | — |
| Componente | `Accordion` | `ceea928c8d42482f` | E1 | — |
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
| Componente | `Field` | `d52ff7b13a7cc200` | E1 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E1 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 | — |
| Componente | `MealCard` | `9641d3c1801d0c47` | E1 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E1 | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E1 | — |
| Componente | `SetupGuide` | `90d8ae17502a4a3c` | E1 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 | — |
| Componente | `Skeleton` | `8c231d77db883013` | E1 | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | E1 | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-COMPRAS-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Aprovar o cardápio preenche a lista | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-002.test.ts` | Local (Vitest) | E7 | passou |
| C01 Aprovar o cardápio preenche a lista | ios | N/A | N/A — sem código ainda: o teste entra no PR da plataforma que implementar | — | — | — |
| C01 Aprovar o cardápio preenche a lista | web | mockado | `codigo/apps/web-app/modules/menu/tests/rf-ali-compras-002.test.tsx` | Local (Vitest) | E7 | passou |
| C02 Rascunho não mexe na lista | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-002.test.ts` | Local (Vitest) | E7 | passou |
| C02 Rascunho não mexe na lista | ios | N/A | N/A — sem código ainda: o teste entra no PR da plataforma que implementar | — | — | — |
| C02 Rascunho não mexe na lista | and | N/A | N/A — regra do serviço, provada em `ali`; no Android entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C02 Rascunho não mexe na lista | web | N/A | N/A — regra do serviço, provada em `ali`; no web entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C03 O mesmo alimento em duas receitas | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-002.test.ts` | Local (Vitest) | E7 | passou |
| C03 O mesmo alimento em duas receitas | ios | N/A | N/A — sem código ainda: o teste entra no PR da plataforma que implementar | — | — | — |
| C03 O mesmo alimento em duas receitas | and | N/A | N/A — regra do serviço, provada em `ali`; no Android entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C03 O mesmo alimento em duas receitas | web | N/A | N/A — regra do serviço, provada em `ali`; no web entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C04 Aprovar no meio da semana | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-002.test.ts` | Local (Vitest) | E7 | passou |
| C04 Aprovar no meio da semana | ios | N/A | N/A — sem código ainda: o teste entra no PR da plataforma que implementar | — | — | — |
| C04 Aprovar no meio da semana | and | N/A | N/A — regra do serviço, provada em `ali`; no Android entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C04 Aprovar no meio da semana | web | N/A | N/A — regra do serviço, provada em `ali`; no web entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C05 Ingrediente flexível ajustado | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-002.test.ts` | Local (Vitest) | E7 | passou |
| C05 Ingrediente flexível ajustado | ios | N/A | N/A — sem código ainda: o teste entra no PR da plataforma que implementar | — | — | — |
| C05 Ingrediente flexível ajustado | and | N/A | N/A — regra do serviço, provada em `ali`; no Android entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C05 Ingrediente flexível ajustado | web | N/A | N/A — regra do serviço, provada em `ali`; no web entra na jornada E2E depois do merge em dev (DEC-673) | — | — | — |
| C06 Unidade configurada no app | ali | N/A | N/A — a conversão para oz é do cliente; o serviço guarda g e mL (ADR-0047) | — | — | — |
| C06 Unidade configurada no app | ios | N/A | N/A — sem código ainda: o teste entra no PR da plataforma que implementar | — | — | — |
| C06 Unidade configurada no app | web | mockado | `codigo/apps/web-app/modules/menu/tests/rf-ali-compras-002.test.tsx` | Local (Vitest) | E7 | passou |
| C01 Aprovar o cardápio preenche a lista | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCompras002Test.kt` | Local (JVM, Gradle) | E8 | passou |
| C06 Unidade configurada no app | and | mockado | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCompras002Test.kt` | Local (JVM, Gradle) | E8 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `0289b969` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#475; `command-side` 214 de 214 e `query-side` 190 de 190 |
| E2 | 2026-12-24 | `0793f8e7` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#475; módulo `menu` do web-app 84 de 84 |
| E3 | 2026-12-24 | `ea7ba246` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#475, com a `main` em `141fb32f`; `command-side` 214 de 214, `query-side` 190 de 190 e módulo `menu` do web-app 86 de 86 |
| E4 | 2026-12-24 | `40ab6e4d` | dev | passou | PR titsch-guilherme/my-family-pal#634; site e API de dev (entrega `a7b552f0`): jornada web `14-lista-de-compras` passou inteira, com os casos E2E deste RF no web |
| E5 | 2026-12-25 | `b6611159` | dev | passou | PR titsch-guilherme/my-family-pal#634; suíte web do 02 no site de dev (entrega `d619c775`), 15 de 15, com a jornada `14-lista-de-compras` |
| E6 | 2026-12-25 | `2ca8c40b6` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#702; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E7 | 2026-12-25 | `9b5266fc1` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#770; `command-side` 423 de 423, `query-side` 345 de 345 e módulo `menu` do web-app 124 de 124. O protótipo do Cardápio só ganhou as marcas de meta atendida (r28); nada mudou na lista de compras |
| E8 | 2026-12-25 | `375c48ca0` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#749; suíte `unit-jvm` do 02, 2.878 de 2.878, com as seis capturas de `compras-lista` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-24 | validação inicial | C01, C02, C03, C04, C05, C06 | — | E1 |
| V2 | 2026-12-24 | Tela `alimentacao/Cardapio` 0b7b890f→c3860d37 | C01, C02, C03, C04, C05, C06 | — | E3 |
| V3 | 2026-12-25 | só ali, web: Tela `alimentacao/Cardapio` c3860d37→e7483a7e | C01, C02, C03, C04, C05, C06 | — | E7 |
| V4 | 2026-12-25 | só and: Tela `alimentacao/Cardapio` falta em and, ios | C01, C02, C03, C04, C05, C06 | — | E8 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
