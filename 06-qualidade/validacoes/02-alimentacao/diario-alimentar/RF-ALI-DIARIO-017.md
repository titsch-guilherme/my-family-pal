---
id: VAL-RF-ALI-DIARIO-017
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario]
afeta: []
rf: RF-ALI-DIARIO-017
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-ALI-DIARIO-017 Adicionar vários alimentos de uma vez

Requisito: [RF-ALI-DIARIO-017](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-017--adicionar-vários-alimentos-de-uma-vez) · capacidade `diario-alimentar` · matriz: [RF-ALI-DIARIO-017](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-DIARIO-017` | `9440b8fa97bb1b41` | — |
| Cenário | `Juntar e registrar` | `0bade830d828132b` | — |
| Cenário | `Desistir` | `aa02bbc36af845b1` | — |
| RN | `RN-ALI-DIARIO-018` | `b4aecc38e989944d` | — |
| Contrato | `codigo/contratos/nutrition/queries/ListRecentAndFavoriteItems.v1.json` | `d3b8888e6294401e` | — |
| Contrato | `codigo/contratos/nutrition/commands/LogFood.v1.json` | `f8bab0cf0a46df0a` | — |
| Tela | `alimentacao/AdicionarAlimento` | `c690642d80f89581` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MacroSplit` | `86205948271f3231` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | — |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` | — |
| Componente | `Sheet` | `d93df14393e5f570` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/01-registrar-no-diario` | `13ded2057ccde397` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-DIARIO-017` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Juntar e registrar | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-017.test.ts` | Local (Vitest) | E1 | passou |
| C01 Juntar e registrar | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario017Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C01 Juntar e registrar | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/11-codigo-de-barras-e-escolhidos.yaml` | dev | E10 | passou |
| C01 Juntar e registrar | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario017Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C01 Juntar e registrar | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/11-codigo-de-barras-e-escolhidos.yaml` | dev | E11 | passou |
| C01 Juntar e registrar | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-017.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Desistir | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-017.test.ts` | Local (Vitest) | E1 | passou |
| C02 Desistir | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario017Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C02 Desistir | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/11-codigo-de-barras-e-escolhidos.yaml` | dev | E10 | passou |
| C02 Desistir | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario017Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C02 Desistir | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/11-codigo-de-barras-e-escolhidos.yaml` | dev | E11 | passou |
| C02 Desistir | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-017.test.tsx` | Local (Vitest) | E3 | passou |
| C03 Itens com restrição (decidido em 2026-12-28, DEC-2544) | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RnAliDiario012VariosTest.kt` | Local (JVM, Gradle) | E5 | passou |
| C03 Itens com restrição (decidido em 2026-12-28, DEC-2544) | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/11-codigo-de-barras-e-escolhidos.yaml` | dev | E10 | passou |
| C03 Itens com restrição (decidido em 2026-12-28, DEC-2544) | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario017Tests.swift` | Local (swift test, macOS) | E12 | passou |
| C03 Itens com restrição (decidido em 2026-12-28, DEC-2544) | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/11-codigo-de-barras-e-escolhidos.yaml` | dev | E11 | passou |
| C03 Itens com restrição (decidido em 2026-12-28, DEC-2544) | ali | N/A | N/A — o aviso é da tela; o serviço registra o que ela envia | — | — | — |
| C03 Itens com restrição (decidido em 2026-12-28, DEC-2544) | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-017.test.tsx` | Local (Vitest) | E3 | passou |
| C03 Itens com restrição (decidido em 2026-12-28, DEC-2544) | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/05-dieta-e-alergias.spec.mjs` | dev | E4 | passou |
| C04 Cancelar o aviso (decidido em 2026-12-28, DEC-2544) | and | mockado (Compose na JVM + gateway em memória) | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RnAliDiario012VariosTest.kt` | Local (JVM, Gradle) | E5 | passou |
| C04 Cancelar o aviso (decidido em 2026-12-28, DEC-2544) | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/11-codigo-de-barras-e-escolhidos.yaml` | dev | E10 | passou |
| C04 Cancelar o aviso (decidido em 2026-12-28, DEC-2544) | ios | mockado (modelo de tela, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario017Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C04 Cancelar o aviso (decidido em 2026-12-28, DEC-2544) | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/11-codigo-de-barras-e-escolhidos.yaml` | dev | E11 | passou |
| C04 Cancelar o aviso (decidido em 2026-12-28, DEC-2544) | ali | N/A | N/A — o aviso é da tela; o serviço registra o que ela envia | — | — | — |
| C04 Cancelar o aviso (decidido em 2026-12-28, DEC-2544) | web | mockado (Testing Library + gateway em memória) | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-017.test.tsx` | Local (Vitest) | E3 | passou |
| C04 Cancelar o aviso (decidido em 2026-12-28, DEC-2544) | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/05-dieta-e-alergias.spec.mjs` | dev | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-30 | `43794e2dca` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#1034; aviso único de restrição (DIV-2472) e textos no singular (DIV-2475); suíte `foods` do web-app 356 de 356 |
| E4 | 2026-12-30 | `d782723da1` | dev | passou | PR titsch-guilherme/my-family-pal#1034; site e API de dev (entrega `3ed54d8f`): jornada web `05-dieta-e-alergias` passou inteira, com o C03 e o C04 (DEC-2592) |
| E5 | 2026-12-30 | `53e05ba78d` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#1047; aviso único de restrição (DIV-2472) e textos no singular (DIV-2475); suíte do módulo 02 no Android, 4.286 testes sem falha |
| E6 | 2026-12-31 | `d4ebf4f71c` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1079; aviso único de restrição (DIV-2472) e textos no singular (DIV-2475); pacote `Foods` do app-ios 340 de 340 |
| E7 | 2026-12-31 | `02e226940e` | dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | PR titsch-guilherme/my-family-pal#1079: jornada 02/11 passou inteira |
| E8 | 2026-12-31 | `339b12f8cc` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1101; pacote `Foods` do app-ios 341 de 341 |
| E9 | 2026-12-31 | `339b12f8cc` | dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | PR titsch-guilherme/my-family-pal#1101; jornada 02/11 passou inteira, com o aviso de restrição dos escolhidos |
| E10 | 2027-01-01 | `78a48a70e9` | dev | passou | PR titsch-guilherme/my-family-pal#1177; jornada 02/11 do Android no emulador, com o app de dev desse commit |
| E11 | 2027-01-01 | `c32535b551` | dev | passou | PR titsch-guilherme/my-family-pal#1177; jornada 02/11 do iPhone no simulador, com o app de dev desse commit |
| E12 | 2027-01-01 | `74f82ab3f3` | Local (swift test, macOS) | passou | [PR 1210](https://github.com/titsch-guilherme/my-family-pal/pull/1210): pacotes `Foods` 397, `Menu` 228, `Recipes` 76 e `Core` 208 do app-ios, sem falha; capturas do módulo 02 refeitas |
| E13 | 2027-01-01 | `14022bf267` | dev (Maestro, simulador do iPhone) | passou | [PR 1210](https://github.com/titsch-guilherme/my-family-pal/pull/1210); jornada 02/11, no lote com os outros dois PRs da alimentação no iPhone e o PR 1177; passou inteira na primeira vez |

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
