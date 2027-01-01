---
id: VAL-RF-ALI-ALIMENTO-013
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario]
afeta: []
rf: RF-ALI-ALIMENTO-013
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-ALI-ALIMENTO-013 Informação nutricional completa

Requisito: [RF-ALI-ALIMENTO-013](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-013--informação-nutricional-completa) · capacidade `catalogo-de-alimentos` · matriz: [RF-ALI-ALIMENTO-013](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-ALIMENTO-013` | `0e6ae95ded76a1f4` | — |
| Cenário | `Detalhe com nutrientes` | `ee003d76b299ceb5` | — |
| Cenário | `Nutriente não informado` | `6ead2dcb4a7c1a69` | — |
| Cenário | `Cadastrar nutrientes opcionais` | `4a5e817b8bc834fe` | — |
| RN | `RN-ALI-ALIMENTO-014` | `12dcfb6220a93410` | — |
| Contrato | `codigo/contratos/nutrition/commands/CreateFood.v1.json` | `afa92dcbd8d74f05` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetFood.v1.json` | `b3d20e8dd70fddfa` | — |
| Contrato | `codigo/contratos/nutrition/commands/UpdateFood.v1.json` | `66075d40e6bc63ab` | — |
| Tela | `alimentacao/AdicionarAlimento` | `c690642d80f89581` | — |
| Tela | `alimentacao/Alimentos` | `f586c877ac73d879` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | — |
| Componente | `Fab` | `721c3d9673ee8979` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MacroSplit` | `86205948271f3231` | — |
| Componente | `NavigationRail` | `1ef68b25fb714a8e` | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | — |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `893ee580fec3df97` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/01-registrar-no-diario` | `13ded2057ccde397` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-ALIMENTO-013` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Detalhe com nutrientes | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-013.test.ts` | Local (Vitest) | E1 | passou |
| C01 Detalhe com nutrientes | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento013Test.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Detalhe com nutrientes | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/11-codigo-de-barras-e-escolhidos.yaml` | dev | E4 | passou |
| C01 Detalhe com nutrientes | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento013Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C01 Detalhe com nutrientes | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/11-codigo-de-barras-e-escolhidos.yaml` | dev | E5 | passou |
| C01 Detalhe com nutrientes | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-013.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Nutriente não informado | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-013.test.ts` | Local (Vitest) | E1 | passou |
| C02 Nutriente não informado | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento013Test.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Nutriente não informado | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/01-catalogo-de-alimentos.yaml` | dev | E6 | passou |
| C02 Nutriente não informado | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento013Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C02 Nutriente não informado | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-013.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Cadastrar nutrientes opcionais | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-013.test.ts` | Local (Vitest) | E1 | passou |
| C03 Cadastrar nutrientes opcionais | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento013Test.kt` | Local (JVM, Gradle) | E3 | passou |
| C03 Cadastrar nutrientes opcionais | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/01-catalogo-de-alimentos.yaml` | dev | E6 | passou |
| C03 Cadastrar nutrientes opcionais | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento013Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C03 Cadastrar nutrientes opcionais | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-013.test.tsx` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `eba8eb4e` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2027-01-01 | `ea5a0158d1` | Local (JVM, Gradle, nuvem) | passou | PR do `RF-ALI-DIARIO-021` no Android (branch `claude/registro-termina-sozinho-android-1798787663`); as linhas sob Gordura usam o nome curto (DIV-2752); testes e Lint do módulo `feature:foods`, nenhuma falha |
| E4 | 2027-01-01 | `78a48a70e9` | dev | passou | PR titsch-guilherme/my-family-pal#1177; jornada 02/11 do Android no emulador, com o app de dev desse commit |
| E5 | 2027-01-01 | `c32535b551` | dev | passou | PR titsch-guilherme/my-family-pal#1177; jornada 02/11 do iPhone no simulador, com o app de dev desse commit |
| E6 | 2027-01-01 | `78a48a70e9` | dev | passou | PR titsch-guilherme/my-family-pal#1177; jornada 02/01 do Android no emulador, com o app de dev desse commit |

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
