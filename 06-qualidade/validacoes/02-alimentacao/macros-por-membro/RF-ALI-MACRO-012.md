---
id: VAL-RF-ALI-MACRO-012
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
rf: RF-ALI-MACRO-012
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-18
---

# Validação — RF-ALI-MACRO-012 Avisar quando a meta sugerida ficou antiga

Requisito: [RF-ALI-MACRO-012](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario/README.md#rf-ali-macro-012--avisar-quando-a-meta-sugerida-ficou-antiga) · capacidade `macros-por-membro` · matriz: [RF-ALI-MACRO-012](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-MACRO-012` | `9259f1a4cf7da24e` | — |
| Cenário | `Peso mudou` | `07babf2e82366254` | — |
| Cenário | `Meta manual` | `3f5943efddb1c520` | — |
| RN | `RN-ALI-MACRO-016` | `c5b2b1ccdf221676` | — |
| Contrato | `codigo/contratos/nutrition/queries/CalculateSuggestedMacroTargets.v1.json` | `125018780c392c14` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetMemberMacroTargets.v1.json` | `3b992fee41f0482c` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-MACRO-012` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Peso mudou | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-010.test.ts` | Local (Vitest) | E1 | passou |
| C01 Peso mudou | and, ios |  |  |  |  |  |
| C01 Peso mudou | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro-010.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Meta manual | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-010.test.ts` | Local (Vitest) | E1 | passou |
| C02 Meta manual | and, ios |  |  |  |  |  |
| C02 Meta manual | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro-010.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Peso mudou | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro012Test.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Meta manual | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro012Test.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Peso mudou | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro010Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C01 Peso mudou | ios | screenshot (iOS) | `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json` | Local (simulador iOS) | E4 | passou |
| C02 Meta manual | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro010Tests.swift` | Local (swift test, macOS) | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-18 | `548e1ccf7` | Local (Vitest, Mac) | passou | PR titsch-guilherme/my-family-pal#343 |
| E2 | 2026-12-18 | `45f721c0` | Local (Vitest e capturas do web) | passou | PR titsch-guilherme/my-family-pal#345; capturas `meta-nutricional-*` do roteiro do 02 de 95,7% a 99,9% de aderência; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-25 | `99bd39875` | Local (JVM, Gradle) | passou | branch `claude/project-thread-qha5fg` (PR da meta sugerida e do dia a dia no Android); suíte `app-android/unit-jvm` do 02 e capturas do roteiro; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E4 | 2026-12-25 | `dd1a6935a` | Local (swift test e simulador iOS) | passou | PR por tela do iPhone depois do PR titsch-guilherme/my-family-pal#402, fim do adiamento da DEC-748 no iPhone; suítes `app-ios/foods` (189) e `app-ios/snapshots` do 02, captura `meta-nutricional-antiga`; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |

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
