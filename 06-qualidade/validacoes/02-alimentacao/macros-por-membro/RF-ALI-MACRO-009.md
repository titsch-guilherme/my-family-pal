---
id: VAL-RF-ALI-MACRO-009
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario]
afeta: []
rf: RF-ALI-MACRO-009
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-ALI-MACRO-009 Definir a meta por calorias e distribuição em %

Requisito: [RF-ALI-MACRO-009](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario/README.md#rf-ali-macro-009--definir-a-meta-por-calorias-e-distribuição-em-) · capacidade `macros-por-membro` · matriz: [RF-ALI-MACRO-009](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-MACRO-009` | `63f832d50c8c6963` | — |
| Cenário | `Meta por calorias` | `256acfb9eb0ea4c6` | — |
| Cenário | `Soma diferente de 100%` | `eddbf15c9eb0b566` | — |
| Cenário | `Mudar só as calorias` | `50ad8ad79c180340` | — |
| Cenário | `Trocar de modo` | `a181aaf7446c218d` | — |
| RN | `RN-ALI-MACRO-011` | `078d6d84e816a491` | — |
| Contrato | `codigo/contratos/nutrition/events/MacroTargetsSet.v1.json` | `8e40950a16d0fe7f` | — |
| Contrato | `codigo/contratos/nutrition/commands/SetMemberMacroTargets.v1.json` | `b1c6ed0f0d3cc5ba` | — |
| Tela | `alimentacao/MetaNutricional` | `e807c5f860c0e0c5` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MacroSplit` | `86205948271f3231` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/03-meta-restricoes-e-catalogo` | `87786323bf578564` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-MACRO-009` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Meta por calorias | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-macro-009.test.ts` | Local (Vitest) | E1 | passou |
| C01 Meta por calorias | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro009Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Meta por calorias | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro009Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C01 Meta por calorias | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Soma diferente de 100% | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-macro-009.test.ts` | Local (Vitest) | E1 | passou |
| C02 Soma diferente de 100% | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro009Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C02 Soma diferente de 100% | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro009Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C02 Soma diferente de 100% | ios | screenshot (iOS) | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/FoodsSnapshotTests.swift` | Local (simulador iOS) | E6 | passou |
| C02 Soma diferente de 100% | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro.test.tsx` | Local (Vitest) | E3 | passou |
| C03 Mudar só as calorias | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-macro-009.test.ts` | Local (Vitest) | E1 | passou |
| C03 Mudar só as calorias | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro009Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C03 Mudar só as calorias | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro009Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C03 Mudar só as calorias | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Trocar de modo | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-macro-009.test.ts` | Local (Vitest) | E1 | passou |
| C04 Trocar de modo | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro009Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C04 Trocar de modo | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro009Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C04 Trocar de modo | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro.test.tsx` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-25 | `c70bf1226` | Local (Vitest) | passou | PR do web e do assistente (branch `claude/project-thread-wd46ha`): o anel mostra a soma enquanto não dá 100% (`DIV-200`); módulo `foods` (224) e capturas `meta-nutricional-soma` e `meta-nutricional-percentual` |
| E4 | 2026-12-25 | `beb2e362b` | dev (Playwright, web-app publicado) | passou | Jornada web `04-meta-nutricional`, contra o web e o serviço de dev: o anel com 105% e o Salvar desativado (C02), C03 e C04 |
| E5 | 2026-12-25 | `99bd39875` | Local (JVM, Gradle) | passou | branch `claude/project-thread-qha5fg` (PR da meta sugerida e do dia a dia no Android): o anel mostra a soma enquanto não dá 100% (`DIV-200`), captura `meta-nutricional-soma`; suíte `app-android/unit-jvm` do 02 e capturas do roteiro; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E6 | 2026-12-25 | `241e7523f` | Local (simulador iOS) | passou | PR por tela do iPhone depois do PR titsch-guilherme/my-family-pal#402: o anel mostra a soma enquanto não dá 100% (`DIV-200`), captura `meta-nutricional-soma`; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |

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
