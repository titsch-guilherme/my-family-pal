---
id: VAL-RF-ALI-MACRO-010
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
rf: RF-ALI-MACRO-010
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-ALI-MACRO-010 Calcular uma meta sugerida a partir do objetivo de peso

Requisito: [RF-ALI-MACRO-010](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario/README.md#rf-ali-macro-010--calcular-uma-meta-sugerida-a-partir-do-objetivo-de-peso) · capacidade `macros-por-membro` · matriz: [RF-ALI-MACRO-010](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-MACRO-010` | `fb0fa12e975a8c9f` | — |
| Cenário | `Perder peso` | `44fbbfdb7a5042b2` | — |
| Cenário | `Usar a sugestão` | `442c55ccc488c9cc` | — |
| Cenário | `Objetivo de peso já existe` | `b1112384288d3409` | — |
| Cenário | `Gasto em repouso informado (decidido em 2026-12-12, revisão r01 do 02, ALI-P-15)` | `c4539f271c639e61` | — |
| Cenário | `Ritmos aceitos` | `0b234707ae567402` | — |
| Cenário | `Manter o peso` | `943a4253fc270198` | — |
| Cenário | `Piso de segurança` | `9716a8e3d99b3d40` | — |
| Cenário | `Falta altura, sexo ou idade` | `f0dbb4f1abe1986b` | — |
| Cenário | `Dependente` | `c553654a519da5c9` | — |
| RN | `RN-ALI-MACRO-004` | `b4d3843b8172995b` | — |
| RN | `RN-ALI-MACRO-013` | `3dfe502e8c5d33f6` | — |
| RN | `RN-ALI-MACRO-014` | `d9b3e0316d33c42f` | — |
| RN | `RN-ALI-MACRO-015` | `7513b4dad4c9515c` | — |
| Contrato | `codigo/contratos/nutrition/queries/CalculateSuggestedMacroTargets.v1.json` | `125018780c392c14` | — |
| Tela | `alimentacao/MetaNutricional` | `709ba3232cf01bcd` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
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
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/03-meta-restricoes-e-catalogo` | `87786323bf578564` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-MACRO-010` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Perder peso | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-010.test.ts` | Local (Vitest) | E3 | passou |
| C01 Perder peso | and, ios |  |  |  |  |  |
| C01 Perder peso | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro-010.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Perder peso | web | componente | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro-010-unidades.test.tsx` | Local (Vitest) | E8 | passou |
| C02 Usar a sugestão | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-010.test.ts` | Local (Vitest) | E3 | passou |
| C02 Usar a sugestão | and, ios |  |  |  |  |  |
| C02 Usar a sugestão | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro-010.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Objetivo de peso já existe | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-010.test.ts` | Local (Vitest) | E3 | passou |
| C03 Objetivo de peso já existe | and, ios |  |  |  |  |  |
| C03 Objetivo de peso já existe | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro-010.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Gasto em repouso informado (decidido em 2026-12-12, revisão r01 do 02, ALI-P-15) | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-010.test.ts` | Local (Vitest) | E3 | passou |
| C04 Gasto em repouso informado (decidido em 2026-12-12, revisão r01 do 02, ALI-P-15) | and, ios |  |  |  |  |  |
| C04 Gasto em repouso informado (decidido em 2026-12-12, revisão r01 do 02, ALI-P-15) | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro-010.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Ritmos aceitos | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-010-conta.test.ts` | Local (Vitest) | E3 | passou |
| C05 Ritmos aceitos | and, ios |  |  |  |  |  |
| C05 Ritmos aceitos | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro-010.test.tsx` | Local (Vitest) | E2 | passou |
| C06 Manter o peso | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-010.test.ts` | Local (Vitest) | E3 | passou |
| C06 Manter o peso | and, ios |  |  |  |  |  |
| C06 Manter o peso | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro-010.test.tsx` | Local (Vitest) | E2 | passou |
| C07 Piso de segurança | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-010.test.ts` | Local (Vitest) | E3 | passou |
| C07 Piso de segurança | and, ios |  |  |  |  |  |
| C07 Piso de segurança | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro-010.test.tsx` | Local (Vitest) | E2 | passou |
| C08 Falta altura, sexo ou idade | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-010.test.ts` | Local (Vitest) | E3 | passou |
| C08 Falta altura, sexo ou idade | and, ios |  |  |  |  |  |
| C08 Falta altura, sexo ou idade | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro-010.test.tsx` | Local (Vitest) | E2 | passou |
| C09 Dependente | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-010.test.ts` | Local (Vitest) | E3 | passou |
| C09 Dependente | and, ios |  |  |  |  |  |
| C09 Dependente | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro-010.test.tsx` | Local (Vitest) | E5 | passou |
| C01 Perder peso | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro010Test.kt` | Local (JVM, Gradle) | E9 | passou |
| C02 Usar a sugestão | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro010Test.kt` | Local (JVM, Gradle) | E9 | passou |
| C03 Objetivo de peso já existe | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro010Test.kt` | Local (JVM, Gradle) | E9 | passou |
| C04 Gasto em repouso informado (decidido em 2026-12-12, revisão r01 do 02, ALI-P-15) | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro010Test.kt` | Local (JVM, Gradle) | E9 | passou |
| C05 Ritmos aceitos | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro010Test.kt` | Local (JVM, Gradle) | E9 | passou |
| C06 Manter o peso | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro010Test.kt` | Local (JVM, Gradle) | E9 | passou |
| C07 Piso de segurança | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro010Test.kt` | Local (JVM, Gradle) | E9 | passou |
| C08 Falta altura, sexo ou idade | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro010Test.kt` | Local (JVM, Gradle) | E9 | passou |
| C09 Dependente | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro010Test.kt` | Local (JVM, Gradle) | E9 | passou |
| C01 Perder peso | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro010Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C02 Usar a sugestão | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro010Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C03 Objetivo de peso já existe | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro010Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C04 Gasto em repouso informado (decidido em 2026-12-12, revisão r01 do 02, ALI-P-15) | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro010Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C05 Ritmos aceitos | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro010Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C06 Manter o peso | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro010Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C07 Piso de segurança | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro010Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C08 Falta altura, sexo ou idade | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro010Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C09 Dependente | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro010Tests.swift` | Local (swift test, macOS) | E6 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-18 | `548e1ccf7` | Local (Vitest, Mac) | passou | PR titsch-guilherme/my-family-pal#343 |
| E2 | 2026-12-18 | `45f721c0` | Local (Vitest e capturas do web) | passou | PR titsch-guilherme/my-family-pal#345; capturas `meta-nutricional-*` do roteiro do 02 de 95,7% a 99,9% de aderência; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-25 | `bf91b68ca` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#707; faixa do gasto em repouso igual à do perfil de saúde (DEC-1951): command-side 414, query-side 340, api-agente 659 e contratos; nenhuma falha |
| E4 | 2026-12-25 | `99bd39875` | Local (JVM, Gradle) | passou | branch `claude/project-thread-qha5fg` (PR da meta sugerida e do dia a dia no Android); suíte `app-android/unit-jvm` do 02 e capturas do roteiro; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E5 | 2026-12-25 | `e7796bd406` | Local (Vitest e capturas do web, nuvem) | passou | PR titsch-guilherme/my-family-pal#733; a meta do próprio dependente não oferece a sugestão (DIV-1955): foods 229, menu 112, recipes 64, shell 156; telas `meta-nutricional-*` do web de 95,7% a 100% de aderência |
| E6 | 2026-12-23 | `f66b9ae04` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#402; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E7 | 2026-12-25 | `cf77dff3` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#747; peso digitado antes de a unidade chegar (DIV-1958): foods 237, teclado 16 |
| E8 | 2026-12-25 | `719c798e` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#747, correção da revisão: o peso é limpo só quando a unidade do peso muda; foods 239, recipes 65, menu 112, teclado 16 |
| E9 | 2026-12-25 | `ac00bd08` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#755; no Android, o peso digitado é limpo quando a unidade do peso muda (DIV-1958); suíte do Android com 2.852 testes |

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
