---
id: VAL-RF-ALI-ALIMENTO-006
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario]
afeta: []
rf: RF-ALI-ALIMENTO-006
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-ALI-ALIMENTO-006 Editar alimento próprio

Requisito: [RF-ALI-ALIMENTO-006](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-006--editar-alimento-próprio) · capacidade `catalogo-de-alimentos` · matriz: [RF-ALI-ALIMENTO-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-ALIMENTO-006` | `e1d49667792f2970` | — |
| Cenário | `Edição propaga para receitas` | `00b6ff938f948188` | — |
| Cenário | `Item do catálogo base` | `0452153955e4eba3` | — |
| RN | `RN-ALI-ALIMENTO-002` | `d8c761fb992bcb1b` | — |
| RN | `RN-ALI-ALIMENTO-005` | `1e33340dd9e6f702` | — |
| RN | `RN-ALI-ALIMENTO-009` | `f475d9337bd55b4f` | — |
| Contrato | `codigo/contratos/nutrition/events/FoodUpdated.v1.json` | `a087d11024ea4bf7` | — |
| Contrato | `codigo/contratos/nutrition/commands/UpdateFood.v1.json` | `66075d40e6bc63ab` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-ALIMENTO-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Edição propaga para receitas | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-006.test.ts` | Local (Vitest) | E1 | passou |
| C01 Edição propaga para receitas | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento006Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Edição propaga para receitas | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento006Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C01 Edição propaga para receitas | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-006.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Item do catálogo base | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-006.test.ts` | Local (Vitest) | E1 | passou |
| C02 Item do catálogo base | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento006Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Item do catálogo base | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento006Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C02 Item do catálogo base | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-006.test.tsx` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `eba8eb4e` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-25 | `c832f59f2` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#751; o formulário preenche no máximo duas casas (DEC-2011); pacote `Foods` do app-ios 192 de 192 |
| E4 | 2026-12-25 | `e373f1814` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#751; com a main depois dos PRs 752 e 756; folha de ações como no protótipo; pacote `Foods` do app-ios 198 de 198 |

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
