---
id: VAL-RF-ALI-RECEITA-009
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario]
afeta: []
rf: RF-ALI-RECEITA-009
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-ALI-RECEITA-009 Valores por ingrediente e nutrientes por porção

Requisito: [RF-ALI-RECEITA-009](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario/README.md#rf-ali-receita-009--valores-por-ingrediente-e-nutrientes-por-porção) · capacidade `catalogo-de-receitas` · matriz: [RF-ALI-RECEITA-009](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-RECEITA-009` | `97ed084e2a22be3a` | — |
| Cenário | `Conteúdo por porção` | `1c05d3de251880b3` | — |
| Cenário | `Nutrientes por porção` | `d7459c4fc65ba8ce` | — |
| RN | `RN-ALI-RECEITA-010` | `174421a1594ad27f` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetRecipe.v1.json` | `978db00129584017` | — |
| Tela | `alimentacao/Receitas` | `ad599d63540f9a21` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Fab` | `721c3d9673ee8979` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MacroSplit` | `86205948271f3231` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | — |
| Componente | `Sheet` | `d93df14393e5f570` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/02-planejar-a-semana` | `16f825fa588a75da` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-RECEITA-009` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Conteúdo por porção | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-receita-009.test.ts` | Local (Vitest) | E1 | passou |
| C01 Conteúdo por porção | and | unidade | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliReceita009Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C01 Conteúdo por porção | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/02-receitas-da-familia.yaml` | dev | E6 | passou |
| C01 Conteúdo por porção | ios | unidade | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAliReceita009Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C01 Conteúdo por porção | web | unidade | `codigo/apps/web-app/modules/recipes/tests/rf-ali-receita-009.test.tsx` | Local (Vitest) | E3 | passou |
| C01 Conteúdo por porção | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/02-receitas-da-familia.spec.mjs` | dev | E4 | passou |
| C02 Nutrientes por porção | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-receita-009.test.ts` | Local (Vitest) | E1 | passou |
| C02 Nutrientes por porção | and | unidade | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliReceita009Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C02 Nutrientes por porção | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/02-receitas-da-familia.yaml` | dev | E6 | passou |
| C02 Nutrientes por porção | ios | unidade | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/RfAliReceita009Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C02 Nutrientes por porção | web | unidade | `codigo/apps/web-app/modules/recipes/tests/rf-ali-receita-009.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Nutrientes por porção | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/02-receitas-da-familia.spec.mjs` | dev | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2027-01-01 | `0805caaece` | Local (Vitest, nuvem) | passou | [PR 1179](https://github.com/titsch-guilherme/my-family-pal/pull/1179): DIV-2771 no web ("Saturada" sob Gordura): suítes `web-app/recipes` 84 e `web-app/teclado` 70, sem falha; `receitas-detalhe` e `receitas-detalhe-flexivel` de 97,8% a 98,5% do protótipo |
| E4 | 2027-01-01 | `25a9976743` | dev (Playwright, web-app publicado de `25a9976743`) | passou | [PR 1183](https://github.com/titsch-guilherme/my-family-pal/pull/1183): jornada web `02-receitas-da-familia`, às 12:31 UTC, com os PRs 1171 e 1179 publicados |
| E5 | 2027-01-01 | `493cfd7d8d` | Local (JVM, Gradle, nuvem) | passou | [PR 1177](https://github.com/titsch-guilherme/my-family-pal/pull/1177); a linha sob Gordura usa o nome curto (DIV-2771); suíte completa do app Android: 5.425 testes, nenhuma falha |
| E6 | 2027-01-01 | `8fcb04d626` | dev | passou | PR titsch-guilherme/my-family-pal#1177; jornada 02/02 do Android no emulador, com o app de dev desse commit |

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
