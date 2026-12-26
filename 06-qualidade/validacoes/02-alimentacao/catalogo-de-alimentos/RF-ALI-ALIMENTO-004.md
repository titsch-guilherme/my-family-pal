---
id: VAL-RF-ALI-ALIMENTO-004
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario]
afeta: []
rf: RF-ALI-ALIMENTO-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-ALI-ALIMENTO-004 Adicionar alimento do catálogo base ao catálogo da família

Requisito: [RF-ALI-ALIMENTO-004](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-004--adicionar-alimento-do-catálogo-base-ao-catálogo-da-família) · capacidade `catalogo-de-alimentos` · matriz: [RF-ALI-ALIMENTO-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-ALIMENTO-004` | `eff5824f4b717f90` | — |
| Cenário | `Adicionar` | `3a2700d3d8e75b74` | — |
| Cenário | `Já adicionado` | `99808c9aa627dd40` | — |
| Cenário | `Porção inválida` | `e0da64935906f0ac` | — |
| RN | `RN-ALI-ALIMENTO-003` | `2b266d82b74ae8ac` | — |
| Contrato | `codigo/contratos/nutrition/commands/AddFoodToFamilyCatalog.v1.json` | `ac34e0a11b4b42c1` | — |
| Contrato | `codigo/contratos/nutrition/events/FoodCreated.v1.json` | `7b697268b624609c` | — |
| Tela | `alimentacao/Alimentos` | `f586c877ac73d879` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Fab` | `721c3d9673ee8979` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MacroSplit` | `86205948271f3231` | — |
| Componente | `NavigationRail` | `1ef68b25fb714a8e` | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `893ee580fec3df97` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/03-meta-restricoes-e-catalogo` | `87786323bf578564` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-ALIMENTO-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Adicionar | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-004.test.ts` | Local (Vitest) | E3 | passou |
| C01 Adicionar | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento004Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Adicionar | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento004Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C01 Adicionar | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-004.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Já adicionado | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-004.test.ts` | Local (Vitest) | E3 | passou |
| C02 Já adicionado | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento004Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Já adicionado | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento004Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C02 Já adicionado | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-004.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Porção inválida | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-004.test.ts` | Local (Vitest) | E4 | passou |
| C03 Porção inválida | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento004Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C03 Porção inválida | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/01-catalogo-de-alimentos.spec.mjs` | dev | E5 | passou |
| C03 Porção inválida | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento004Tests.swift` | Local (swift test, macOS) | E6 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `eba8eb4e` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-24 | `e7d1a53c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#640: corte do nome da cópia que preserva a parte que diz qual é o alimento (DEC-1562 revista); command-side do `servico-alimentacao`, 311 testes, na nuvem |
| E4 | 2026-12-25 | `95126e97` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#775; Rodada r29 (DEC-1955): medida com quantidade zero ou negativa recusada; `servico-alimentacao`, 423 testes no command-side e 345 no query-side |
| E5 | 2026-12-25 | `95126e97` | dev (Playwright, web-app publicado) | passou | PR titsch-guilherme/my-family-pal#775; Jornada web `01-catalogo-de-alimentos`, com a medida zero e a negativa recusadas (DEC-1955) |
| E6 | 2026-12-25 | `f153428ee` | Local (swift test, macOS) | passou | PR dos alimentos no iPhone (branch `claude/project-thread-ys3azg`); pacotes `Foods` 227 de 227 do app-ios |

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
