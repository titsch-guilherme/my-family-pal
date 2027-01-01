---
id: VAL-RF-ALI-ALIMENTO-020
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
rf: RF-ALI-ALIMENTO-020
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-ALI-ALIMENTO-020 Usar um produto de marca do Open Food Facts

Requisito: [RF-ALI-ALIMENTO-020](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-020--usar-um-produto-de-marca-do-open-food-facts) · capacidade `catalogo-de-alimentos` · matriz: [RF-ALI-ALIMENTO-020](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-ALI-ALIMENTO-020` | `ec4c882b4c26ee21` | E1 | — |
| Cenário | `Fonte do produto no detalhe` | `52a334718cc87cd2` | E8 | — |
| Cenário | `A cópia da família mantém a fonte` | `25b81b1e17946595` | E1 | — |
| Cenário | `Alérgenos que a fonte não informa` | `159dc5ec05c78470` | E1 | — |
| Cenário | `Alimento genérico antes do produto de marca` | `2c0c4ba5d71e3fc1` | E1 | — |
| Cenário | `Mesmo código nas duas fontes` | `c21a826d415e156f` | E1 | — |
| Cenário | `Nome do produto em português` | `9ba1418ccc23d37f` | E1 | — |
| Cenário | `Produto com dados ruins fica fora` | `6881726b4a30b351` | E1 | — |
| RN | `RN-ALI-ALIMENTO-022` | `5995b58bb4b777bd` | E8 | — |
| Contrato | `codigo/contratos/nutrition/commands/AddFoodToFamilyCatalog.v1.json` | `c0a34c6246897d96` | E1 | — |
| Contrato | `codigo/contratos/nutrition/queries/GetFood.v1.json` | `26b293bf63b451fd` | E10 | — |
| Contrato | `codigo/contratos/nutrition/queries/LookupFoodByBarcode.v1.json` | `986eab8274f2b607` | E1 | — |
| Contrato | `codigo/contratos/nutrition/queries/SearchFoods.v1.json` | `a656e74fefed95c9` | E1 | — |
| Tela | `alimentacao/AdicionarAlimento` | `d2b144de48dae01b` | E17 | and, ios |
| Tela | `alimentacao/Alimentos` | `0b85665f226ece6a` | E16 | and, ios |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E1 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 | — |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 | — |
| Componente | `Button` | `14619664fcc3d575` | E1 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E1 | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | E1 | — |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | E1 | — |
| Componente | `Fab` | `721c3d9673ee8979` | E1 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E1 | — |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | E1 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E1 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 | — |
| Componente | `MacroSplit` | `86205948271f3231` | E1 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | E1 | — |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` | E1 | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E1 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 | — |
| Componente | `Slider` | `6680928fe2752492` | E15 | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | E1 | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 | — |
| Fluxo | `alimentacao/01-registrar-no-diario` | `ba3dc3de008adc85` | E16 | and, ios |
| Fluxo | `alimentacao/03-meta-restricoes-e-catalogo` | `09d021757fa3bab1` | E16 | and, ios |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-ALIMENTO-020` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Fonte do produto no detalhe | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E13 | passou |
| C01 Fonte do produto no detalhe | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E13 | passou |
| C01 Fonte do produto no detalhe | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-020.test.tsx` | Local (Vitest) | E17 | passou |
| C01 Fonte do produto no detalhe | web | E2E | `codigo/e2e-web/journeys/02-alimentacao/19-produto-de-marca.spec.mjs` | dev (Playwright) | E7 | passou |
| C02 A cópia da família mantém a fonte | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E13 | passou |
| C02 A cópia da família mantém a fonte | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E13 | passou |
| C02 A cópia da família mantém a fonte | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-020.test.tsx` | Local (Vitest) | E17 | passou |
| C02 A cópia da família mantém a fonte | web | E2E | `codigo/e2e-web/journeys/02-alimentacao/19-produto-de-marca.spec.mjs` | dev (Playwright) | E7 | passou |
| C03 Alérgenos que a fonte não informa | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E13 | passou |
| C03 Alérgenos que a fonte não informa | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E13 | passou |
| C03 Alérgenos que a fonte não informa | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-020.test.tsx` | Local (Vitest) | E17 | passou |
| C03 Alérgenos que a fonte não informa | web | E2E | `codigo/e2e-web/journeys/02-alimentacao/19-produto-de-marca.spec.mjs` | dev (Playwright) | E7 | passou |
| C04 Alimento genérico antes do produto de marca | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E13 | passou |
| C04 Alimento genérico antes do produto de marca | web | E2E | `codigo/e2e-web/journeys/02-alimentacao/19-produto-de-marca.spec.mjs` | dev (Playwright) | E7 | passou |
| C04 Alimento genérico antes do produto de marca | and | N/A | N/A — a ordem da busca é do serviço; a tela mostra a ordem que recebe | — | — | — |
| C05 Mesmo código nas duas fontes | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E13 | passou |
| C05 Mesmo código nas duas fontes | web | N/A | N/A — quem escolhe o item do código é o serviço | — | — | — |
| C05 Mesmo código nas duas fontes | and | N/A | N/A — quem escolhe o item do código é o serviço | — | — | — |
| C05 Mesmo código nas duas fontes | ios | N/A | N/A — quem escolhe o item do código é o serviço | — | — | — |
| C06 Nome do produto em português | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E13 | passou |
| C06 Nome do produto em português | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E13 | passou |
| C06 Nome do produto em português | web | N/A | N/A — o nome no idioma do app vem pronto do serviço | — | — | — |
| C06 Nome do produto em português | and | N/A | N/A — o nome no idioma do app vem pronto do serviço | — | — | — |
| C06 Nome do produto em português | ios | N/A | N/A — o nome no idioma do app vem pronto do serviço | — | — | — |
| C07 Produto com dados ruins fica fora | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-020.test.ts` | Local (Vitest) | E13 | passou |
| C07 Produto com dados ruins fica fora | web | N/A | N/A — a geração da carga não passa pela tela | — | — | — |
| C07 Produto com dados ruins fica fora | and | N/A | N/A — a geração da carga não passa pela tela | — | — | — |
| C07 Produto com dados ruins fica fora | ios | N/A | N/A — a geração da carga não passa pela tela | — | — | — |
| C01 Fonte do produto no detalhe | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento020Test.kt` | Local (JVM, Gradle) | E14 | passou |
| C02 A cópia da família mantém a fonte | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento020Test.kt` | Local (JVM, Gradle) | E14 | passou |
| C03 Alérgenos que a fonte não informa | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento020Test.kt` | Local (JVM, Gradle) | E14 | passou |
| C01 Fonte do produto no detalhe | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento020Tests.swift` | Local (swift test, macOS) | E15 | passou |
| C02 A cópia da família mantém a fonte | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento020Tests.swift` | Local (swift test, macOS) | E15 | passou |
| C03 Alérgenos que a fonte não informa | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento020Tests.swift` | Local (swift test, macOS) | E15 | passou |
| C01 Fonte do produto no detalhe | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/27-produto-de-marca.yaml` | dev (Maestro, simulador) | E12 | passou |
| C02 A cópia da família mantém a fonte | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/27-produto-de-marca.yaml` | dev (Maestro, simulador) | E12 | passou |
| C03 Alérgenos que a fonte não informa | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/27-produto-de-marca.yaml` | dev (Maestro, simulador) | E12 | passou |
| C04 Alimento genérico antes do produto de marca | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/27-produto-de-marca.yaml` | dev (Maestro, simulador) | E12 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `1aa29d300` | Local (Vitest) | passou | PR #636, da carga e do serviço; suítes inteiras do `servico-alimentacao`: 265 testes no command-side e 272 no query-side |
| E2 | 2026-12-24 | `468e50c78` | Local (Vitest) | passou | PR #636, na revisão, com a marca escrita com uma palavra de ligação; suítes inteiras do `servico-alimentacao` |
| E3 | 2026-12-25 | `f247cec08` | Local (Vitest) | passou | revisão do PR titsch-guilherme/my-family-pal#655, na nuvem, junto com a main do PR 636: suítes inteiras do `servico-alimentacao` (357 testes no command-side e 320 no query-side) |
| E4 | 2026-12-25 | `15ca50700` | Local (Vitest) | passou | PR do web; módulo `foods` do web-app: 216 testes; capturas de `Alimentos` e `AdicionarAlimento` refeitas, com `detalheMarca` entre 96,5% e 99,0% de aderência |
| E5 | 2026-12-25 | `7a6e50e56` | Local (Vitest) | passou | PR que liga a carga em `dev`: `foods` com 223 testes, sem a linha de selos vazia; suítes inteiras do `servico-alimentacao` com o manifesto da carga `2026-12-25.1` (408 testes no command-side e 333 no query-side) |
| E6 | 2026-12-25 | `d1b04a9f9` | dev | passou | jornada 19 contra o site de dev, com a carga `2026-12-25.1` publicada pelo deploy-dev 51727025454 (`02a542544`). Carga conferida pela API: 60 de 60 códigos sorteados, com o primeiro e o último do arquivo, abrem o produto certo. Busca medida da nuvem, 36 chamadas: metade em até 74 ms e 95% em até 301 ms (antes da carga, 69 e 104 ms) |
| E7 | 2026-12-25 | `f19c411cf` | Local (Vitest) e dev | passou | PR das jornadas 01, 04, 20 e 22 (branch `claude/jornadas-dos-alimentos-02`): o `QRY-GetFood` ganhou o campo opcional `inFamily` (PR titsch-guilherme/my-family-pal#720); command-side (417) e query-side (344) do `servico-alimentacao`, `foods` (228) e `menu` (112) do web-app; suíte E2E web do 02 contra dev, 25 de 25, com a jornada 19, sobre o deploy-dev 51746306669 (`beb2e362b`) |
| E8 | 2026-12-25 | `6c9cb8670` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#744, rodada r27 (DEC-1953): testes deste RF no `servico-alimentacao` (13 no command-side e 14 no query-side) e no módulo `foods` do web-app (7). O código não mudou: o dígito verificador e a falta do selo de dieta já eram assim |
| E9 | 2026-12-25 | `4471873b2` | Local (JVM, Gradle) | passou | branch `claude/project-thread-qha5fg` (PR dos produtos de marca no Android); suíte `app-android/unit-jvm` do 02 e capturas do roteiro; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E10 | 2026-12-25 | `3ce1a9a66` | Local (Vitest) | passou | branch `claude/project-thread-u0ky2k` (PR das porções do composto no serviço, RF-ALI-ALIMENTO-021): os contratos do composto ganharam o campo opcional `servings`; command-side (430) e query-side (346) do `servico-alimentacao` |
| E11 | 2026-12-25 | `f153428ee` | Local (swift test, macOS) | passou | PR dos alimentos no iPhone (branch `claude/project-thread-ys3azg`); pacotes `Foods` 227 de 227 do app-ios |
| E12 | 2026-12-26 | `5d6253446` | dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | jornada 27 no iPhone contra dev, com o código 0058449172000 digitado, rodada pela thread de E2E mobile na MMB, com a tag `ios` posta só para a rodada (um patch de uma linha); a tag entra no arquivo e na matriz com o PR do cardápio |
| E13 | 2026-12-30 | `889289dc3e` | Local (Vitest, nuvem) | passou | [PR 1051](https://github.com/titsch-guilherme/my-family-pal/pull/1051): servico-alimentacao command-side 499 e query-side 365; web-app foods 356, menu 205, recipes 82 e shell 223, sem falha |
| E14 | 2026-12-30 | `53e05ba78d` | Local (JVM, Gradle, nuvem) | passou | [PR 1047](https://github.com/titsch-guilherme/my-family-pal/pull/1047): suíte do módulo 02 no Android, 4.286 testes sem falha |
| E15 | 2026-12-31 | `24e35a763e` | Local (swift test, macOS) | passou | [PR 1029](https://github.com/titsch-guilherme/my-family-pal/pull/1029): Menu 198, Foods 321 e Recipes 73, sem falha |
| E16 | 2027-01-01 | `e1b8f71e63` | Local (Vitest e Playwright, nuvem) | passou | branch `claude/project-thread-s2rp83` (PR das rodadas r41 e r42 da Alimentação): web-app foods 413, menu 232, recipes 84, shell 226, ui-web 144 e teclado 70, sem falha; capturas de `detalheMarca` refeitas com o código 0078000000016 |
| E17 | 2027-01-01 | `b6c75b37fa` | Local (Vitest, nuvem) | passou | [PR 1214](https://github.com/titsch-guilherme/my-family-pal/pull/1214), rodada r43: suítes `web-app/foods` 436, `web-app/menu` 256 e `web-app/recipes` 84, sem falha; capturas das telas mudadas refeitas |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-24 | validação inicial | C01, C02, C03, C04, C05, C06, C07 | — | E1 |
| V2 | 2026-12-25 | Tela `alimentacao/Alimentos` b02ff1df→93d74113 | — | C01: o protótipo só mudou o formulário do alimento composto (DEC-1675), sem mudar os estados deste RF; C02: o protótipo só mudou o formulário do alimento composto (DEC-1675), sem mudar os estados deste RF; C03: o protótipo só mudou o formulário do alimento composto (DEC-1675), sem mudar os estados deste RF | E3 |
| V3 | 2026-12-25 | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` 486cb941→c549be9b | C01, C02, C03, C04, C05, C06, C07 | — | E7 |
| V4 | 2026-12-25 | Cenário `Fonte do produto no detalhe` f3ec0f08→52a33471; RN `RN-ALI-ALIMENTO-022` 9a1fa3c2→b37368e6 | C01, C02, C03, C04, C05, C06, C07 | — | E8 |
| V5 | 2026-12-25 | RN `RN-ALI-ALIMENTO-022` b37368e6→5995b58b | — | C01: a regra só troca a marca "sugestão" da ALI-P-56 por "decidido em 2026-12-25" (rodada r29); C02: a regra só troca a marca "sugestão" da ALI-P-56 por "decidido em 2026-12-25" (rodada r29); C03: a regra só troca a marca "sugestão" da ALI-P-56 por "decidido em 2026-12-25" (rodada r29); C04: a regra só troca a marca "sugestão" da ALI-P-56 por "decidido em 2026-12-25" (rodada r29); C05: a regra só troca a marca "sugestão" da ALI-P-56 por "decidido em 2026-12-25" (rodada r29); C06: a regra só troca a marca "sugestão" da ALI-P-56 por "decidido em 2026-12-25" (rodada r29); C07: a regra só troca a marca "sugestão" da ALI-P-56 por "decidido em 2026-12-25" (rodada r29) | E8 |
| V6 | 2026-12-25 | Tela `alimentacao/Alimentos` 93d74113→fa94ae5e | — | C01: o protótipo só mudou o formulário do alimento composto (rodada r30, RF-ALI-ALIMENTO-021), sem mudar os estados deste RF; C02: o protótipo só mudou o formulário do alimento composto (rodada r30, RF-ALI-ALIMENTO-021), sem mudar os estados deste RF; C03: o protótipo só mudou o formulário do alimento composto (rodada r30, RF-ALI-ALIMENTO-021), sem mudar os estados deste RF; C04: o protótipo só mudou o formulário do alimento composto (rodada r30, RF-ALI-ALIMENTO-021), sem mudar os estados deste RF; C05: o protótipo só mudou o formulário do alimento composto (rodada r30, RF-ALI-ALIMENTO-021), sem mudar os estados deste RF; C06: o protótipo só mudou o formulário do alimento composto (rodada r30, RF-ALI-ALIMENTO-021), sem mudar os estados deste RF; C07: o protótipo só mudou o formulário do alimento composto (rodada r30, RF-ALI-ALIMENTO-021), sem mudar os estados deste RF | E8 |
| V7 | 2026-12-25 | só ali: Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` c549be9b→26b293bf | C01, C02, C03, C04, C05, C06, C07 | — | E10 |
| V8 | 2026-12-25 | só and, ios, web: Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` falta em and, ios, web | — | C01: os contratos do composto ganharam só o campo opcional servings, que o web e os apps ainda não leem nem mandam, e o campo novo da tela é do RF-ALI-ALIMENTO-021; C02: os contratos do composto ganharam só o campo opcional servings, que o web e os apps ainda não leem nem mandam, e o campo novo da tela é do RF-ALI-ALIMENTO-021; C03: os contratos do composto ganharam só o campo opcional servings, que o web e os apps ainda não leem nem mandam, e o campo novo da tela é do RF-ALI-ALIMENTO-021; C04: os contratos do composto ganharam só o campo opcional servings, que o web e os apps ainda não leem nem mandam, e o campo novo da tela é do RF-ALI-ALIMENTO-021; C05: os contratos do composto ganharam só o campo opcional servings, que o web e os apps ainda não leem nem mandam, e o campo novo da tela é do RF-ALI-ALIMENTO-021; C06: os contratos do composto ganharam só o campo opcional servings, que o web e os apps ainda não leem nem mandam, e o campo novo da tela é do RF-ALI-ALIMENTO-021; C07: os contratos do composto ganharam só o campo opcional servings, que o web e os apps ainda não leem nem mandam, e o campo novo da tela é do RF-ALI-ALIMENTO-021 | E10 |
| V9 | 2026-12-26 | Tela `alimentacao/Alimentos` fa94ae5e→1b4e5ba6 | — | C01: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C02: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C03: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C04: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C05: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C06: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C07: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF | E10 |
| V10 | 2026-12-26 | Tela `alimentacao/Alimentos` 1b4e5ba6→c1985651 | — | C01: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C02: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C03: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C04: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C05: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C06: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C07: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF | E10 |
| V11 | 2026-12-31 | só ali, web: Tela `alimentacao/AdicionarAlimento` abb8ffcd→617ea22a; Componente `Slider` novo | C05, C06, C07 | C01: o cenário não mudou com os protótipos novos do cardápio passo a passo e do diário, e os testes de tela e de unidade passaram na E13, a jornada ou a captura citada é a de antes; C02: o cenário não mudou com os protótipos novos do cardápio passo a passo e do diário, e os testes de tela e de unidade passaram na E13, a jornada ou a captura citada é a de antes; C03: o cenário não mudou com os protótipos novos do cardápio passo a passo e do diário, e os testes de tela e de unidade passaram na E13, a jornada ou a captura citada é a de antes; C04: o cenário não mudou com os protótipos novos do cardápio passo a passo e do diário, e os testes de tela e de unidade passaram na E13, a jornada ou a captura citada é a de antes | E13 |
| V12 | 2026-12-31 | só and: Tela `alimentacao/AdicionarAlimento` falta em and, ios; Componente `Slider` falta em and, ios | C01, C02, C03, C04, C05, C06, C07 | — | E14 |
| V13 | 2026-12-31 | só ios: Tela `alimentacao/AdicionarAlimento` falta em ios; Componente `Slider` falta em ios | C05, C06, C07 | C01: o cenário não mudou com os protótipos novos do cardápio passo a passo e do diário, e os testes de tela e de unidade passaram na E15, a jornada ou a captura citada é a de antes; C02: o cenário não mudou com os protótipos novos do cardápio passo a passo e do diário, e os testes de tela e de unidade passaram na E15, a jornada ou a captura citada é a de antes; C03: o cenário não mudou com os protótipos novos do cardápio passo a passo e do diário, e os testes de tela e de unidade passaram na E15, a jornada ou a captura citada é a de antes; C04: o cenário não mudou com os protótipos novos do cardápio passo a passo e do diário, e os testes de tela e de unidade passaram na E15, a jornada ou a captura citada é a de antes | E15 |
| V14 | 2027-01-01 | só web: Tela `alimentacao/AdicionarAlimento` 617ea22a→cd615884; Tela `alimentacao/Alimentos` c1985651→0b85665f; Fluxo `alimentacao/01-registrar-no-diario` novo; Fluxo `alimentacao/03-meta-restricoes-e-catalogo` novo | — | C01: a fonte e os alérgenos mostrados não mudaram, só o menu, o código de exemplo e o aviso das calorias rápidas nos protótipos, os testes de tela passaram na E16 e a jornada citada é a de antes; C02: a fonte e os alérgenos mostrados não mudaram, só o menu, o código de exemplo e o aviso das calorias rápidas nos protótipos, os testes de tela passaram na E16 e a jornada citada é a de antes; C03: a fonte e os alérgenos mostrados não mudaram, só o menu, o código de exemplo e o aviso das calorias rápidas nos protótipos, os testes de tela passaram na E16 e a jornada citada é a de antes; C04: a ordem, a escolha e o nome vêm do serviço, e os protótipos só mudaram o menu, o código de exemplo e o aviso das calorias rápidas; C05: a ordem, a escolha e o nome vêm do serviço, e os protótipos só mudaram o menu, o código de exemplo e o aviso das calorias rápidas; C06: a ordem, a escolha e o nome vêm do serviço, e os protótipos só mudaram o menu, o código de exemplo e o aviso das calorias rápidas; C07: a ordem, a escolha e o nome vêm do serviço, e os protótipos só mudaram o menu, o código de exemplo e o aviso das calorias rápidas | E16 |
| V15 | 2027-01-01 | só web: Tela `alimentacao/AdicionarAlimento` cd615884→d2b144de; Tela `alimentacao/Alimentos` falta em and, ios; Fluxo `alimentacao/01-registrar-no-diario` falta em and, ios; Fluxo `alimentacao/03-meta-restricoes-e-catalogo` falta em and, ios | — | C01: teste unitário refeito nesta execução e jornada E2E de dev ainda válida, porque a r43 não muda este passo (só os textos do limite da semana e o desenho da pergunta de restrição na busca); C02: teste unitário refeito nesta execução e jornada E2E de dev ainda válida, porque a r43 não muda este passo (só os textos do limite da semana e o desenho da pergunta de restrição na busca); C03: teste unitário refeito nesta execução e jornada E2E de dev ainda válida, porque a r43 não muda este passo (só os textos do limite da semana e o desenho da pergunta de restrição na busca); C04: no web a tela mostra o que o serviço devolve, e este PR não muda o serviço nem esse passo; C05: no web a tela mostra o que o serviço devolve, e este PR não muda o serviço nem esse passo; C06: no web a tela mostra o que o serviço devolve, e este PR não muda o serviço nem esse passo; C07: no web a tela mostra o que o serviço devolve, e este PR não muda o serviço nem esse passo | E17 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

- **Dieta marcada pela família num produto de marca** (dúvida da revisão do PR 665): na cópia da família, marcar "Vegano" em Alérgenos não faz o selo aparecer, porque o contrato não separa o que a família marcou do que o Open Food Facts não disse. Fica assim por ser o lado seguro; nenhum critério cobre o caso. Confirmado na rodada r27 (ALI-P-56).
