---
id: VAL-RF-ALI-DIARIO-010
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario]
afeta: []
rf: RF-ALI-DIARIO-010
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-ALI-DIARIO-010 Copiar uma refeição de outro dia

Requisito: [RF-ALI-DIARIO-010](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-010--copiar-uma-refeição-de-outro-dia) · capacidade `diario-alimentar` · matriz: [RF-ALI-DIARIO-010](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-DIARIO-010` | `6e5969aa8dca29f2` | — |
| Cenário | `Copiar o café da manhã de ontem` | `813eb3ddd7348392` | — |
| Cenário | `Refeição de destino já tem itens` | `89408ec329fc6aeb` | — |
| RN | `RN-ALI-DIARIO-010` | `ebed1fe5dd1d3370` | — |
| Contrato | `codigo/contratos/nutrition/commands/CopyDiaryMeal.v1.json` | `347c460a3b381daa` | — |
| Contrato | `codigo/contratos/nutrition/events/DiaryEntriesLogged.v1.json` | `8438bf70eb8ab719` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-DIARIO-010` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Copiar o café da manhã de ontem | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-010.test.ts` | Local (Vitest) | E1 | passou |
| C01 Copiar o café da manhã de ontem | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario010Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Copiar o café da manhã de ontem | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario010Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C01 Copiar o café da manhã de ontem | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-010.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Refeição de destino já tem itens | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-010.test.ts` | Local (Vitest) | E1 | passou |
| C02 Refeição de destino já tem itens | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario010Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Refeição de destino já tem itens | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario010Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C02 Refeição de destino já tem itens | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-010.test.tsx` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-30 | `43794e2dca` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#1034; aviso de cópia no singular (DIV-2475); suíte `foods` do web-app 356 de 356 |
| E4 | 2026-12-31 | `d4ebf4f71c` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1079; aviso de cópia no singular (DIV-2475); pacote `Foods` do app-ios 340 de 340 |
| E5 | 2026-12-31 | `2d7034bc0f` | dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | PR titsch-guilherme/my-family-pal#1079: jornada 02/03 passou inteira; em `02e226940e`, ela tinha falhado por um passo do roteiro, que rolou a lista antes de a busca responder |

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
