---
id: VAL-RF-ALI-DIARIO-019
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario]
afeta: []
rf: RF-ALI-DIARIO-019
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-ALI-DIARIO-019 Ajustar os ingredientes ao registrar

Requisito: [RF-ALI-DIARIO-019](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-019--ajustar-os-ingredientes-ao-registrar) · capacidade `diario-alimentar` · matriz: [RF-ALI-DIARIO-019](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-DIARIO-019` | `b7e67c5cf5120d1f` | E1 |
| Cenário | `Comi o planejado, com ajuste` | `46a55988243256b5` | E1 |
| Cenário | `Registrar uma receita com flexíveis` | `b02e5fafca75b7be` | E1 |
| Cenário | `Mudar a porção depois do ajuste` | `9ac52c20bdb95df1` | E1 |
| Cenário | `Não comeu o ingrediente` | `fc262783c33223e5` | E1 |
| Cenário | `Receita sem flexíveis` | `600ae6f74870ca3f` | E1 |
| Cenário | `Alterar depois de registrar` | `80841703cb13604f` | E1 |
| Cenário | `O ajuste é só meu` | `be70a6f51c2cbf71` | E1 |
| Cenário | `Registro rápido` | `16516566d0f64be5` | E1 |
| Cenário | `Tirar um ingrediente que não usei` | `764c51a83ef2ce10` | E1 |
| Cenário | `Mudar a quantidade de um ingrediente não flexível` | `558a1e9d4b85e2c3` | E1 |
| Cenário | `Tirar um ingrediente do alimento composto` | `885b77f1984bb9dc` | E1 |
| Cenário | `Pôr de volta ao alterar` | `5ba54a9d8790068a` | E1 |
| Cenário | `Tirar todos os ingredientes` | `358501b869f72957` | E1 |
| RN | `RN-ALI-DIARIO-022` | `84bcf6d523db66aa` | E1 |
| Contrato | `codigo/contratos/nutrition/commands/LogFood.v1.json` | `ddd1516de917d442` | E1 |
| Contrato | `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` | `98b39ccb41f85706` | E12 |
| Contrato | `codigo/contratos/nutrition/commands/UpdateDiaryEntry.v1.json` | `1eb1fb67c4166740` | E7 |
| Tela | `alimentacao/AdicionarAlimento` | `d2b144de48dae01b` | E21 |
| Tela | `alimentacao/Diario` | `7584bd3e8cc0cb25` | E11 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E1 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E1 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E1 |
| Componente | `EnergySummary` | `78a26a322201cfa5` | E1 |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | E1 |
| Componente | `Fab` | `721c3d9673ee8979` | E1 |
| Componente | `Field` | `d52ff7b13a7cc200` | E1 |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | E1 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 |
| Componente | `MacroSplit` | `86205948271f3231` | E1 |
| Componente | `MealLog` | `79c4e265749b3e59` | E1 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | E1 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E1 |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` | E1 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E1 |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 |
| Componente | `Slider` | `6680928fe2752492` | E1 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E1 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |
| Fluxo | `alimentacao/01-registrar-no-diario` | `ba3dc3de008adc85` | E11 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-DIARIO-019` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Comi o planejado, com ajuste | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` | Local (Vitest) | E8 | passou |
| C01 Comi o planejado, com ajuste | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-019.test.tsx` | Local (Vitest) | E18 | passou |
| C02 Registrar uma receita com flexíveis | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` | Local (Vitest) | E8 | passou |
| C02 Registrar uma receita com flexíveis | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-019.test.tsx` | Local (Vitest) | E18 | passou |
| C03 Mudar a porção depois do ajuste | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` | Local (Vitest) | E8 | passou |
| C03 Mudar a porção depois do ajuste | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-019.test.tsx` | Local (Vitest) | E18 | passou |
| C04 Não comeu o ingrediente | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` | Local (Vitest) | E8 | passou |
| C04 Não comeu o ingrediente | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-019.test.tsx` | Local (Vitest) | E18 | passou |
| C05 Receita sem flexíveis | ali | N/A | N/A — quais barras aparecem é da tela | — | — | — |
| C05 Receita sem flexíveis | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-019.test.tsx` | Local (Vitest) | E18 | passou |
| C06 Alterar depois de registrar | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` | Local (Vitest) | E8 | passou |
| C06 Alterar depois de registrar | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-019.test.tsx` | Local (Vitest) | E18 | passou |
| C07 O ajuste é só meu | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` | Local (Vitest) | E8 | passou |
| C07 O ajuste é só meu | web | N/A | N/A — o serviço grava o ajuste só no registro de quem registrou; a tela não envia nada para o cardápio nem para os outros | — | — | — |
| C08 Registro rápido | ali | N/A | N/A — o registro rápido envia o mesmo comando, sem quantidades | — | — | — |
| C08 Registro rápido | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-019.test.tsx` | Local (Vitest) | E18 | passou |
| C09 Tirar um ingrediente que não usei | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` | Local (Vitest) | E8 | passou |
| C09 Tirar um ingrediente que não usei | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-019.test.tsx` | Local (Vitest) | E18 | passou |
| C10 Mudar a quantidade de um ingrediente não flexível | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` | Local (Vitest) | E8 | passou |
| C10 Mudar a quantidade de um ingrediente não flexível | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-019.test.tsx` | Local (Vitest) | E18 | passou |
| C11 Tirar um ingrediente do alimento composto | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` | Local (Vitest) | E8 | passou |
| C11 Tirar um ingrediente do alimento composto | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-019.test.tsx` | Local (Vitest) | E18 | passou |
| C12 Pôr de volta ao alterar | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` | Local (Vitest) | E8 | passou |
| C12 Pôr de volta ao alterar | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-019.test.tsx` | Local (Vitest) | E18 | passou |
| C13 Tirar todos os ingredientes | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` | Local (Vitest) | E8 | passou |
| C13 Tirar todos os ingredientes | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-019.test.tsx` | Local (Vitest) | E18 | passou |
| C01 Comi o planejado, com ajuste | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario019Tests.swift` | Local (swift test, macOS) | E19 | passou |
| C02 Registrar uma receita com flexíveis | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario019Tests.swift` | Local (swift test, macOS) | E19 | passou |
| C03 Mudar a porção depois do ajuste | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario019Tests.swift` | Local (swift test, macOS) | E19 | passou |
| C04 Não comeu o ingrediente | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario019Tests.swift` | Local (swift test, macOS) | E19 | passou |
| C05 Receita sem flexíveis | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario019Tests.swift` | Local (swift test, macOS) | E19 | passou |
| C06 Alterar depois de registrar | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario019Tests.swift` | Local (swift test, macOS) | E19 | passou |
| C07 O ajuste é só meu | ios | N/A | N/A — o serviço grava o ajuste só no registro de quem registrou; a tela não envia nada para o cardápio nem para os outros | — | — | — |
| C08 Registro rápido | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario019Tests.swift` | Local (swift test, macOS) | E19 | passou |
| C09 Tirar um ingrediente que não usei | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario019Tests.swift` | Local (swift test, macOS) | E19 | passou |
| C10 Mudar a quantidade de um ingrediente não flexível | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario019Tests.swift` | Local (swift test, macOS) | E19 | passou |
| C11 Tirar um ingrediente do alimento composto | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario019Tests.swift` | Local (swift test, macOS) | E19 | passou |
| C12 Pôr de volta ao alterar | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario019Tests.swift` | Local (swift test, macOS) | E19 | passou |
| C13 Tirar todos os ingredientes | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario019Tests.swift` | Local (swift test, macOS) | E19 | passou |
| C01 Comi o planejado, com ajuste | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` | Local (JVM, Gradle) | E21 | passou |
| C01 Comi o planejado, com ajuste | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/35-ingredientes-do-prato-no-diario.yaml` | dev | E22 | passou |
| C02 Registrar uma receita com flexíveis | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` | Local (JVM, Gradle) | E21 | passou |
| C02 Registrar uma receita com flexíveis | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/35-ingredientes-do-prato-no-diario.yaml` | dev | E22 | passou |
| C03 Mudar a porção depois do ajuste | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` | Local (JVM, Gradle) | E21 | passou |
| C03 Mudar a porção depois do ajuste | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/35-ingredientes-do-prato-no-diario.yaml` | dev | E22 | passou |
| C04 Não comeu o ingrediente | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` | Local (JVM, Gradle) | E21 | passou |
| C04 Não comeu o ingrediente | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/35-ingredientes-do-prato-no-diario.yaml` | dev | E22 | passou |
| C05 Receita sem flexíveis | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` | Local (JVM, Gradle) | E21 | passou |
| C06 Alterar depois de registrar | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` | Local (JVM, Gradle) | E21 | passou |
| C06 Alterar depois de registrar | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/35-ingredientes-do-prato-no-diario.yaml` | dev | E22 | passou |
| C07 O ajuste é só meu | and | N/A | N/A — o serviço grava o ajuste só no registro de quem registrou; a tela não envia nada para o cardápio nem para os outros | — | — | — |
| C08 Registro rápido | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` | Local (JVM, Gradle) | E21 | passou |
| C08 Registro rápido | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/35-ingredientes-do-prato-no-diario.yaml` | dev | E22 | passou |
| C09 Tirar um ingrediente que não usei | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` | Local (JVM, Gradle) | E21 | passou |
| C09 Tirar um ingrediente que não usei | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/35-ingredientes-do-prato-no-diario.yaml` | dev | E22 | passou |
| C10 Mudar a quantidade de um ingrediente não flexível | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` | Local (JVM, Gradle) | E21 | passou |
| C10 Mudar a quantidade de um ingrediente não flexível | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/35-ingredientes-do-prato-no-diario.yaml` | dev | E22 | passou |
| C11 Tirar um ingrediente do alimento composto | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` | Local (JVM, Gradle) | E21 | passou |
| C11 Tirar um ingrediente do alimento composto | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/35-ingredientes-do-prato-no-diario.yaml` | dev | E22 | passou |
| C12 Pôr de volta ao alterar | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` | Local (JVM, Gradle) | E21 | passou |
| C12 Pôr de volta ao alterar | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/35-ingredientes-do-prato-no-diario.yaml` | dev | E22 | passou |
| C13 Tirar todos os ingredientes | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` | Local (JVM, Gradle) | E21 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-28 | `9a91fa2a6` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#966; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-28 | `9709dda5ba` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#969; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-28 | `af8cd7cae0` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#998; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E4 | 2026-12-28 | `15b6d21da89d8fd10e48986ee04966867b99dd76` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#1010: suíte do módulo 02 no Android; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E5 | 2026-12-30 | `53e05ba78d` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#1047; tela e fluxo com o aviso único de restrição, que não muda o ajuste dos ingredientes (DIV-2472); suíte do módulo 02 no Android, 4.286 testes sem falha |
| E6 | 2026-12-30 | `43794e2dca` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#1034; suíte `foods` do web-app 356 de 356, que inclui `rf-ali-diario-019`, com o aviso único de restrição (DIV-2472) |
| E7 | 2026-12-31 | `215739fcbe` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#1103; suíte do serviço de alimentação, 505 de 505 na escrita, com `rf-ali-diario-019`; o contrato só ganhou campos opcionais de calorias rápidas |
| E8 | 2026-12-31 | `59f41d00d` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#1125 |
| E9 | 2027-01-01 | `90ab1f90c` | Local (Vitest, nuvem) | passou | [PR 1133](https://github.com/titsch-guilherme/my-family-pal/pull/1133); web-app: foods 397, menu 227, recipes 84, teclado 70, sem falha; capturas da busca e do cardápio acima de 95% |
| E10 | 2026-12-31 | `538c3a8b8b` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1127; pacote `Foods` do app-ios 354 de 354, com `RfAliDiario019Tests` |
| E11 | 2026-12-31 | `483dabb68c` | dev (Maestro, simulador do iPhone) | passou | PR titsch-guilherme/my-family-pal#1127; jornada 02/35 passou inteira na primeira vez |
| E12 | 2026-12-31 | `b6f8f645bf` | Local (Gradle, nuvem) | passou | PR das calorias rápidas no Android: suíte do app, com `RfAliDiario019Test`, sobre o contrato e a tela `AdicionarAlimento` de hoje; o que entrou neles (vários itens por refeição, RF-ALI-CARDAPIO-021) é opcional, e o Android ainda não usa |
| E13 | 2026-12-31 | `4b91879721` | dev (Maestro, emulador Android) | passou | PR titsch-guilherme/my-family-pal#1129; jornada 02/35 passou inteira, no lote com os PRs 1127 e 1128 |
| E14 | 2027-01-01 | `747e78436c` | Local (Vitest, Playwright e capturas do web, nuvem) | passou | [PR 1167](https://github.com/titsch-guilherme/my-family-pal/pull/1167); um ingrediente mudado leva junto a porção que a pessoa viu, se ela mudou em outro aparelho (caso novo do C06); 11 capturas do diário refeitas, 95,9% a 99,9%; web-app: foods 428, menu 239, recipes 84, shell 226, ui-web 144, teclado 70, sem falha |
| E15 | 2027-01-01 | `c60f6137cb` | dev (Playwright, web-app publicado) | passou | [PR 1167](https://github.com/titsch-guilherme/my-family-pal/pull/1167), já publicado; jornada web `27-ingredientes-no-diario` passou inteira na primeira vez, em 1,2 min; inclui alterar os ingredientes depois de registrar |
| E16 | 2027-01-01 | `e7efae44e4` | Local (JVM, Gradle, nuvem) | passou | [PR 1177](https://github.com/titsch-guilherme/my-family-pal/pull/1177); "Alterar registro" envia só o que a pessoa mudou, também com o registro mudado em outro aparelho (DIV-2676); suíte completa do app Android: 5.414 testes, nenhuma falha |
| E17 | 2027-01-01 | `78a48a70e9` | dev | passou | PR titsch-guilherme/my-family-pal#1177; jornada 02/35 do Android no emulador, com o app de dev desse commit |
| E18 | 2027-01-01 | `b6c75b37fa` | Local (Vitest, nuvem) | passou | [PR 1214](https://github.com/titsch-guilherme/my-family-pal/pull/1214), rodada r43: suítes `web-app/foods` 436, `web-app/menu` 256 e `web-app/recipes` 84, sem falha; capturas das telas mudadas refeitas |
| E19 | 2027-01-01 | `74f82ab3f3` | Local (swift test, macOS) | passou | [PR 1210](https://github.com/titsch-guilherme/my-family-pal/pull/1210): pacotes `Foods` 397, `Menu` 228, `Recipes` 76 e `Core` 208 do app-ios, sem falha; capturas do módulo 02 refeitas |
| E20 | 2027-01-01 | `14022bf267` | dev (Maestro, simulador do iPhone) | passou | [PR 1210](https://github.com/titsch-guilherme/my-family-pal/pull/1210); jornada 02/35, no lote com os outros dois PRs da alimentação no iPhone e o PR 1177; passou inteira na primeira vez |
| E21 | 2027-01-02 | `38299e1795` | Local (JVM, Gradle, nuvem) | passou | [PR PRNUM](https://github.com/titsch-guilherme/my-family-pal/pull/PRNUM): suíte do app Android inteira, 5.598 testes, sem falha; capturas do Android refeitas no mesmo commit |
| E22 | 2027-01-02 | `0f0f6114e7` | dev (Maestro, emulador) | passou | [PR PRNUM](https://github.com/titsch-guilherme/my-family-pal/pull/PRNUM): jornada Android 02/35, de primeira, em `0f0f6114e7`; nada mudou depois nos módulos da alimentação |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-28 | validação inicial | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E1 |
| V2 | 2026-12-28 | só web: Tela `alimentacao/AdicionarAlimento` 01ad1d85→216634d5; Tela `alimentacao/Diario` ee4b1fd8→9decb56a | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E2 |
| V3 | 2026-12-30 | só and: Tela `alimentacao/AdicionarAlimento` 216634d5→617ea22a; Tela `alimentacao/Diario` 9decb56a→aebc955c; Fluxo `alimentacao/01-registrar-no-diario` 124c8cb5→fc01a89d | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E5 |
| V4 | 2026-12-30 | só web: Tela `alimentacao/AdicionarAlimento` falta em ios, web; Tela `alimentacao/Diario` falta em ios, web; Fluxo `alimentacao/01-registrar-no-diario` falta em ios, web | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E6 |
| V5 | 2026-12-30 | só ios: Tela `alimentacao/AdicionarAlimento` falta em ios; Tela `alimentacao/Diario` falta em ios; Fluxo `alimentacao/01-registrar-no-diario` falta em ios | — | C01: a tela só ganhou o aviso de restrição de vários itens e a ordem dos macros, que este critério não usa; C02: a tela só ganhou o aviso de restrição de vários itens e a ordem dos macros, que este critério não usa; C03: a tela só ganhou o aviso de restrição de vários itens e a ordem dos macros, que este critério não usa; C04: a tela só ganhou o aviso de restrição de vários itens e a ordem dos macros, que este critério não usa; C05: a tela só ganhou o aviso de restrição de vários itens e a ordem dos macros, que este critério não usa; C06: a tela só ganhou o aviso de restrição de vários itens e a ordem dos macros, que este critério não usa; C07: a tela só ganhou o aviso de restrição de vários itens e a ordem dos macros, que este critério não usa; C08: a tela só ganhou o aviso de restrição de vários itens e a ordem dos macros, que este critério não usa; C09: a tela só ganhou o aviso de restrição de vários itens e a ordem dos macros, que este critério não usa; C10: a tela só ganhou o aviso de restrição de vários itens e a ordem dos macros, que este critério não usa; C11: a tela só ganhou o aviso de restrição de vários itens e a ordem dos macros, que este critério não usa; C12: a tela só ganhou o aviso de restrição de vários itens e a ordem dos macros, que este critério não usa; C13: a tela só ganhou o aviso de restrição de vários itens e a ordem dos macros, que este critério não usa | E6 |
| V6 | 2026-12-31 | só ali: Contrato `codigo/contratos/nutrition/commands/UpdateDiaryEntry.v1.json` 64643183→1eb1fb67; Tela `alimentacao/Diario` aebc955c→db6d6e6a | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E7 |
| V7 | 2026-12-31 | só and, ios, web: Contrato `codigo/contratos/nutrition/commands/UpdateDiaryEntry.v1.json` falta em and, ios, web; Tela `alimentacao/Diario` falta em and, ios, web | — | C01: o contrato só ganhou campos opcionais de calorias rápidas e a tela só ganhou os dois estados delas, que este critério não usa; C02: o contrato só ganhou campos opcionais de calorias rápidas e a tela só ganhou os dois estados delas, que este critério não usa; C03: o contrato só ganhou campos opcionais de calorias rápidas e a tela só ganhou os dois estados delas, que este critério não usa; C04: o contrato só ganhou campos opcionais de calorias rápidas e a tela só ganhou os dois estados delas, que este critério não usa; C05: o contrato só ganhou campos opcionais de calorias rápidas e a tela só ganhou os dois estados delas, que este critério não usa; C06: o contrato só ganhou campos opcionais de calorias rápidas e a tela só ganhou os dois estados delas, que este critério não usa; C07: o contrato só ganhou campos opcionais de calorias rápidas e a tela só ganhou os dois estados delas, que este critério não usa; C08: o contrato só ganhou campos opcionais de calorias rápidas e a tela só ganhou os dois estados delas, que este critério não usa; C09: o contrato só ganhou campos opcionais de calorias rápidas e a tela só ganhou os dois estados delas, que este critério não usa; C10: o contrato só ganhou campos opcionais de calorias rápidas e a tela só ganhou os dois estados delas, que este critério não usa; C11: o contrato só ganhou campos opcionais de calorias rápidas e a tela só ganhou os dois estados delas, que este critério não usa; C12: o contrato só ganhou campos opcionais de calorias rápidas e a tela só ganhou os dois estados delas, que este critério não usa; C13: o contrato só ganhou campos opcionais de calorias rápidas e a tela só ganhou os dois estados delas, que este critério não usa | E7 |
| V8 | 2026-12-31 | só ali: Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` 415ce96b→98b39ccb; Tela `alimentacao/AdicionarAlimento` 617ea22a→5b8e8dd6 | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E8 |
| V9 | 2027-01-01 | só web: Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` falta em and, ios, web; Tela `alimentacao/AdicionarAlimento` falta em and, ios, web | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E9 |
| V10 | 2026-12-31 | só ios: Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` falta em and, ios; Tela `alimentacao/AdicionarAlimento` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E10 |
| V11 | 2026-12-31 | só and: Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` falta em and, ios, web; Tela `alimentacao/AdicionarAlimento` falta em and, ios, web | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E12 |
| V12 | 2027-01-01 | Tela `alimentacao/AdicionarAlimento` 5b8e8dd6→19c101e0 | — | C01: o desenho não mudou, e o README da tela só passou a citar o RF-ALI-DIARIO-021; C02: o desenho não mudou, e o README da tela só passou a citar o RF-ALI-DIARIO-021; C03: o desenho não mudou, e o README da tela só passou a citar o RF-ALI-DIARIO-021; C04: o desenho não mudou, e o README da tela só passou a citar o RF-ALI-DIARIO-021; C05: o desenho não mudou, e o README da tela só passou a citar o RF-ALI-DIARIO-021; C06: o desenho não mudou, e o README da tela só passou a citar o RF-ALI-DIARIO-021; C07: o desenho não mudou, e o README da tela só passou a citar o RF-ALI-DIARIO-021; C08: o desenho não mudou, e o README da tela só passou a citar o RF-ALI-DIARIO-021; C09: o desenho não mudou, e o README da tela só passou a citar o RF-ALI-DIARIO-021; C10: o desenho não mudou, e o README da tela só passou a citar o RF-ALI-DIARIO-021; C11: o desenho não mudou, e o README da tela só passou a citar o RF-ALI-DIARIO-021; C12: o desenho não mudou, e o README da tela só passou a citar o RF-ALI-DIARIO-021; C13: o desenho não mudou, e o README da tela só passou a citar o RF-ALI-DIARIO-021 | E12 |
| V13 | 2027-01-01 | só web: Tela `alimentacao/AdicionarAlimento` 19c101e0→cd615884; Tela `alimentacao/Diario` db6d6e6a→7584bd3e; Fluxo `alimentacao/01-registrar-no-diario` fc01a89d→ba3dc3de | C01, C02, C03, C04, C05, C06, C08, C09, C10, C11, C12, C13 | C07: o web não envia nada para o cardápio, e no protótipo mudaram só o menu, o código de exemplo e o aviso das calorias rápidas | E14 |
| V14 | 2027-01-01 | só and: Tela `alimentacao/AdicionarAlimento` falta em and, ios; Tela `alimentacao/Diario` falta em and, ios; Fluxo `alimentacao/01-registrar-no-diario` falta em and, ios | — | C01: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C02: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C03: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C04: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C05: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C06: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C07: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C08: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C09: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C10: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C11: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C12: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C13: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app | E13 |
| V15 | 2027-01-01 | só ios: Tela `alimentacao/AdicionarAlimento` falta em ios; Tela `alimentacao/Diario` falta em ios; Fluxo `alimentacao/01-registrar-no-diario` falta em ios | — | C01: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C02: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C03: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C04: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C05: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C06: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C07: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C08: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C09: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C10: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C11: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C12: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app; C13: no protótipo mudaram o menu do web, o código de exemplo do produto de marca e as calorias rápidas, e o fluxo só ganhou passos de outros RFs (rodadas r41 e r42), sem nada dos ingredientes nem do menu deste app | E11 |
| V16 | 2027-01-01 | só web: Tela `alimentacao/AdicionarAlimento` cd615884→d2b144de | C01, C02, C03, C04, C05, C06, C08, C09, C10, C11, C12, C13 | C07: no web a tela mostra o que o serviço devolve, e este PR não muda o serviço nem esse passo | E18 |
| V17 | 2027-01-01 | só ios: Tela `alimentacao/AdicionarAlimento` falta em and, ios | C01, C02, C03, C04, C05, C06, C08, C09, C10, C11, C12, C13 | C07: o serviço grava o ajuste só no registro de quem registrou, e este PR não muda o serviço nem o que a tela envia ao cardápio | E19 |
| V18 | 2027-01-02 | só and: Tela `alimentacao/AdicionarAlimento` falta em and | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13 | — | E21 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
