---
id: VAL-RF-ALI-DIARIO-018
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario]
afeta: []
rf: RF-ALI-DIARIO-018
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-ALI-DIARIO-018 Ver no diário os ingredientes de cada prato

Requisito: [RF-ALI-DIARIO-018](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-018--ver-no-diário-os-ingredientes-de-cada-prato) · capacidade `diario-alimentar` · matriz: [RF-ALI-DIARIO-018](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-ALI-DIARIO-018` | `4118ee323b931e73` | E1 | — |
| Cenário | `Receita registrada mostra os ingredientes` | `ed7d684bddb1b5c1` | E1 | — |
| Cenário | `Abrir a lista inteira` | `1cc9b21bc4bfb09a` | E1 | — |
| Cenário | `Alimento composto` | `d860305d205e3db4` | E1 | — |
| Cenário | `Alimento simples` | `406ac31e34785ec2` | E1 | — |
| Cenário | `A receita muda depois` | `c9c1662ddfc2b692` | E1 | — |
| Cenário | `Registro de antes da mudança` | `61c8d0a8e64737f7` | E1 | — |
| Cenário | `Copiar e remover o prato` | `d615ca573dc14795` | E1 | — |
| RN | `RN-ALI-DIARIO-021` | `5422c7bf00b52ec8` | E1 | — |
| Contrato | `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` | `296a8c240494d03e` | E8 | and, ios, web |
| Contrato | `codigo/contratos/nutrition/commands/LogFood.v1.json` | `ddd1516de917d442` | E1 | — |
| Contrato | `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` | `98b39ccb41f85706` | E8 | and, ios, web |
| Tela | `alimentacao/Diario` | `7584bd3e8cc0cb25` | E7 | and, ios, web |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E1 | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 | — |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 | — |
| Componente | `Button` | `14619664fcc3d575` | E1 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E1 | — |
| Componente | `EnergySummary` | `78a26a322201cfa5` | E1 | — |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | E1 | — |
| Componente | `Fab` | `721c3d9673ee8979` | E1 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E1 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E1 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 | — |
| Componente | `MacroSplit` | `86205948271f3231` | E1 | — |
| Componente | `MealLog` | `79c4e265749b3e59` | E1 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | E1 | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E1 | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E1 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 | — |
| Componente | `Slider` | `6680928fe2752492` | E1 | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | E1 | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 | — |
| Fluxo | `alimentacao/01-registrar-no-diario` | `ba3dc3de008adc85` | E7 | and, ios, web |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-DIARIO-018` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Receita registrada mostra os ingredientes | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-018.test.ts` | Local (Vitest) | E8 | passou |
| C01 Receita registrada mostra os ingredientes | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-018.test.tsx` | Local (Vitest) | E5 | passou |
| C02 Abrir a lista inteira | ali | N/A | N/A — abrir a lista é da tela | — | — | — |
| C02 Abrir a lista inteira | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-018.test.tsx` | Local (Vitest) | E5 | passou |
| C03 Alimento composto | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-018.test.ts` | Local (Vitest) | E8 | passou |
| C03 Alimento composto | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-018.test.tsx` | Local (Vitest) | E5 | passou |
| C04 Alimento simples | ali | N/A | N/A — não mostrar a lista é da tela; o serviço não envia ingredientes no alimento simples (C01) | — | — | — |
| C04 Alimento simples | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-018.test.tsx` | Local (Vitest) | E5 | passou |
| C05 A receita muda depois | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-018.test.ts` | Local (Vitest) | E8 | passou |
| C05 A receita muda depois | web | N/A | N/A — o registro guarda a própria cópia dos ingredientes no serviço; a tela só mostra o que ele devolve | — | — | — |
| C06 Registro de antes da mudança | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-018.test.ts` | Local (Vitest) | E8 | passou |
| C06 Registro de antes da mudança | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-018.test.tsx` | Local (Vitest) | E5 | passou |
| C07 Copiar e remover o prato | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-018.test.ts` | Local (Vitest) | E8 | passou |
| C07 Copiar e remover o prato | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-018.test.tsx` | Local (Vitest) | E5 | passou |
| C01 Receita registrada mostra os ingredientes | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario018Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C02 Abrir a lista inteira | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario018Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C03 Alimento composto | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario018Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C04 Alimento simples | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario018Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C05 A receita muda depois | ios | N/A | N/A — o registro guarda a própria cópia dos ingredientes no serviço; a tela só mostra o que ele devolve | — | — | — |
| C06 Registro de antes da mudança | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario018Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C07 Copiar e remover o prato | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario018Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C01 Receita registrada mostra os ingredientes | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario018Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C02 Abrir a lista inteira | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario018Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C03 Alimento composto | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario018Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C04 Alimento simples | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario018Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C05 A receita muda depois | and | N/A | N/A — o registro guarda a própria cópia dos ingredientes no serviço; a tela só mostra o que ele devolve | — | — | — |
| C06 Registro de antes da mudança | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario018Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C07 Copiar e remover o prato | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario018Test.kt` | Local (JVM, Gradle) | E6 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-28 | `9a91fa2a6` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#966; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-28 | `9709dda5ba` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#969; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-28 | `af8cd7cae0` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#998; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E4 | 2026-12-28 | `15b6d21da89d8fd10e48986ee04966867b99dd76` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#1010: suíte do módulo 02 no Android; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E5 | 2026-12-30 | `889289dc3e` | Local (Vitest, nuvem) | passou | [PR 1051](https://github.com/titsch-guilherme/my-family-pal/pull/1051): servico-alimentacao command-side 499 e query-side 365; web-app foods 356, menu 205, recipes 82 e shell 223, sem falha |
| E6 | 2026-12-30 | `53e05ba78d` | Local (JVM, Gradle, nuvem) | passou | [PR 1047](https://github.com/titsch-guilherme/my-family-pal/pull/1047): suíte do módulo 02 no Android, 4.286 testes sem falha |
| E7 | 2026-12-31 | `24e35a763e` | Local (swift test, macOS) | passou | [PR 1029](https://github.com/titsch-guilherme/my-family-pal/pull/1029): Menu 198, Foods 321 e Recipes 73, sem falha |
| E8 | 2027-01-02 | `c6fc9b8591` | Local (Vitest, nuvem) | passou | [PR 1275](https://github.com/titsch-guilherme/my-family-pal/pull/1275): servico-alimentacao command-side 560 e query-side 370, sem falha |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-28 | validação inicial | C01, C02, C03, C04, C05, C06, C07 | — | E1 |
| V2 | 2026-12-28 | só web: Tela `alimentacao/Diario` ee4b1fd8→9decb56a | C01, C02, C03, C04, C05, C06, C07 | — | E2 |
| V3 | 2026-12-31 | só ali, web: Tela `alimentacao/Diario` 9decb56a→aebc955c; Fluxo `alimentacao/01-registrar-no-diario` 124c8cb5→fc01a89d | C01, C02, C03, C04, C05, C06, C07 | — | E5 |
| V4 | 2026-12-31 | só and: Tela `alimentacao/Diario` falta em and, ios; Fluxo `alimentacao/01-registrar-no-diario` falta em and, ios | C01, C02, C03, C04, C05, C06, C07 | — | E6 |
| V5 | 2026-12-31 | só ios: Tela `alimentacao/Diario` falta em ios; Fluxo `alimentacao/01-registrar-no-diario` falta em ios | C01, C02, C03, C04, C05, C06, C07 | — | E7 |
| V6 | 2027-01-02 | só ali: Contrato `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` ab3bb882→296a8c24; Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` 415ce96b→98b39ccb; Tela `alimentacao/Diario` aebc955c→7584bd3e; Fluxo `alimentacao/01-registrar-no-diario` fc01a89d→ba3dc3de | C01, C02, C03, C04, C05, C06, C07 | — | E8 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
