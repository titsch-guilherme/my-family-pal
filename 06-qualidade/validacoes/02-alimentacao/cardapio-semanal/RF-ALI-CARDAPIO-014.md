---
id: VAL-RF-ALI-CARDAPIO-014
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
rf: RF-ALI-CARDAPIO-014
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-ALI-CARDAPIO-014 Ajustar os ingredientes flexíveis à meta de cada membro

Requisito: [RF-ALI-CARDAPIO-014](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-014--ajustar-os-ingredientes-flexíveis-à-meta-de-cada-membro) · capacidade `cardapio-semanal` · matriz: [RF-ALI-CARDAPIO-014](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-CARDAPIO-014` | `2bbd50fa275f67ce` | — |
| Cenário | `Ajuste distribuído no dia` | `54d676b5c5303876` | — |
| Cenário | `Dia que já atende a meta` | `3c389724fb74a8f8` | — |
| Cenário | `Só o que precisa muda` | `91245b77673cc1bb` | — |
| Cenário | `Diminuir quando passa da meta` | `cb29c016e6613709` | — |
| Cenário | `Limite do ajuste` | `b4406d2f11be8419` | — |
| Cenário | `Membro sem meta` | `b2b7f9573bad480a` | — |
| Cenário | `Ver as próprias quantidades` | `139143eee0571648` | — |
| Cenário | `Ver as quantidades de todos e o total a preparar` | `8d04b0163a18655e` | — |
| Cenário | `Mudar uma quantidade à mão` | `63e16b61961eb29d` | — |
| Cenário | `Registrar o que estava no cardápio` | `31f3ff8ac5a3a73a` | — |
| Cenário | `Receita sem ingrediente flexível` | `d77a63a4052d3528` | — |
| RN | `RN-ALI-CARDAPIO-017` | `3ef32615a20fc815` | — |
| RN | `RN-ALI-CARDAPIO-018` | `721f23686c2651bc` | — |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `3a8813e230071cd8` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `cf00d232e700eda2` | — |
| Contrato | `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` | `48ccb430b8c257b7` | — |
| Contrato | `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` | `1bfd143954422b0b` | — |
| Tela | `alimentacao/Cardapio` | `c3860d37b297df52` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `BannerStack` | `9d22d682b2284825` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MealCard` | `9641d3c1801d0c47` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `SetupGuide` | `90d8ae17502a4a3c` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-CARDAPIO-014` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ajuste distribuído no dia | and, ios, web |  |  |  |  |  |
| C02 Dia que já atende a meta | and, ios, web |  |  |  |  |  |
| C03 Só o que precisa muda | and, ios, web |  |  |  |  |  |
| C04 Diminuir quando passa da meta | and, ios, web |  |  |  |  |  |
| C05 Limite do ajuste | and, ios, web |  |  |  |  |  |
| C06 Membro sem meta | and, ios, web |  |  |  |  |  |
| C07 Ver as próprias quantidades | and, ios, web |  |  |  |  |  |
| C08 Ver as quantidades de todos e o total a preparar | and, ios, web |  |  |  |  |  |
| C09 Mudar uma quantidade à mão | and, ios, web |  |  |  |  |  |
| C10 Registrar o que estava no cardápio | and, ios, web |  |  |  |  |  |
| C11 Receita sem ingrediente flexível | and, ios, web |  |  |  |  |  |
| C01 Ajuste distribuído no dia | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dia que já atende a meta | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` | Local (Vitest) | E1 | passou |
| C03 Só o que precisa muda | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` | Local (Vitest) | E1 | passou |
| C04 Diminuir quando passa da meta | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` | Local (Vitest) | E1 | passou |
| C05 Limite do ajuste | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` | Local (Vitest) | E1 | passou |
| C06 Membro sem meta | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` | Local (Vitest) | E1 | passou |
| C07 Ver as próprias quantidades | ali | N/A | N/A — a quantidade do membro sai em `QRY-GetWeeklyMenu` (C08); mostrar no cartão é das telas | — | — | — |
| C08 Ver as quantidades de todos e o total a preparar | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-014.test.ts` | Local (Vitest) | E1 | passou |
| C09 Mudar uma quantidade à mão | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` | Local (Vitest) | E1 | passou |
| C10 Registrar o que estava no cardápio | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` | Local (Vitest) | E1 | passou |
| C11 Receita sem ingrediente flexível | ali | unitário (Vitest) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-25 | `afc2cfe12` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#675; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
