---
id: VAL-RF-ALI-CARDAPIO-017
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario]
afeta: []
rf: RF-ALI-CARDAPIO-017
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-ALI-CARDAPIO-017 Mudar os ingredientes flexíveis no lugar da porção

Requisito: [RF-ALI-CARDAPIO-017](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-017--mudar-os-ingredientes-flexíveis-no-lugar-da-porção) · capacidade `cardapio-semanal` · matriz: [RF-ALI-CARDAPIO-017](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-ALI-CARDAPIO-017` | `752c5f8927fa95c4` | E1 | — |
| Cenário | `Receita com flexível fica em 1 porção` | `5e57a80a52bf3506` | E1 | — |
| Cenário | `Receita sem flexível continua mudando a porção` | `e249d1ec380a3c9b` | E1 | — |
| Cenário | `Quando os flexíveis não bastam` | `e638310df419afc1` | E1 | — |
| Cenário | `Trocar por uma receita com flexível` | `604ab761282ea0d2` | E1 | — |
| Cenário | `Porção mudada à mão` | `87e988addb716d76` | E1 | — |
| Cenário | `Cardápio de antes da mudança` | `fb7021df568b00a0` | E1 | — |
| RN | `RN-ALI-CARDAPIO-019` | `e9de72174217d33c` | E7 | and, ios |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `de0288b96110a449` | E7 | and, ios |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `a891ebebae4b38fd` | E7 | and, ios |
| Contrato | `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` | `1b02b9ed82c13ac2` | E7 | and, ios |
| Tela | `alimentacao/Cardapio` | `7519d96c2a45cc80` | E8 | and, ios |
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
| Fluxo | `alimentacao/02-planejar-a-semana` | `fee2a7d9a80f6abf` | E7 | and, ios |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-CARDAPIO-017` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Receita com flexível fica em 1 porção | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-017.test.ts` | Local (Vitest) | E6 | passou |
| C01 Receita com flexível fica em 1 porção | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-017.test.tsx` | Local (Vitest) | E8 | passou |
| C02 Receita sem flexível continua mudando a porção | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-017.test.ts` | Local (Vitest) | E6 | passou |
| C02 Receita sem flexível continua mudando a porção | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-017.test.tsx` | Local (Vitest) | E8 | passou |
| C03 Quando os flexíveis não bastam | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-017.test.ts` | Local (Vitest) | E6 | passou |
| C03 Quando os flexíveis não bastam | web | N/A | N/A — quem calcula é o gerador, no serviço; provado em `ali` | — | — | — |
| C04 Trocar por uma receita com flexível | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-017.test.ts` | Local (Vitest) | E6 | passou |
| C04 Trocar por uma receita com flexível | web | N/A | N/A — a troca é calculada no serviço e a tela mostra o que ele devolve; provado em `ali` | — | — | — |
| C05 Porção mudada à mão | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-017.test.ts` | Local (Vitest) | E6 | passou |
| C05 Porção mudada à mão | web | N/A | N/A — o que acontece com os flexíveis é calculado no serviço; a barra da porção está no RF-ALI-CARDAPIO-015 | — | — | — |
| C06 Cardápio de antes da mudança | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-017.test.ts` | Local (Vitest) | E6 | passou |
| C06 Cardápio de antes da mudança | web | N/A | N/A — o cardápio antigo é lido como estava, no serviço; provado em `ali` | — | — | — |
| C02 Receita sem flexível continua mudando a porção | and | N/A | N/A — conta do serviço, provada em `ali`; a tela só mostra o resultado | — | — | — |
| C03 Quando os flexíveis não bastam | and | N/A | N/A — conta do serviço, provada em `ali`; a tela só mostra o resultado | — | — | — |
| C05 Porção mudada à mão | and | N/A | N/A — conta do serviço, provada em `ali`; a tela só mostra o resultado | — | — | — |
| C06 Cardápio de antes da mudança | and | N/A | N/A — regra do serviço, provada em `ali`; a tela mostra o cardápio como foi guardado | — | — | — |
| C01 Receita com flexível fica em 1 porção | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio017Test.kt` | Local (JVM, Gradle) | E3 | passou |
| C04 Trocar por uma receita com flexível | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio017Test.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Receita sem flexível continua mudando a porção | ios | N/A | N/A — conta do serviço, provada em `ali`; a tela só mostra o resultado | — | — | — |
| C03 Quando os flexíveis não bastam | ios | N/A | N/A — conta do serviço, provada em `ali`; a tela só mostra o resultado | — | — | — |
| C05 Porção mudada à mão | ios | N/A | N/A — conta do serviço, provada em `ali`; a tela só mostra o resultado | — | — | — |
| C06 Cardápio de antes da mudança | ios | N/A | N/A — regra do serviço, provada em `ali`; a tela mostra o cardápio como foi guardado | — | — | — |
| C01 Receita com flexível fica em 1 porção | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio017Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C04 Trocar por uma receita com flexível | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio017Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C01 Receita com flexível fica em 1 porção | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev (Maestro, simulador) | E5 | passou |
| C04 Trocar por uma receita com flexível | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/19-ingrediente-flexivel.yaml` | dev (Maestro, simulador) | E5 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-28 | `9a91fa2a6` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#966; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-28 | `732b0a66f4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#983; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-28 | `568a69ec92` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#976, com a main do PR 983 (até 60 avisos e `empty-meal` nos contratos): suíte do módulo 02 inteira no Android, 3.911 testes; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E4 | 2026-12-30 | `9215b126ca` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1029; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E5 | 2026-12-30 | `61d04aecf7` | dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | PR titsch-guilherme/my-family-pal#1029: jornada 02/19 passou; o app é o de `61d04aecf7`; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E6 | 2026-12-31 | `59f41d00d` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#1125 |
| E7 | 2027-01-01 | `90ab1f90c` | Local (Vitest, nuvem) | passou | [PR 1133](https://github.com/titsch-guilherme/my-family-pal/pull/1133); web-app: foods 397, menu 227, recipes 84, teclado 70, sem falha; capturas da busca e do cardápio acima de 95% |
| E8 | 2027-01-01 | `b6c75b37fa` | Local (Vitest, nuvem) | passou | [PR 1214](https://github.com/titsch-guilherme/my-family-pal/pull/1214), rodada r43: suítes `web-app/foods` 436, `web-app/menu` 256 e `web-app/recipes` 84, sem falha; capturas das telas mudadas refeitas |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-28 | validação inicial | C01, C02, C03, C04, C05, C06 | — | E1 |
| V2 | 2026-12-28 | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` 9fdac01a→dcec9ebe; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` e57a82df→92f8b102; Tela `alimentacao/Cardapio` ba6f6f10→75abd7f9 | C01, C02, C03, C04, C05, C06 | — | E2 |
| V3 | 2026-12-31 | só ali: RN `RN-ALI-CARDAPIO-019` d9b8a7c5→e9de7217; Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` dcec9ebe→de0288b9; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` 92f8b102→a891ebeb; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` 3e17a70a→1b02b9ed; Tela `alimentacao/Cardapio` 75abd7f9→6a365010; Fluxo `alimentacao/02-planejar-a-semana` aada71a3→fee2a7d9 | C01, C02, C03, C04, C05, C06 | — | E6 |
| V4 | 2027-01-01 | só web: RN `RN-ALI-CARDAPIO-019` falta em and, ios, web; Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em and, ios, web; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em and, ios, web; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em and, ios, web; Tela `alimentacao/Cardapio` falta em and, ios, web; Fluxo `alimentacao/02-planejar-a-semana` falta em and, ios, web | C01, C02, C03, C04, C05, C06 | — | E7 |
| V5 | 2027-01-01 | só web: RN `RN-ALI-CARDAPIO-019` falta em and, ios; Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em and, ios; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em and, ios; Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` falta em and, ios; Tela `alimentacao/Cardapio` 6a365010→7519d96c; Fluxo `alimentacao/02-planejar-a-semana` falta em and, ios | C01, C02 | C03: no web a tela mostra o que o serviço devolve, e este PR não muda o serviço nem esse passo; C04: no web a tela mostra o que o serviço devolve, e este PR não muda o serviço nem esse passo; C05: no web a tela mostra o que o serviço devolve, e este PR não muda o serviço nem esse passo; C06: no web a tela mostra o que o serviço devolve, e este PR não muda o serviço nem esse passo | E8 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
