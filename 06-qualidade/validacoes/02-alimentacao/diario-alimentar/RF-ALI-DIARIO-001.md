---
id: VAL-RF-ALI-DIARIO-001
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario]
afeta: [, app-android]
rf: RF-ALI-DIARIO-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-ALI-DIARIO-001 Ver o diário do dia

Requisito: [RF-ALI-DIARIO-001](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-001--ver-o-diário-do-dia) · capacidade `diario-alimentar` · matriz: [RF-ALI-DIARIO-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-DIARIO-001` | `b792dec729e17357` | — |
| Cenário | `Dia com registros e meta completa` | `e3378be6a3c91f1a` | — |
| Cenário | `Acima da meta` | `f9e79ed8e1cf01d0` | — |
| Cenário | `Membro sem meta` | `31287ce8dc092bbf` | — |
| Cenário | `Dia vazio` | `80db95982f32312c` | — |
| RN | `RN-ALI-DIARIO-001` | `43da9884d87b2d92` | — |
| RN | `RN-ALI-DIARIO-002` | `7211a3cb5d688ebe` | — |
| RN | `RN-ALI-DIARIO-003` | `e4dc7efe030b94d2` | — |
| RN | `RN-ALI-DIARIO-014` | `3e4a4864c759ef7a` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` | `e06243270f6424b9` | — |
| Tela | `alimentacao/Diario` | `c656e297b6f462f2` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EnergySummary` | `78a26a322201cfa5` | — |
| Componente | `Fab` | `721c3d9673ee8979` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MacroSplit` | `86205948271f3231` | — |
| Componente | `MealLog` | `576660c6f405db86` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `d93df14393e5f570` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/01-registrar-no-diario` | `13ded2057ccde397` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-DIARIO-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Dia com registros e meta completa | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-001.test.ts` | Local (Vitest) | E1 | passou |
| C01 Dia com registros e meta completa | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario001Test.kt` | Local (JVM, Gradle, nuvem) | E5 | passou |
| C01 Dia com registros e meta completa | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/04-meta-nutricional.yaml` | dev | E7 | passou |
| C01 Dia com registros e meta completa | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario001Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C01 Dia com registros e meta completa | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-001.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Acima da meta | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-001.test.ts` | Local (Vitest) | E1 | passou |
| C02 Acima da meta | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario001Test.kt` | Local (JVM, Gradle, nuvem) | E5 | passou |
| C02 Acima da meta | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/04-meta-nutricional.yaml` | dev | E7 | passou |
| C02 Acima da meta | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario001Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C02 Acima da meta | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-001.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Membro sem meta | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-001.test.ts` | Local (Vitest) | E1 | passou |
| C03 Membro sem meta | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario001Test.kt` | Local (JVM, Gradle, nuvem) | E5 | passou |
| C03 Membro sem meta | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/03-diario-alimentar.yaml` | dev | E6 | passou |
| C03 Membro sem meta | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario001Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C03 Membro sem meta | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-001.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Dia vazio | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-diario-001.test.ts` | Local (Vitest) | E1 | passou |
| C04 Dia vazio | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario001Test.kt` | Local (JVM, Gradle, nuvem) | E5 | passou |
| C04 Dia vazio | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/03-diario-alimentar.yaml` | dev | E6 | passou |
| C04 Dia vazio | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario001Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C04 Dia vazio | ios | screenshot (iOS) | `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json` | Local (simulador iOS) | E10 | passou |
| C04 Dia vazio | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-001.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Virada do dia | ali | N/A | N/A — passar a tela para o novo dia é do cliente (`RN-ALI-CARDAPIO-028`); a tabela de casos aprovada não pede o serviço, que devolve o dia pedido (C01) | — | — | — |
| C05 Virada do dia | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario001TurnOfDayTest.kt` | Local (JVM, Gradle, nuvem) | E5 | passou |
| C05 Virada do dia | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario001Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C05 Virada do dia | web | unidade | `codigo/apps/web-app/modules/foods/tests/rn-ali-cardapio-028.test.tsx` | Local (Vitest) | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2027-01-01 | `34b6f8ea5e` | Local (Vitest, nuvem) | passou | [PR 1148](https://github.com/titsch-guilherme/my-family-pal/pull/1148): virada do dia no web (`RN-ALI-CARDAPIO-028`); suíte `web-app/foods`, 420 sem falha |
| E4 | 2027-01-01 | `2ba0c05ded` | Local (Vitest, nuvem) | passou | [PR 1148](https://github.com/titsch-guilherme/my-family-pal/pull/1148): depois da revisão, o dia segue até a tela do registro aberta depois da virada (painel, Calorias rápidas, código de barras); suíte `web-app/foods`, 424 sem falha |
| E5 | 2027-01-01 | `a64e3ccf25` | Local (JVM, Gradle, nuvem) | passou | PR do `RF-ALI-CARDAPIO-021` no Android: suíte do app em dev, prod e mock, Lint e `verifyArchitecture` sem falha; capturas das telas em 95% ou mais |
| E6 | 2027-01-01 | `89fa57ef74` | dev | passou | PR titsch-guilherme/my-family-pal#1225; jornada 02/03 do Android no emulador, com o app de dev desse commit |
| E7 | 2027-01-01 | `89fa57ef74` | dev | passou | PR titsch-guilherme/my-family-pal#1225; jornada 02/04 do Android no emulador, com o app de dev desse commit |
| E8 | 2027-01-02 | `28cfcd006d` | Local (swift test, macOS) | passou | [PR 1254](https://github.com/titsch-guilherme/my-family-pal/pull/1254): virada do dia (`RN-ALI-CARDAPIO-028`); pacotes `Menu` 244, `Foods` 409, `Recipes` 76 e `Core` 220 do app-ios, sem falha |
| E9 | 2027-01-01 | `14022bf267` | dev (Maestro, simulador do iPhone) | passou | [PR 1254](https://github.com/titsch-guilherme/my-family-pal/pull/1254); jornada 02/03, no lote com os outros dois PRs da alimentação no iPhone e o PR 1177 |
| E10 | 2027-01-02 | `28cfcd006d` | Local (simulador iOS) | passou | [PR 1254](https://github.com/titsch-guilherme/my-family-pal/pull/1254): captura `diario-vazio` no iPhone e no iPad, claro e escuro (DIV-2608); capturas do módulo 02 refeitas |
| E11 | 2027-01-02 | `a54be7fdf0` | dev (Maestro, simulador do iPhone) | passou | [PR 1254](https://github.com/titsch-guilherme/my-family-pal/pull/1254); jornada 01/01, que o portão pede quando o código comum do app muda; no lote com o PR da r43 no iPhone |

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
