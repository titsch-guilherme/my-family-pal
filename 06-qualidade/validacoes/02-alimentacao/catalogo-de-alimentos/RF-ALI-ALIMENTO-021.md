---
id: VAL-RF-ALI-ALIMENTO-021
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario]
afeta: []
rf: RF-ALI-ALIMENTO-021
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-ALI-ALIMENTO-021 Dividir o alimento composto em porções

Requisito: [RF-ALI-ALIMENTO-021](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-021--dividir-o-alimento-composto-em-porções) · capacidade `catalogo-de-alimentos` · matriz: [RF-ALI-ALIMENTO-021](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-ALIMENTO-021` | `95b06425c92ca68d` | E1 |
| Cenário | `Panela dividida em porções` | `4de5dcade150163f` | E1 |
| Cenário | `Registrar uma porção no diário` | `60de922617e7a6b7` | E1 |
| Cenário | `Uma porção quando nada é informado` | `c855afa3b56e6d1a` | E1 |
| Cenário | `Mudar as porções de um alimento que já existe` | `bae57f26c8c3eba3` | E1 |
| Cenário | `Número de porções inválido` | `bc8e4b859295999c` | E1 |
| Cenário | `Só a parte da porção na lista de compras` | `42764152571fec5e` | E1 |
| RN | `RN-ALI-ALIMENTO-023` | `c4f6e4145675ed4c` | E1 |
| Contrato | `codigo/contratos/nutrition/commands/CreateCompositeFood.v1.json` | `7a46ba03712d09b4` | E6 |
| Contrato | `codigo/contratos/nutrition/queries/GetFood.v1.json` | `26b293bf63b451fd` | E1 |
| Contrato | `codigo/contratos/nutrition/commands/UpdateCompositeFood.v1.json` | `9f8a5b1b492c439a` | E6 |
| Tela | `alimentacao/Alimentos` | `c19856513fe42a7e` | E4 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E1 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E1 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E1 |
| Componente | `Fab` | `721c3d9673ee8979` | E1 |
| Componente | `Field` | `d52ff7b13a7cc200` | E1 |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | E1 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 |
| Componente | `MacroSplit` | `86205948271f3231` | E1 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | E1 |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` | E4 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E1 |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E1 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-ALIMENTO-021` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Panela dividida em porções | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-021.test.ts` | Local (Vitest) | E1 | passou |
| C02 Registrar uma porção no diário | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-021.test.ts` | Local (Vitest) | E1 | passou |
| C03 Uma porção quando nada é informado | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-021.test.ts` | Local (Vitest) | E1 | passou |
| C04 Mudar as porções de um alimento que já existe | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-021.test.ts` | Local (Vitest) | E1 | passou |
| C05 Número de porções inválido | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-021.test.ts` | Local (Vitest) | E1 | passou |
| C06 Só a parte da porção na lista de compras | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-021.test.ts` | Local (Vitest) | E1 | passou |
| C01 Panela dividida em porções | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-021.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Registrar uma porção no diário | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-021.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Uma porção quando nada é informado | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-021.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Mudar as porções de um alimento que já existe | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-021.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Número de porções inválido | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-021.test.tsx` | Local (Vitest) | E2 | passou |
| C06 Só a parte da porção na lista de compras | web | N/A | N/A — a lista de compras é montada pelo serviço; o web só mostra o que ele devolve | — | — | — |
| C01 Panela dividida em porções | web | E2E | `codigo/e2e-web/journeys/02-alimentacao/25-porcoes-do-alimento-composto.spec.mjs` | dev (Playwright) | E4 | passou |
| C02 Registrar uma porção no diário | web | E2E | `codigo/e2e-web/journeys/02-alimentacao/25-porcoes-do-alimento-composto.spec.mjs` | dev (Playwright) | E4 | passou |
| C04 Mudar as porções de um alimento que já existe | web | E2E | `codigo/e2e-web/journeys/02-alimentacao/25-porcoes-do-alimento-composto.spec.mjs` | dev (Playwright) | E4 | passou |
| C05 Número de porções inválido | web | E2E | `codigo/e2e-web/journeys/02-alimentacao/25-porcoes-do-alimento-composto.spec.mjs` | dev (Playwright) | E4 | passou |
| C01 Panela dividida em porções | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento021Test.kt` | Local (JVM) | E3 | passou |
| C02 Registrar uma porção no diário | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento021Test.kt` | Local (JVM) | E3 | passou |
| C03 Uma porção quando nada é informado | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento021Test.kt` | Local (JVM) | E3 | passou |
| C04 Mudar as porções de um alimento que já existe | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento021Test.kt` | Local (JVM) | E3 | passou |
| C05 Número de porções inválido | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento021Test.kt` | Local (JVM) | E3 | passou |
| C06 Só a parte da porção na lista de compras | and | N/A | N/A — a lista de compras é montada pelo serviço; o app só mostra o que ele devolve | — | — | — |
| C01 Panela dividida em porções | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento021Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C02 Registrar uma porção no diário | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento021Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C03 Uma porção quando nada é informado | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento021Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C04 Mudar as porções de um alimento que já existe | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento021Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C05 Número de porções inválido | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento021Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C06 Só a parte da porção na lista de compras | ios | N/A | N/A — a lista de compras é montada pelo serviço; o app só mostra o que ele devolve | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-25 | `3ce1a9a66` | Local (Vitest) | passou | branch `claude/project-thread-u0ky2k` (PR das porções do composto no serviço): command-side (430) e query-side (346) do `servico-alimentacao` e contratos (625) |
| E2 | 2026-12-25 | `c3857a1f7` | Local (Vitest) | passou | branch `claude/project-thread-u0ky2k` (PR das porções do composto no web): suíte do web-app do 02 e capturas do roteiro refeitas |
| E3 | 2026-12-25 | `8e4fdb529` | Local (JVM) | passou | PR das porções do composto no Android: suíte unit-jvm do app (2908) e capturas do roteiro refeitas |
| E4 | 2026-12-25 | `911109f01` | Local (Vitest) e dev | passou | PR do plural das medidas no web (DIV-2032): módulos `foods` (256) e `menu` (127) do web-app, capturas dos alimentos e do diário refeitas e jornada E2E web 02/25 contra dev, com o web do PR titsch-guilherme/my-family-pal#784 |
| E5 | 2026-12-25 | `f153428ee` | Local (swift test, macOS) | passou | PR dos alimentos no iPhone (branch `claude/project-thread-ys3azg`); pacotes `Foods` 227 de 227 do app-ios |
| E6 | 2026-12-31 | `f1686e6b5` | Local (Vitest) | passou | branch `claude/project-thread-ugmvnh` (PR do alimento composto pelo MCP e pelo assistente, DEC-2710): os contratos do composto só mudaram o `x-assistant`; command-side (499) e query-side (365) do `servico-alimentacao`, `api-agente` (794) e `mcp-membros` (130), estes com os serviços reais em memória |
| E7 | 2026-12-31 | `be40f0c5a` | dev | passou | o que foi publicado do PR titsch-guilherme/my-family-pal#1104: jornada `04-assistente-ia/02` do MCP às 19:17 UTC, com conta de teste. `create_composite_food` com 200 g e 100 g ou mL em 4 porções dá porção de 75, e `update_composite_food` para 2 porções e um ingrediente dá 100, conferidos na leitura do alimento |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-25 | validação inicial | C01, C02, C03, C04, C05, C06 | — | E1 |
| V2 | 2026-12-26 | Tela `alimentacao/Alimentos` fa94ae5e→1b4e5ba6; Componente `ScannerFrame` novo | — | C01: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C02: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C03: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C04: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C05: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C06: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF | E4 |
| V3 | 2026-12-26 | Tela `alimentacao/Alimentos` 1b4e5ba6→c1985651 | — | C01: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C02: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C03: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C04: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C05: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C06: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF | E4 |
| V4 | 2026-12-31 | Contrato `codigo/contratos/nutrition/commands/CreateCompositeFood.v1.json` 6bfc0bef→7a46ba03; Contrato `codigo/contratos/nutrition/commands/UpdateCompositeFood.v1.json` 683d21d6→9f8a5b1b | — | C01: o contrato só passou a ser exposto como ferramenta (x-assistant), com a mesma rota, os mesmos campos e o mesmo resultado; C02: o contrato só passou a ser exposto como ferramenta (x-assistant), com a mesma rota, os mesmos campos e o mesmo resultado; C03: o contrato só passou a ser exposto como ferramenta (x-assistant), com a mesma rota, os mesmos campos e o mesmo resultado; C04: o contrato só passou a ser exposto como ferramenta (x-assistant), com a mesma rota, os mesmos campos e o mesmo resultado; C05: o contrato só passou a ser exposto como ferramenta (x-assistant), com a mesma rota, os mesmos campos e o mesmo resultado; C06: o contrato só passou a ser exposto como ferramenta (x-assistant), com a mesma rota, os mesmos campos e o mesmo resultado | E6 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
