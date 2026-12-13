---
id: VAL-RF-ALI-ALIMENTO-005
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario]
afeta: []
rf: RF-ALI-ALIMENTO-005
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-ALI-ALIMENTO-005 Cadastrar alimento próprio

Requisito: [RF-ALI-ALIMENTO-005](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-005--cadastrar-alimento-próprio) · capacidade `catalogo-de-alimentos` · matriz: [RF-ALI-ALIMENTO-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-ALIMENTO-005` | `442f023d72d10f45` | — |
| Cenário | `Cadastro válido` | `f98f8eee575f198c` | — |
| Cenário | `Dados obrigatórios ausentes` | `03eb56bcd2ef01ca` | — |
| Cenário | `Valores impossíveis` | `d627233a4811e591` | — |
| RN | `RN-ALI-ALIMENTO-002` | `d8c761fb992bcb1b` | — |
| RN | `RN-ALI-ALIMENTO-004` | `58034c7999f5e246` | — |
| RN | `RN-ALI-ALIMENTO-005` | `1e33340dd9e6f702` | — |
| RN | `RN-ALI-ALIMENTO-011` | `a3c7eb168b5735e0` | — |
| Contrato | `codigo/contratos/nutrition/commands/CreateFood.v1.json` | `afa92dcbd8d74f05` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-ALIMENTO-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Cadastro válido | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-005.test.ts` | Local (Vitest) | E1 | passou |
| C01 Cadastro válido | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento005Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Cadastro válido | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento005Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C01 Cadastro válido | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-005.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Dados obrigatórios ausentes | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-005.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dados obrigatórios ausentes | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento005Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Dados obrigatórios ausentes | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento005Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C02 Dados obrigatórios ausentes | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-005.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Valores impossíveis | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-005.test.ts` | Local (Vitest) | E1 | passou |
| C03 Valores impossíveis | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento005Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C03 Valores impossíveis | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliAlimento005Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C03 Valores impossíveis | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-005.test.tsx` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `eba8eb4e` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |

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
