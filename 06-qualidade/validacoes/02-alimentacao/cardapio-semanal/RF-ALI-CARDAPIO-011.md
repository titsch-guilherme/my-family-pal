---
id: VAL-RF-ALI-CARDAPIO-011
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario]
afeta: []
rf: RF-ALI-CARDAPIO-011
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-ALI-CARDAPIO-011 Consultar o cardápio de hoje

Requisito: [RF-ALI-CARDAPIO-011](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-011--consultar-o-cardápio-de-hoje) · capacidade `cardapio-semanal` · matriz: [RF-ALI-CARDAPIO-011](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-CARDAPIO-011` | `c4651fa6741e70c0` | — |
| Cenário | `Hoje` | `da9c62b962749771` | — |
| Cenário | `Cardápio em rascunho` | `86ae312401044c8f` | — |
| RN | `RN-ALI-CARDAPIO-001` | `bf09c5d544d2c0e2` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-CARDAPIO-011` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Hoje | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-011.test.ts` | Local (Vitest) | E1 | passou |
| C01 Hoje | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio011Test.kt` | Local (JVM, Gradle, nuvem) | E4 | passou |
| C01 Hoje | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/13-cardapio-meta-e-diario-do-dia.yaml` | dev | E5 | passou |
| C01 Hoje | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio011Tests.swift` | Local (swift test, macOS) | E9 | passou |
| C01 Hoje | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-011.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Hoje | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/22-guia-e-cardapio-de-dois-adultos.spec.mjs` | dev | E3 | passou |
| C02 Cardápio em rascunho | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-011.test.ts` | Local (Vitest) | E1 | passou |
| C02 Cardápio em rascunho | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio011Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Cardápio em rascunho | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/13-cardapio-meta-e-diario-do-dia.yaml` | dev | E5 | passou |
| C02 Cardápio em rascunho | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio011Tests.swift` | Local (swift test, macOS) | E9 | passou |
| C02 Cardápio em rascunho | ios | screenshot (iOS) | `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json` | Local (simulador iOS) | E9 | passou |
| C02 Cardápio em rascunho | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-011.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Cardápio em rascunho | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/22-guia-e-cardapio-de-dois-adultos.spec.mjs` | dev | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2027-01-01 | `60c3fc84e6` | dev (Playwright, web-app publicado de `60c3fc84e6`) | passou | [PR 1214](https://github.com/titsch-guilherme/my-family-pal/pull/1214) já em dev: jornada web `22-guia-e-cardapio-de-dois-adultos`, às 20:07 UTC. No mesmo dia passaram as jornadas web 03, 06, 18, 28 e 30 |
| E4 | 2027-01-01 | `89fa57ef74` | Local (JVM, Gradle, nuvem) | passou | PR 1225; suíte do 02 inteira, 5.438 testes, 0 falhas |
| E5 | 2027-01-01 | `89fa57ef74` | dev | passou | PR titsch-guilherme/my-family-pal#1225; jornada 02/13 do Android no emulador, com o app de dev desse commit |
| E6 | 2027-01-02 | `28cfcd006d` | Local (swift test, macOS) | passou | [PR 1254](https://github.com/titsch-guilherme/my-family-pal/pull/1254): virada do dia (`RN-ALI-CARDAPIO-028`); pacotes `Menu` 244, `Foods` 409, `Recipes` 76 e `Core` 220 do app-ios, sem falha |
| E7 | 2027-01-01 | `14022bf267` | dev (Maestro, simulador do iPhone) | passou | [PR 1254](https://github.com/titsch-guilherme/my-family-pal/pull/1254); jornada 02/13, no lote com os outros dois PRs da alimentação no iPhone e o PR 1177 |
| E8 | 2027-01-02 | `28cfcd006d` | Local (simulador iOS) | passou | [PR 1254](https://github.com/titsch-guilherme/my-family-pal/pull/1254): captura `cardapio-hoje-rascunho` no iPhone e no iPad, claro e escuro (DIV-2608); capturas do módulo 02 refeitas |
| E9 | 2027-01-02 | `745510e747` | Local (swift test, macOS) | passou | [PR 1283](https://github.com/titsch-guilherme/my-family-pal/pull/1283): pacotes `Foods` 424, `Menu` 249, `Recipes` 76 e `Core` 224 do app-ios, sem falha; capturas do módulo 02 refeitas e comparadas, com o aviso de amanhã que não carregou no domingo (DIV-2802) |
| E10 | 2027-01-02 | `a54be7fdf0` | dev (Maestro, simulador do iPhone) | passou | [PR 1283](https://github.com/titsch-guilherme/my-family-pal/pull/1283); jornada 02/13. No mesmo app, "Hoje" aberta pelo widget do Início passou sozinha de sexta 1 para sábado 2 à meia-noite (DEC-2706) |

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
