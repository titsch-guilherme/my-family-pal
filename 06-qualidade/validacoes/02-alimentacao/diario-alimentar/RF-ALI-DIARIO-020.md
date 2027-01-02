---
id: VAL-RF-ALI-DIARIO-020
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario]
afeta: [servico-alimentacao, web-app, app-android, app-ios]
rf: RF-ALI-DIARIO-020
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-ALI-DIARIO-020 Alterar os valores de um registro de calorias rápidas

Requisito: [RF-ALI-DIARIO-020](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-020--alterar-os-valores-de-um-registro-de-calorias-rápidas) · capacidade `diario-alimentar` · matriz: [RF-ALI-DIARIO-020](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-DIARIO-020` | `6776edb3519d9602` | E1 |
| Cenário | `Mudar só as calorias` | `cd24a8e265b1cbd6` | E1 |
| Cenário | `Mudar só um macro` | `cb7737a63174cf93` | E1 |
| Cenário | `Preencher ou apagar um macro` | `a50581d37fc9ab4f` | E1 |
| Cenário | `Mudar a descrição` | `94bf3e18434a4095` | E1 |
| Cenário | `Macros acima das calorias` | `8a5da580da61e87b` | E1 |
| Cenário | `Valor fora do limite ao alterar` | `f916f22f58f9b5f1` | E1 |
| RN | `RN-ALI-DIARIO-023` | `97a9a082f02790ac` | E1 |
| Contrato | `codigo/contratos/nutrition/commands/UpdateDiaryEntry.v1.json` | `1eb1fb67c4166740` | E1 |
| Tela | `alimentacao/AdicionarAlimento` | `d2b144de48dae01b` | E12 |
| Tela | `alimentacao/Diario` | `7584bd3e8cc0cb25` | E12 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E1 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E1 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E12 |
| Componente | `EnergySummary` | `78a26a322201cfa5` | E1 |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | E1 |
| Componente | `Fab` | `721c3d9673ee8979` | E1 |
| Componente | `Field` | `d52ff7b13a7cc200` | E1 |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | E12 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 |
| Componente | `MacroSplit` | `86205948271f3231` | E1 |
| Componente | `MealLog` | `79c4e265749b3e59` | E1 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | E1 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E1 |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` | E12 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E1 |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 |
| Componente | `Slider` | `6680928fe2752492` | E1 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E1 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |
| Fluxo | `alimentacao/01-registrar-no-diario` | `ba3dc3de008adc85` | E12 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-DIARIO-020` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Mudar só as calorias | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-020.test.ts` | Local (Vitest) | E1 | passou |
| C02 Mudar só um macro | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-020.test.ts` | Local (Vitest) | E1 | passou |
| C03 Preencher ou apagar um macro | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-020.test.ts` | Local (Vitest) | E1 | passou |
| C04 Mudar a descrição | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-020.test.ts` | Local (Vitest) | E1 | passou |
| C05 Macros acima das calorias | ali | N/A | N/A — a linha do aviso é da tela; o serviço grava o que foi digitado, o que o C02 confere | — | — | — |
| C06 Valor fora do limite ao alterar | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-020.test.ts` | Local (Vitest) | E1 | passou |
| C01 Mudar só as calorias | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-020.test.tsx` | Local (Vitest) | E12 | passou |
| C02 Mudar só um macro | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-020.test.tsx` | Local (Vitest) | E12 | passou |
| C03 Preencher ou apagar um macro | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-020.test.tsx` | Local (Vitest) | E12 | passou |
| C04 Mudar a descrição | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-020.test.tsx` | Local (Vitest) | E12 | passou |
| C05 Macros acima das calorias | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-020.test.tsx` | Local (Vitest) | E12 | passou |
| C06 Valor fora do limite ao alterar | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-020.test.tsx` | Local (Vitest) | E12 | passou |
| C01 Mudar só as calorias | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario020Test.kt` | Local (Gradle) | E10 | passou |
| C02 Mudar só um macro | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario020Test.kt` | Local (Gradle) | E10 | passou |
| C03 Preencher ou apagar um macro | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario020Test.kt` | Local (Gradle) | E10 | passou |
| C04 Mudar a descrição | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario020Test.kt` | Local (Gradle) | E10 | passou |
| C05 Macros acima das calorias | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario020Test.kt` | Local (Gradle) | E10 | passou |
| C06 Valor fora do limite ao alterar | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario020Test.kt` | Local (Gradle) | E10 | passou |
| C01 Mudar só as calorias | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/37-alterar-calorias-rapidas.yaml` | dev | E11 | passou |
| C02 Mudar só um macro | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/37-alterar-calorias-rapidas.yaml` | dev | E11 | passou |
| C03 Preencher ou apagar um macro | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/37-alterar-calorias-rapidas.yaml` | dev | E11 | passou |
| C04 Mudar a descrição | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/37-alterar-calorias-rapidas.yaml` | dev | E11 | passou |
| C06 Valor fora do limite ao alterar | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/37-alterar-calorias-rapidas.yaml` | dev | E11 | passou |
| C01 Mudar só as calorias | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario020Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C02 Mudar só um macro | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario020Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C03 Preencher ou apagar um macro | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario020Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C04 Mudar a descrição | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario020Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C05 Macros acima das calorias | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario020Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C06 Valor fora do limite ao alterar | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario020Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C01 Mudar só as calorias | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/03-diario-alimentar.spec.mjs` | dev | E13 | passou |
| C02 Mudar só um macro | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/03-diario-alimentar.spec.mjs` | dev | E13 | passou |
| C03 Preencher ou apagar um macro | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/03-diario-alimentar.spec.mjs` | dev | E13 | passou |
| C04 Mudar a descrição | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/03-diario-alimentar.spec.mjs` | dev | E13 | passou |
| C06 Valor fora do limite ao alterar | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/03-diario-alimentar.spec.mjs` | dev | E13 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-31 | `215739fcbe` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#1103: suíte de escrita do serviço, com `rf-ali-diario-020`; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-31 | `1149d14aa` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#1117: suíte `web-app/foods`, com `rf-ali-diario-020`, e capturas `diario-editar-rapidas` e `diario-editar-rapidas-aviso` |
| E3 | 2027-01-01 | `513bad550` | dev (Playwright, web-app publicado) | passou | Jornada web `03-diario-alimentar`, com a edição das calorias rápidas (C01, C02, C03, C04 e C06); suíte E2E do módulo, 30 de 30 |
| E4 | 2026-12-31 | `538c3a8b8b` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1127; pacote `Foods` do app-ios 354 de 354, com `RfAliDiario020Tests`, e capturas `diario-editar-rapidas` e `diario-editar-rapidas-aviso` |
| E5 | 2026-12-31 | `483dabb68c` | dev (Maestro, simulador do iPhone) | passou | PR titsch-guilherme/my-family-pal#1127; jornada 02/03 passou inteira na primeira vez, com C01, C02, C03, C04 e C06 |
| E6 | 2026-12-31 | `b6f8f645bf` | Local (Gradle, nuvem) | passou | PR das calorias rápidas no Android: 4.892 testes do app em dev, prod e mock, com `RfAliDiario020Test`, Lint e `verifyArchitecture`; capturas `diario-editar-rapidas` e `diario-editar-rapidas-aviso` |
| E7 | 2026-12-31 | `4b91879721` | dev (Maestro, emulador Android) | passou | PR titsch-guilherme/my-family-pal#1129; jornada 02/37 passou inteira, no lote com os PRs 1127 e 1128 |
| E8 | 2027-01-01 | `74f82ab3f3` | Local (swift test, macOS) | passou | [PR 1210](https://github.com/titsch-guilherme/my-family-pal/pull/1210): pacotes `Foods` 397, `Menu` 228, `Recipes` 76 e `Core` 208 do app-ios, sem falha; capturas do módulo 02 refeitas |
| E9 | 2027-01-01 | `14022bf267` | dev (Maestro, simulador do iPhone) | passou | [PR 1210](https://github.com/titsch-guilherme/my-family-pal/pull/1210); jornada 02/03, no lote com os outros dois PRs da alimentação no iPhone e o PR 1177; passou inteira na primeira vez |
| E10 | 2027-01-02 | `347676c6b2` | Local (JVM, Gradle, nuvem) | passou | [PR 1280](https://github.com/titsch-guilherme/my-family-pal/pull/1280): suíte do app Android, 5.500 testes, nenhuma falha; captura nova `adicionar-alimento-calorias-rapidas-aviso`, 8 imagens com 95% ou mais |
| E11 | 2027-01-02 | `0f0f6114e7` | dev (Maestro, emulador Android) | passou | [PR 1280](https://github.com/titsch-guilherme/my-family-pal/pull/1280): jornada 02/37 passou inteira na primeira vez, às 03:07 UTC, no lote com o PR 1269 (`lote/android-02-2027-01-02`) |
| E12 | 2027-01-02 | `8ba0443811` | Local (Vitest, nuvem) | passou | [PR 1290](https://github.com/titsch-guilherme/my-family-pal/pull/1290): web-app foods 450, recipes 95, menu 263 e shell 258, sem falha; capturas do web refeitas em `8ba0443811`, com o mesmo código do web, e comparadas com o protótipo |
| E13 | 2027-01-02 | `8ba0443811` | dev (Playwright, web-app publicado de `7548fc3234`) | passou | [PR 1290](https://github.com/titsch-guilherme/my-family-pal/pull/1290): suíte web do 02 em dev, 31 de 31, das 02:06 às 02:28 UTC |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-31 | validação inicial | C01, C02, C03, C04, C05, C06 | — | E1 |
| V2 | 2027-01-01 | só ios: Tela `alimentacao/AdicionarAlimento` novo; Tela `alimentacao/Diario` db6d6e6a→7584bd3e; Componente `EmptyState` novo; Componente `FoodItem` novo; Componente `ScannerFrame` novo; Fluxo `alimentacao/01-registrar-no-diario` novo | C01, C02, C03, C04, C05, C06 | — | E8 |
| V3 | 2027-01-02 | só and: Tela `alimentacao/AdicionarAlimento` falta em and, web; Tela `alimentacao/Diario` falta em and, web; Componente `EmptyState` falta em and, web; Componente `FoodItem` falta em and, web; Componente `ScannerFrame` falta em and, web; Fluxo `alimentacao/01-registrar-no-diario` falta em and, web | C01, C02, C03, C04, C05, C06 | — | E10 |
| V4 | 2027-01-02 | só web: Tela `alimentacao/AdicionarAlimento` falta em web; Tela `alimentacao/Diario` falta em web; Componente `EmptyState` falta em web; Componente `FoodItem` falta em web; Componente `ScannerFrame` falta em web; Fluxo `alimentacao/01-registrar-no-diario` falta em web | C01, C02, C03, C04, C05, C06 | — | E12 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
