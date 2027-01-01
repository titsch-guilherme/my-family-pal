---
id: VAL-RF-ALI-DIARIO-008
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario]
afeta: []
rf: RF-ALI-DIARIO-008
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-ALI-DIARIO-008 Editar e remover um registro

Requisito: [RF-ALI-DIARIO-008](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-008--editar-e-remover-um-registro) · capacidade `diario-alimentar` · matriz: [RF-ALI-DIARIO-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-DIARIO-008` | `2c842b4f247ace73` | — |
| Cenário | `Editar a quantidade` | `123b4241a5f84433` | — |
| Cenário | `Mover para outra refeição` | `de74d2a1e90815e0` | — |
| Cenário | `Remover` | `76a7963cdd772bd7` | — |
| RN | `RN-ALI-DIARIO-001` | `43da9884d87b2d92` | — |
| RN | `RN-ALI-DIARIO-006` | `ba91b933545abcdf` | — |
| RN | `RN-ALI-DIARIO-019` | `e8f741a586813586` | — |
| Contrato | `codigo/contratos/nutrition/commands/DeleteDiaryEntry.v1.json` | `8d1434f91c9020a6` | — |
| Contrato | `codigo/contratos/nutrition/events/DiaryEntryDeleted.v1.json` | `e66b9c7a8a2760ea` | — |
| Contrato | `codigo/contratos/nutrition/events/DiaryEntryUpdated.v1.json` | `f8e305a35db31b40` | — |
| Contrato | `codigo/contratos/nutrition/commands/UpdateDiaryEntry.v1.json` | `c17dafe5f69ea487` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-DIARIO-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Editar a quantidade | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-008.test.ts` | Local (Vitest) | E1 | passou |
| C01 Editar a quantidade | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario008Test.kt` | Local (JVM, Gradle) | E11 | passou |
| C01 Editar a quantidade | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario008Tests.swift` | Local (swift test, macOS) | E13 | passou |
| C01 Editar a quantidade | ios | unidade (quem saiu da família) | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/WhoLeftTheFamilyTests.swift` | Local (swift test, macOS) | E13 | passou |
| C01 Editar a quantidade | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-008.test.tsx` | Local (Vitest) | E9 | passou |
| C02 Mover para outra refeição | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-008.test.ts` | Local (Vitest) | E1 | passou |
| C02 Mover para outra refeição | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario008Test.kt` | Local (JVM, Gradle) | E11 | passou |
| C02 Mover para outra refeição | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/03-diario-alimentar.yaml` | dev | E12 | passou |
| C02 Mover para outra refeição | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario008Tests.swift` | Local (swift test, macOS) | E13 | passou |
| C02 Mover para outra refeição | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-008.test.tsx` | Local (Vitest) | E9 | passou |
| C03 Remover | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-008.test.ts` | Local (Vitest) | E1 | passou |
| C03 Remover | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario008Test.kt` | Local (JVM, Gradle) | E11 | passou |
| C03 Remover | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/03-diario-alimentar.yaml` | dev | E12 | passou |
| C03 Remover | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario008Tests.swift` | Local (swift test, macOS) | E13 | passou |
| C03 Remover | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-008.test.tsx` | Local (Vitest) | E9 | passou |
| C01 Editar a quantidade | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/WhoLeftTheFamilyTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C01 Editar a quantidade | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/03-diario-alimentar.yaml` | dev | E12 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-25 | `34865fcf` | Local (Vitest e capturas do web, nuvem) | passou | PR titsch-guilherme/my-family-pal#737; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E4 | 2026-12-25 | `9d4cfc0b` | Local (Vitest e capturas do web, nuvem) | passou | PR titsch-guilherme/my-family-pal#761; separador de milhar digitado (DEC-2011); foods 247, recipes 68, menu 124, teclado 16 |
| E5 | 2026-12-25 | `60b4d4cd` | dev (Playwright, web-app publicado) | passou | Jornada web `03-diario-alimentar`, com "1.500" na quantidade: grava 1.500 g e 1.335 kcal (DEC-2011); suíte E2E do módulo, 25 de 25 |
| E6 | 2026-12-27 | `3eab62add` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#942; Android unit-jvm do 02: 3642 testes, nenhuma falha |
| E7 | 2026-12-26 | `166246efa` | Local (swift test, macOS) | passou | branch `local/saida-da-conta`, PR a abrir; quem saiu da família não aparece pelo id no iPhone (DIV-2121); Foods 204 testes |
| E8 | 2027-01-01 | `c56b196ecc` | Local (Vitest, Playwright e capturas do web, nuvem) | passou | branch `claude/project-thread-s2rp83` (PR do campo não tocado em "Alterar registro"): foods 416, com três casos novos do registro mudado em outro aparelho; menu 232, recipes 84, shell 226, ui-web 144, teclado 70; capturas de `diario-editar`, `diario-item-acoes`, `diario-removido` e `diario-sem-conexao` refeitas |
| E9 | 2027-01-01 | `747e78436c` | Local (Vitest, Playwright e capturas do web, nuvem) | passou | [PR 1167](https://github.com/titsch-guilherme/my-family-pal/pull/1167); depois da correção da revisão (ingrediente e porção); capturas refeitas; web-app: foods 428, menu 239, recipes 84, shell 226, ui-web 144, teclado 70, sem falha |
| E10 | 2027-01-01 | `c60f6137cb` | dev (Playwright, web-app publicado) | passou | [PR 1167](https://github.com/titsch-guilherme/my-family-pal/pull/1167), já publicado; jornada web `03-diario-alimentar` passou inteira na primeira vez, em 59 s; inclui alterar um registro |
| E11 | 2027-01-01 | `e7efae44e4` | Local (JVM, Gradle, nuvem) | passou | [PR 1177](https://github.com/titsch-guilherme/my-family-pal/pull/1177); "Alterar registro" envia só o que a pessoa mudou, também com o registro mudado em outro aparelho (DIV-2676); suíte completa do app Android: 5.414 testes, nenhuma falha |
| E12 | 2027-01-01 | `78a48a70e9` | dev | passou | PR titsch-guilherme/my-family-pal#1177; jornada 02/03 do Android no emulador, com o app de dev desse commit |
| E13 | 2027-01-01 | `74f82ab3f3` | Local (swift test, macOS) | passou | [PR 1210](https://github.com/titsch-guilherme/my-family-pal/pull/1210): pacotes `Foods` 397, `Menu` 228, `Recipes` 76 e `Core` 208 do app-ios, sem falha; capturas do módulo 02 refeitas |
| E14 | 2027-01-01 | `14022bf267` | dev (Maestro, simulador do iPhone) | passou | [PR 1210](https://github.com/titsch-guilherme/my-family-pal/pull/1210); jornada 02/03, no lote com os outros dois PRs da alimentação no iPhone e o PR 1177; passou inteira na primeira vez |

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
