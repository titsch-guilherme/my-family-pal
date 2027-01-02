---
id: VAL-RF-ALI-CARDAPIO-001
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario]
afeta: [, app-android]
rf: RF-ALI-CARDAPIO-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-ALI-CARDAPIO-001 Ver o cardápio da semana

Requisito: [RF-ALI-CARDAPIO-001](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-001--ver-o-cardápio-da-semana) · capacidade `cardapio-semanal` · matriz: [RF-ALI-CARDAPIO-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-CARDAPIO-001` | `1d511ec51222a8db` | — |
| Cenário | `Ver um dia` | `89974fca17adccd1` | — |
| Cenário | `Semana sem cardápio` | `300160707a29d3c9` | — |
| RN | `RN-ALI-CARDAPIO-001` | `bf09c5d544d2c0e2` | — |
| RN | `RN-ALI-CARDAPIO-003` | `5c931e970310a599` | — |
| RN | `RN-ALI-CARDAPIO-004` | `620dd7cd6ce6f044` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `f039e7e49cbbd721` | — |
| Tela | `alimentacao/Cardapio` | `bf4d544a18ee9da0` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MealCard` | `9641d3c1801d0c47` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `d93df14393e5f570` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/02-planejar-a-semana` | `16f825fa588a75da` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-CARDAPIO-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ver um dia | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-001.test.ts` | Local (Vitest) | E1 | passou |
| C01 Ver um dia | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio001Test.kt` | Local (JVM, Gradle, nuvem) | E4 | passou |
| C01 Ver um dia | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio001Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C01 Ver um dia | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-001.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Semana sem cardápio | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-001.test.ts` | Local (Vitest) | E1 | passou |
| C02 Semana sem cardápio | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio001Test.kt` | Local (JVM, Gradle, nuvem) | E4 | passou |
| C02 Semana sem cardápio | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio001Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C02 Semana sem cardápio | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-001.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Virada do dia | ali | N/A | N/A — passar a tela para o novo dia é do cliente (`RN-ALI-CARDAPIO-028`); a tabela de casos aprovada não pede o serviço, que devolve a semana pedida (C01) | — | — | — |
| C03 Virada do dia | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio001TurnOfDayTest.kt` | Local (JVM, Gradle, nuvem) | E4 | passou |
| C03 Virada do dia | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio001Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C03 Virada do dia | web | unidade | `codigo/apps/web-app/modules/menu/tests/rn-ali-cardapio-028.test.tsx` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2027-01-01 | `34b6f8ea5e` | Local (Vitest, nuvem) | passou | [PR 1148](https://github.com/titsch-guilherme/my-family-pal/pull/1148): virada do dia no web (`RN-ALI-CARDAPIO-028`); suíte `web-app/menu`, 239 sem falha |
| E4 | 2027-01-01 | `a64e3ccf25` | Local (JVM, Gradle, nuvem) | passou | PR do `RF-ALI-CARDAPIO-021` no Android: suíte do app em dev, prod e mock, Lint e `verifyArchitecture` sem falha; capturas das telas em 95% ou mais |
| E5 | 2027-01-02 | `28cfcd006d` | Local (swift test, macOS) | passou | [PR 1254](https://github.com/titsch-guilherme/my-family-pal/pull/1254): virada do dia (`RN-ALI-CARDAPIO-028`); pacotes `Menu` 244, `Foods` 409, `Recipes` 76 e `Core` 220 do app-ios, sem falha |
| E6 | 2027-01-01 | `32716898cc` | dev (Maestro, simulador do iPhone) | passou | [PR 1254](https://github.com/titsch-guilherme/my-family-pal/pull/1254); jornada 02/12; a 02/06 passou em `14022bf267`, que só difere no roteiro da 12, no lote com os outros dois PRs da alimentação no iPhone e o PR 1177 |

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
