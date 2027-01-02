---
id: VAL-RF-ALI-ALIMENTO-001
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario]
afeta: []
rf: RF-ALI-ALIMENTO-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-ALI-ALIMENTO-001 Buscar alimento por nome

Requisito: [RF-ALI-ALIMENTO-001](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-001--buscar-alimento-por-nome) · capacidade `catalogo-de-alimentos` · matriz: [RF-ALI-ALIMENTO-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-ALIMENTO-001` | `a3b393f6f190d25c` | E5 |
| Cenário | `Busca encontra itens do catálogo base e da família` | `e5df137646406fdc` | E5 |
| Cenário | `Busca sem resultado` | `60afebe51f0e1275` | E5 |
| Cenário | `Busca curta demais` | `651d5ab7c64f10f7` | E5 |
| Cenário | `Favoritos primeiro no Adicionar alimento (decidido em 2026-12-18, DEC-742)` | `086954eadce66116` | E6 |
| RN | `RN-ALI-ALIMENTO-001` | `7eb8e5bff4fed9cd` | E5 |
| RN | `RN-ALI-ALIMENTO-007` | `c708f7431c9453f6` | E5 |
| RN | `RN-ALI-ALIMENTO-012` | `e28eee5fdee080a2` | E5 |
| Contrato | `codigo/contratos/nutrition/queries/SearchFoods.v1.json` | `a656e74fefed95c9` | E5 |
| Tela | `alimentacao/AdicionarAlimento` | `d2b144de48dae01b` | E16 |
| Tela | `alimentacao/Alimentos` | `0b85665f226ece6a` | E14 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E5 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E5 |
| Componente | `Banner` | `ccded58ba9b878c6` | E5 |
| Componente | `Button` | `14619664fcc3d575` | E5 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E5 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E5 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E5 |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | E5 |
| Componente | `Fab` | `721c3d9673ee8979` | E5 |
| Componente | `Field` | `d52ff7b13a7cc200` | E5 |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | E5 |
| Componente | `IconButton` | `9f61e15a74322502` | E5 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E5 |
| Componente | `MacroSplit` | `86205948271f3231` | E5 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E5 |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | E5 |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` | E5 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E5 |
| Componente | `Sheet` | `3bc0c698c67722db` | E5 |
| Componente | `Slider` | `6680928fe2752492` | E11 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E5 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E5 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E5 |
| Fluxo | `alimentacao/01-registrar-no-diario` | `ba3dc3de008adc85` | E14 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-ALIMENTO-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Busca encontra itens do catálogo base e da família | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-001.test.ts` | Local (Vitest) | E12 | passou |
| C01 Busca encontra itens do catálogo base e da família | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento001Test.kt` | Local (JVM, Gradle) | E16 | passou |
| C01 Busca encontra itens do catálogo base e da família | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento001Tests.swift` | Local (swift test, macOS) | E14 | passou |
| C01 Busca encontra itens do catálogo base e da família | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-001.test.tsx` | Local (Vitest) | E13 | passou |
| C02 Busca sem resultado | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-001.test.ts` | Local (Vitest) | E12 | passou |
| C02 Busca sem resultado | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento001Test.kt` | Local (JVM, Gradle) | E16 | passou |
| C02 Busca sem resultado | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento001Tests.swift` | Local (swift test, macOS) | E14 | passou |
| C02 Busca sem resultado | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-001.test.tsx` | Local (Vitest) | E13 | passou |
| C03 Busca curta demais | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-001.test.ts` | Local (Vitest) | E12 | passou |
| C03 Busca curta demais | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento001Test.kt` | Local (JVM, Gradle) | E16 | passou |
| C03 Busca curta demais | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento001Tests.swift` | Local (swift test, macOS) | E14 | passou |
| C03 Busca curta demais | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-001.test.tsx` | Local (Vitest) | E13 | passou |
| C04 Favoritos primeiro no Adicionar alimento (decidido em 2026-12-18, DEC-742) | ali | — | N/A — cenário de tela: o aplicativo ordena, sem command nem consulta própria no serviço (DEC-117) | — | — | — |
| C04 Favoritos primeiro no Adicionar alimento (decidido em 2026-12-18, DEC-742) | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento001Test.kt` | Local (JVM, Gradle) | E16 | passou |
| C04 Favoritos primeiro no Adicionar alimento (decidido em 2026-12-18, DEC-742) | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-001.test.tsx` | Local (Vitest) | E13 | passou |
| C04 Favoritos primeiro no Adicionar alimento (decidido em 2026-12-18, DEC-742) | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento001Tests.swift` | Local (swift test, macOS) | E14 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `eba8eb4e` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-23 | `76c443bbd` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#421; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E4 | 2026-12-23 | `f66b9ae04` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#402; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E5 | 2026-12-24 | `525285d88` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#402 (merge da main com o PR 315); anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E6 | 2026-12-25 | `84f99b281` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#402 (merge da main de 2026-12-25, cenário C04 e tela AdicionarAlimento novos); anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E7 | 2026-12-25 | `7b431539b` | Local (JVM, Gradle) | passou | PR do aviso de meta mudada e do selo "Meta atendida" (branch `claude/project-thread-wd46ha`): suíte `unit-jvm` inteira do app Android |
| E8 | 2026-12-26 | `db93f1f03` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#802: command-side e query-side do `servico-alimentacao`, módulos do web-app e `ui-web` |
| E9 | 2026-12-30 | `889289dc3e` | Local (Vitest, nuvem) | passou | [PR 1051](https://github.com/titsch-guilherme/my-family-pal/pull/1051): servico-alimentacao command-side 499 e query-side 365; web-app foods 356, menu 205, recipes 82 e shell 223, sem falha |
| E10 | 2026-12-30 | `53e05ba78d` | Local (JVM, Gradle, nuvem) | passou | [PR 1047](https://github.com/titsch-guilherme/my-family-pal/pull/1047): suíte do módulo 02 no Android, 4.286 testes sem falha |
| E11 | 2026-12-31 | `24e35a763e` | Local (swift test, macOS) | passou | [PR 1029](https://github.com/titsch-guilherme/my-family-pal/pull/1029): Menu 198, Foods 321 e Recipes 73, sem falha |
| E12 | 2027-01-01 | `93f1a8dcd1` | Local (JVM, Gradle e Vitest, nuvem) | passou | PR só de testes da ordem por nome e do selo Favorito (branch `claude/project-thread-s2rp83`): suíte do módulo 02 no Android, 4.825 testes, e servico-alimentacao command-side 558 e query-side 370, sem falha |
| E13 | 2027-01-01 | `b6c75b37fa` | Local (Vitest, nuvem) | passou | [PR 1214](https://github.com/titsch-guilherme/my-family-pal/pull/1214), rodada r43: suítes `web-app/foods` 436, `web-app/menu` 256 e `web-app/recipes` 84, sem falha; capturas das telas mudadas refeitas |
| E14 | 2027-01-01 | `74f82ab3f3` | Local (swift test, macOS) | passou | [PR 1210](https://github.com/titsch-guilherme/my-family-pal/pull/1210): pacotes `Foods` 397, `Menu` 228, `Recipes` 76 e `Core` 208 do app-ios, sem falha; capturas do módulo 02 refeitas |
| E15 | 2027-01-01 | `14022bf267` | dev (Maestro, simulador do iPhone) | passou | [PR 1210](https://github.com/titsch-guilherme/my-family-pal/pull/1210); jornadas 02/01 e 02/21, no lote com os outros dois PRs da alimentação no iPhone e o PR 1177; passaram inteiras na primeira vez |
| E16 | 2027-01-02 | `38299e1795` | Local (JVM, Gradle, nuvem) | passou | [PR PRNUM](https://github.com/titsch-guilherme/my-family-pal/pull/PRNUM): suíte do app Android inteira, 5.598 testes, sem falha; capturas do Android refeitas no mesmo commit |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-24 | validação inicial | C01, C02, C03, C04 | — | E5 |
| V2 | 2026-12-24 | só ios: Cenário `Favoritos primeiro no Adicionar alimento (decidido em 2026-12-18, DEC-742)` b903ba2a→086954ea; Tela `alimentacao/AdicionarAlimento` e9bbd91c→abb8ffcd; Tela `alimentacao/Alimentos` 91b890bb→93d74113 | C01, C02, C03, C04 | — | E6 |
| V3 | 2026-12-25 | só ali, and, web: Cenário `Favoritos primeiro no Adicionar alimento (decidido em 2026-12-18, DEC-742)` falta em ali, and, web; Tela `alimentacao/AdicionarAlimento` falta em and, web; Tela `alimentacao/Alimentos` falta em and, web | — | C01: o cenário e as telas mudaram na main (r25, DEC-1710), não neste PR, que só mexe no iPhone, e Android e web revalidam nas próprias frentes do fechamento; C02: o cenário e as telas mudaram na main (r25, DEC-1710), não neste PR, que só mexe no iPhone, e Android e web revalidam nas próprias frentes do fechamento; C03: o cenário e as telas mudaram na main (r25, DEC-1710), não neste PR, que só mexe no iPhone, e Android e web revalidam nas próprias frentes do fechamento; C04: o cenário e as telas mudaram na main (r25, DEC-1710), não neste PR, que só mexe no iPhone, e Android e web revalidam nas próprias frentes do fechamento | E6 |
| V4 | 2026-12-26 | Tela `alimentacao/Alimentos` 93d74113→fa94ae5e | — | C01: o protótipo só mudou o formulário do alimento composto (rodada r30, RF-ALI-ALIMENTO-021), sem mudar os estados deste RF; C02: o protótipo só mudou o formulário do alimento composto (rodada r30, RF-ALI-ALIMENTO-021), sem mudar os estados deste RF; C03: o protótipo só mudou o formulário do alimento composto (rodada r30, RF-ALI-ALIMENTO-021), sem mudar os estados deste RF; C04: o protótipo só mudou o formulário do alimento composto (rodada r30, RF-ALI-ALIMENTO-021), sem mudar os estados deste RF | E8 |
| V5 | 2026-12-26 | Tela `alimentacao/Alimentos` fa94ae5e→1b4e5ba6 | — | C01: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C02: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C03: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF; C04: o protótipo só ganhou os estados da escolha do ingrediente pelo código de barras (rodada r31, DEC-2220), sem mudar os cenários deste RF | E8 |
| V6 | 2026-12-26 | Tela `alimentacao/Alimentos` 1b4e5ba6→c1985651 | — | C01: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C02: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C03: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF; C04: o protótipo só ganhou o ícone que abre a lista de compras (e a volta à seção de origem), que é critério do RF-ALI-COMPRAS-008 (rodada r32, DEC-2230), sem mudar os cenários deste RF | E8 |
| V7 | 2026-12-31 | só ali, web: Tela `alimentacao/AdicionarAlimento` abb8ffcd→617ea22a; Componente `Slider` novo; Fluxo `alimentacao/01-registrar-no-diario` c4a3e8c3→fc01a89d | C01, C02, C03, C04 | — | E9 |
| V8 | 2026-12-31 | só and: Tela `alimentacao/AdicionarAlimento` falta em and, ios; Componente `Slider` falta em and, ios; Fluxo `alimentacao/01-registrar-no-diario` falta em and, ios | C01, C02, C03, C04 | — | E10 |
| V9 | 2026-12-31 | só ios: Tela `alimentacao/AdicionarAlimento` falta em ios; Componente `Slider` falta em ios; Fluxo `alimentacao/01-registrar-no-diario` falta em ios | C01, C02, C03, C04 | — | E11 |
| V10 | 2027-01-01 | só ali, and: Tela `alimentacao/AdicionarAlimento` 617ea22a→cd615884; Tela `alimentacao/Alimentos` c1985651→0b85665f; Fluxo `alimentacao/01-registrar-no-diario` fc01a89d→ba3dc3de | C01, C02, C03, C04 | — | E12 |
| V11 | 2027-01-01 | só web: Tela `alimentacao/AdicionarAlimento` cd615884→d2b144de; Tela `alimentacao/Alimentos` falta em ios, web; Fluxo `alimentacao/01-registrar-no-diario` falta em ios, web | C01, C02, C03, C04 | — | E13 |
| V12 | 2027-01-01 | só ios: Tela `alimentacao/AdicionarAlimento` falta em and, ios; Tela `alimentacao/Alimentos` falta em ios; Fluxo `alimentacao/01-registrar-no-diario` falta em ios | C01, C02, C03, C04 | — | E14 |
| V13 | 2027-01-02 | só and: Tela `alimentacao/AdicionarAlimento` falta em and | C01, C02, C03, C04 | — | E16 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
