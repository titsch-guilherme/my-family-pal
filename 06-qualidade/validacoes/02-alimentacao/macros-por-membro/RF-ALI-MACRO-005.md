---
id: VAL-RF-ALI-MACRO-005
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario]
afeta: []
rf: RF-ALI-MACRO-005
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-ALI-MACRO-005 Remover meta de macros

Requisito: [RF-ALI-MACRO-005](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario/README.md#rf-ali-macro-005--remover-meta-de-macros) · capacidade `macros-por-membro` · matriz: [RF-ALI-MACRO-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-MACRO-005` | `476bda1fef915615` | — |
| Cenário | `Remoção` | `85087b49a370dba7` | — |
| RN | `RN-ALI-MACRO-008` | `d48de90e6805b885` | — |
| Contrato | `codigo/contratos/nutrition/commands/DeleteMemberMacroTargets.v1.json` | `57e84e1bc956ed16` | — |
| Contrato | `codigo/contratos/nutrition/events/MacroTargetsDeleted.v1.json` | `3a33dfdee6045f5b` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-MACRO-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Remoção | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-macro-005.test.ts` | Local (Vitest) | E1 | passou |
| C01 Remoção | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro005Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Remoção | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro005Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C01 Remoção | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Remoção | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/MemberLeftWithScreenOpenTest.kt` | Local (JVM, Gradle) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-27 | `3eab62add` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#942; Android unit-jvm do 02: 3642 testes, nenhuma falha |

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
