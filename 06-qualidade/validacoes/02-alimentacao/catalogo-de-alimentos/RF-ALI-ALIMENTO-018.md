---
id: VAL-RF-ALI-ALIMENTO-018
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario]
afeta: [servico-alimentacao, web-app, app-android]
rf: RF-ALI-ALIMENTO-018
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-ALI-ALIMENTO-018 Cadastrar alimento composto

Requisito: [RF-ALI-ALIMENTO-018](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-018--cadastrar-alimento-composto) · capacidade `catalogo-de-alimentos` · matriz: [RF-ALI-ALIMENTO-018](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-ALI-ALIMENTO-018` | `7ebaea6b4804cb26` | E2 | — |
| Cenário | `Valores pelos ingredientes` | `ac0ddd29534622ff` | E2 | — |
| Cenário | `Aparece na busca do diário` | `0dd85c1d0115cc60` | E2 | — |
| Cenário | `Entra no cardápio no café da manhã e nos lanches` | `dfafe228c312cf09` | E2 | — |
| Cenário | `Entra no cardápio como alimento do dia a dia` | `15758962c18e8110` | E2 | — |
| Cenário | `Ingrediente editado` | `63c752f39d9ba3b9` | E2 | — |
| Cenário | `Sem ingredientes` | `6925697bb003083c` | E2 | — |
| RN | `RN-ALI-ALIMENTO-020` | `258b354a9c023fad` | E8 | — |
| RN | `RN-ALI-ALIMENTO-021` | `5b55b0e7b5ca13dd` | E16 | and, ios |
| Contrato | `codigo/contratos/nutrition/commands/CreateCompositeFood.v1.json` | `7a46ba03712d09b4` | E13 | — |
| Contrato | `codigo/contratos/nutrition/queries/GetFood.v1.json` | `26b293bf63b451fd` | E11 | — |
| Contrato | `codigo/contratos/nutrition/commands/UpdateCompositeFood.v1.json` | `9f8a5b1b492c439a` | E13 | — |
| Tela | `alimentacao/Alimentos` | `c19856513fe42a7e` | E11 | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E2 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 | — |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E2 | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 | — |
| Componente | `Fab` | `721c3d9673ee8979` | E2 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 | — |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | E2 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E2 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 | — |
| Componente | `MacroSplit` | `86205948271f3231` | E2 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E2 | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | E2 | — |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` | E11 | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E2 | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | E2 | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-ALIMENTO-018` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Valores pelos ingredientes | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-018.test.ts` | Local (Vitest) | E15 | passou |
| C01 Valores pelos ingredientes | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-018.test.tsx` | Local (Vitest) | E16 | passou |
| C02 Aparece na busca do diário | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-018.test.ts` | Local (Vitest) | E15 | passou |
| C03 Entra no cardápio no café da manhã e nos lanches | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-018.test.ts` | Local (Vitest) | E15 | passou |
| C03 Entra no cardápio no café da manhã e nos lanches | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-018.test.tsx` | Local (Vitest) | E16 | passou |
| C04 Entra no cardápio como alimento do dia a dia | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-018.test.ts` | Local (Vitest) | E15 | passou |
| C04 Entra no cardápio como alimento do dia a dia | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-018.test.tsx` | Local (Vitest) | E16 | passou |
| C05 Ingrediente editado | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-018.test.ts` | Local (Vitest) | E15 | passou |
| C06 Sem ingredientes | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-018.test.tsx` | Local (Vitest) | E16 | passou |
| C02 Aparece na busca do diário | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-018.test.tsx` | Local (Vitest) | E16 | passou |
| C06 Sem ingredientes | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-018.test.ts` | Local (Vitest) | E15 | passou |
| C05 Ingrediente editado | web | N/A | N/A — quem recalcula o composto é o serviço; o web só mostra os valores que ele devolve | — | — | — |
| C05 Ingrediente editado | and | N/A | N/A — quem recalcula o composto é o serviço; o app só mostra os valores que ele devolve | — | — | — |
| C01 Valores pelos ingredientes | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento018Test.kt` | Local (JVM, Gradle) | E10 | passou |
| C02 Aparece na busca do diário | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento018Test.kt` | Local (JVM, Gradle) | E10 | passou |
| C03 Entra no cardápio no café da manhã e nos lanches | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento018Test.kt` | Local (JVM, Gradle) | E10 | passou |
| C06 Sem ingredientes | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento018Test.kt` | Local (JVM, Gradle) | E10 | passou |
| C04 Entra no cardápio como alimento do dia a dia | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento018Test.kt` | Local (JVM, Gradle) | E10 | passou |
| C01 Valores pelos ingredientes | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento018Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C02 Aparece na busca do diário | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento018Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C03 Entra no cardápio no café da manhã e nos lanches | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento018Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C04 Entra no cardápio como alimento do dia a dia | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento018Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C05 Ingrediente editado | ios | N/A | N/A — quem recalcula o composto é o serviço; o app só mostra os valores que ele devolve | — | — | — |
| C06 Sem ingredientes | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento018Tests.swift` | Local (swift test, macOS) | E12 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `ba1877191` | Local (Vitest) | passou | branch claude/project-thread-2eoqjc (PR do alimento composto, serviço e web); anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-24 | `3b638c1f4` | Local (Vitest) | passou | branch claude/project-thread-2eoqjc (PR do alimento composto, serviço e web); anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-24 | `cd9fb5cd2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#580, com a main do PR 315 (nomes no idioma do app, DEC-347); command-side e query-side do `servico-alimentacao`, módulos `foods` e `menu` do web-app, capturas do web refeitas |
| E4 | 2026-12-24 | `1aa29d300` | Local (Vitest) | passou | PR dos produtos de marca (carga e serviço, DEC-1711): o `QRY-GetFood` ganhou o campo opcional `dataSource`; command-side e query-side do `servico-alimentacao`, módulos `foods` e `menu` do web-app |
| E5 | 2026-12-24 | `48f5b146e` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#620; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E6 | 2026-12-25 | `755ee54c5` | Local (Vitest e JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#620, junção com a `main` do PR 636: casos do RF no command-side e no query-side do `servico-alimentacao`, no módulo `foods` do web-app e no app Android; jornadas Maestro 01 e 02 do módulo passaram no app de `3e5aff0ca` |
| E7 | 2026-12-24 | `9ef9f25c7` | Local (Vitest) | passou | PR dos alimentos do dia a dia (branch `claude/project-thread-2eoqjc`), com a main dos PRs 315 e 580: protótipo da r23 e nomes no idioma do app (DEC-347); command-side e query-side do `servico-alimentacao`, módulos `foods` e `menu` do web-app, capturas do web refeitas |
| E8 | 2026-12-25 | `759a824f2` | Local (Vitest) | passou | PR dos alimentos do dia a dia (branch `claude/project-thread-2eoqjc`), com a main dos PRs 595, 610, 612 e 613; command-side e query-side do `servico-alimentacao`, módulos `foods` e `menu` do web-app, capturas do web refeitas; jornada E2E web 02/15 contra dev (C01, C02, C03, C05 e C06) |
| E9 | 2026-12-25 | `f19c411cf` | Local (Vitest) e dev | passou | PR das jornadas 01, 04, 20 e 22 (branch `claude/jornadas-dos-alimentos-02`): o `QRY-GetFood` ganhou o campo opcional `inFamily` (PR titsch-guilherme/my-family-pal#720); command-side (417) e query-side (344) do `servico-alimentacao`, `foods` (228) e `menu` (112) do web-app; suíte E2E web do 02 contra dev, 25 de 25, com a jornada 15, sobre o deploy-dev 51746306669 (`beb2e362b`) |
| E10 | 2026-12-25 | `99bd39875` | Local (JVM, Gradle) | passou | branch `claude/project-thread-qha5fg` (PR da meta sugerida e do dia a dia no Android); suíte `app-android/unit-jvm` do 02 e capturas do roteiro; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E11 | 2026-12-25 | `3ce1a9a66` | Local (Vitest) | passou | branch `claude/project-thread-u0ky2k` (PR das porções do composto no serviço, RF-ALI-ALIMENTO-021): os contratos do composto ganharam o campo opcional `servings`; command-side (430) e query-side (346) do `servico-alimentacao` |
| E12 | 2026-12-25 | `f153428ee` | Local (swift test, macOS) | passou | PR dos alimentos no iPhone (branch `claude/project-thread-ys3azg`); pacotes `Foods` 227 de 227 do app-ios |
| E13 | 2026-12-31 | `f1686e6b5` | Local (Vitest) | passou | branch `claude/project-thread-ugmvnh` (PR do alimento composto pelo MCP e pelo assistente, DEC-2710): os contratos do composto só mudaram o `x-assistant`; command-side (499) e query-side (365) do `servico-alimentacao`, `api-agente` (794) e `mcp-membros` (130), estes com os serviços reais em memória |
| E14 | 2026-12-31 | `be40f0c5a` | dev | passou | o que foi publicado do PR titsch-guilherme/my-family-pal#1104: jornada `04-assistente-ia/02` do MCP às 19:17 UTC, com conta de teste. `create_composite_food` com 200 g e 100 g ou mL em 4 porções dá porção de 75, e `update_composite_food` para 2 porções e um ingrediente dá 100, conferidos na leitura do alimento |
| E15 | 2026-12-31 | `59f41d00d` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#1125 |
| E16 | 2027-01-01 | `90ab1f90c` | Local (Vitest, nuvem) | passou | [PR 1133](https://github.com/titsch-guilherme/my-family-pal/pull/1133); web-app: foods 397, menu 227, recipes 84, teclado 70, sem falha; capturas da busca e do cardápio acima de 95% |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-24 | validação inicial | C01, C02, C03, C05, C06 | — | E2 |
| V2 | 2026-12-24 | Contrato `codigo/contratos/nutrition/commands/CreateCompositeFood.v1.json` aedf88d3→cd133b7c; Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` 2a65da75→73d0541b; Contrato `codigo/contratos/nutrition/commands/UpdateCompositeFood.v1.json` e9ad2884→28d1b8e2 | C01, C02, C03, C05, C06 | C04: adiado até o PR dos alimentos do dia a dia (DEC-1671) | E3 |
| V3 | 2026-12-24 | RN `RN-ALI-ALIMENTO-020` novo; RN `RN-ALI-ALIMENTO-021` novo; Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` 73d0541b→486cb941; Tela `alimentacao/Alimentos` 91b890bb→b02ff1df | C01, C02, C03, C05, C06 | C04: adiado até o PR dos alimentos do dia a dia (DEC-1671) | E4 |
| V4 | 2026-12-24 | Tela `alimentacao/Alimentos` 91b890bb→cab9c0f0 | C01, C02, C03, C04, C05, C06 | — | E7 |
| V5 | 2026-12-25 | RN `RN-ALI-ALIMENTO-020` novo; RN `RN-ALI-ALIMENTO-021` novo; Tela `alimentacao/Alimentos` cab9c0f0→93d74113 | C01, C02, C03, C04, C05, C06 | — | E8 |
| V6 | 2026-12-25 | só and: Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` 486cb941→c549be9b | — | C01: o QRY-GetFood ganhou só o campo opcional inFamily, que o Android ainda não lê (o leitor ignora campos desconhecidos); C02: o QRY-GetFood ganhou só o campo opcional inFamily, que o Android ainda não lê (o leitor ignora campos desconhecidos); C03: o QRY-GetFood ganhou só o campo opcional inFamily, que o Android ainda não lê (o leitor ignora campos desconhecidos); C04: o QRY-GetFood ganhou só o campo opcional inFamily, que o Android ainda não lê (o leitor ignora campos desconhecidos); C05: o QRY-GetFood ganhou só o campo opcional inFamily, que o Android ainda não lê (o leitor ignora campos desconhecidos); C06: o QRY-GetFood ganhou só o campo opcional inFamily, que o Android ainda não lê (o leitor ignora campos desconhecidos) | E9 |
| V7 | 2026-12-25 | só ali, web: Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` falta em ali, web | C01, C02, C03, C04, C05, C06 | — | E9 |
| V8 | 2026-12-25 | só ali: Contrato `codigo/contratos/nutrition/commands/CreateCompositeFood.v1.json` cd133b7c→6bfc0bef; Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` c549be9b→26b293bf; Contrato `codigo/contratos/nutrition/commands/UpdateCompositeFood.v1.json` 28d1b8e2→683d21d6; Tela `alimentacao/Alimentos` 93d74113→fa94ae5e | C01, C02, C03, C04, C05, C06 | — | E11 |
| V9 | 2026-12-25 | só and, web: Contrato `codigo/contratos/nutrition/commands/CreateCompositeFood.v1.json` falta em and, web; Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` falta em and, web; Contrato `codigo/contratos/nutrition/commands/UpdateCompositeFood.v1.json` falta em and, web; Tela `alimentacao/Alimentos` falta em and, web | — | C01: os contratos do composto ganharam só o campo opcional servings, que o web e o Android ainda não leem nem mandam, e o campo novo da tela é do RF-ALI-ALIMENTO-021; C02: os contratos do composto ganharam só o campo opcional servings, que o web e o Android ainda não leem nem mandam, e o campo novo da tela é do RF-ALI-ALIMENTO-021; C03: os contratos do composto ganharam só o campo opcional servings, que o web e o Android ainda não leem nem mandam, e o campo novo da tela é do RF-ALI-ALIMENTO-021; C04: os contratos do composto ganharam só o campo opcional servings, que o web e o Android ainda não leem nem mandam, e o campo novo da tela é do RF-ALI-ALIMENTO-021; C05: os contratos do composto ganharam só o campo opcional servings, que o web e o Android ainda não leem nem mandam, e o campo novo da tela é do RF-ALI-ALIMENTO-021; C06: os contratos do composto ganharam só o campo opcional servings, que o web e o Android ainda não leem nem mandam, e o campo novo da tela é do RF-ALI-ALIMENTO-021 | E11 |
| V10 | 2026-12-26 | Tela `alimentacao/Alimentos` fa94ae5e→1b4e5ba6; Componente `ScannerFrame` novo | — | C01: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C02: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C03: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C04: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C05: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C06: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF | E11 |
| V11 | 2026-12-26 | Tela `alimentacao/Alimentos` 1b4e5ba6→c1985651 | — | C01: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C02: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C03: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C04: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C05: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C06: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF | E11 |
| V12 | 2026-12-31 | Contrato `codigo/contratos/nutrition/commands/CreateCompositeFood.v1.json` 6bfc0bef→7a46ba03; Contrato `codigo/contratos/nutrition/commands/UpdateCompositeFood.v1.json` 683d21d6→9f8a5b1b | — | C01: o contrato só passou a ser exposto como ferramenta (x-assistant), com a mesma rota, os mesmos campos e o mesmo resultado; C02: o contrato só passou a ser exposto como ferramenta (x-assistant), com a mesma rota, os mesmos campos e o mesmo resultado; C03: o contrato só passou a ser exposto como ferramenta (x-assistant), com a mesma rota, os mesmos campos e o mesmo resultado; C04: o contrato só passou a ser exposto como ferramenta (x-assistant), com a mesma rota, os mesmos campos e o mesmo resultado; C05: o contrato só passou a ser exposto como ferramenta (x-assistant), com a mesma rota, os mesmos campos e o mesmo resultado; C06: o contrato só passou a ser exposto como ferramenta (x-assistant), com a mesma rota, os mesmos campos e o mesmo resultado | E13 |
| V13 | 2026-12-31 | só ali: RN `RN-ALI-ALIMENTO-021` 150df074→5b55b0e7 | C01, C02, C03, C04, C05, C06 | — | E15 |
| V14 | 2027-01-01 | só web: RN `RN-ALI-ALIMENTO-021` falta em and, ios, web | C01, C02, C03, C04, C05, C06 | — | E16 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Serviço, contratos e web. O C04 (alimentos do dia a dia) veio com o PR do `RF-ALI-MACRO-013` (DEC-1671). Escolhas de desenho na DEC-1670. Android e iOS entram nos PRs de cada plataforma; a jornada E2E do web, depois do deploy em dev (DEC-673).
