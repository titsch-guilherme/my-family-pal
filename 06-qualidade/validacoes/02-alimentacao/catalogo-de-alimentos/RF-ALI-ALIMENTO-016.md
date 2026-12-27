---
id: VAL-RF-ALI-ALIMENTO-016
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario]
afeta: []
rf: RF-ALI-ALIMENTO-016
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-27
---

# Validação — RF-ALI-ALIMENTO-016 Cadastrar alimento com os valores de uma porção do rótulo

Requisito: [RF-ALI-ALIMENTO-016](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-016--cadastrar-alimento-com-os-valores-de-uma-porção-do-rótulo) · capacidade `catalogo-de-alimentos` · matriz: [RF-ALI-ALIMENTO-016](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-ALIMENTO-016` | `61332035168735b5` | — |
| Cenário | `Valores por porção` | `40d8fcabd68b5b9f` | — |
| Cenário | `Etapas` | `afaf415dab69f5b8` | — |
| Cenário | `Nome da porção obrigatório na porção personalizada` | `9bdbcd81441b8e6c` | — |
| RN | `RN-ALI-ALIMENTO-013` | `02675badadaf9368` | — |
| RN | `RN-ALI-ALIMENTO-018` | `453723f377d562fd` | — |
| Contrato | `codigo/contratos/nutrition/commands/CreateFood.v1.json` | `afa92dcbd8d74f05` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-ALIMENTO-016` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Valores por porção | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-016.test.ts` | Local (Vitest) | E3 | passou |
| C01 Valores por porção | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento016Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Valores por porção | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento016Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C01 Valores por porção | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-016.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Cadastro numa página | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-016.test.ts` | Local (Vitest) | E3 | passou |
| C02 Cadastro numa página | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento016Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Cadastro numa página | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento016Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C02 Cadastro numa página | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-016.test.tsx` | Local (Vitest) | E3 | passou |
| C03 Porção personalizada sem nome | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-016.test.ts` | Local (Vitest) | E3 | passou |
| C03 Porção personalizada sem nome | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento016Test.kt` | Local (JVM, Gradle) | E4 | passou |
| C03 Porção personalizada sem nome | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento016Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C03 Porção personalizada sem nome | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-016.test.tsx` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `eba8eb4e` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-25 | `5c4c41780` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#748; 12 testes do serviço e do web, e a jornada do web contra dev |
| E4 | 2026-12-27 | `a8fe7da31` | Local (JVM, Gradle) | passou | PR do Android do C03 (branch `claude/project-thread-hh46n3`); suíte unitária do app inteira (3.453 testes), na nuvem |
| E5 | 2026-12-27 | `2eac6e441` | Local (swift test, macOS) | passou | PR do iPhone do RF-ALI-RECEITA-013; suítes Core (132), Foods (271) e Recipes (68), num Mac; a câmera é simulada nos testes |
| E6 | 2026-12-27 | `485f4f6ca` | Local (swift test, macOS) | passou | suítes do iPhone na MMB: Core (159), Foods (271), Recipes (69), Menu (105) e 128 capturas, sem falha; a câmera é simulada nos testes; PR titsch-guilherme/my-family-pal#915; a jornada 02/01 passou contra dev no simulador, no mesmo SHA |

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

- A r27 (2026-12-25) trocou o C02 e o C03 pelo que a tela aprovada faz. O web, o serviço, o Android e o iPhone têm teste do C03.
