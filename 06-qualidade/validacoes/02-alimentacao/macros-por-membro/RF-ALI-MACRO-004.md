---
id: VAL-RF-ALI-MACRO-004
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario]
afeta: []
rf: RF-ALI-MACRO-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-ALI-MACRO-004 Alterar meta de macros

Requisito: [RF-ALI-MACRO-004](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario/README.md#rf-ali-macro-004--alterar-meta-de-macros) · capacidade `macros-por-membro` · matriz: [RF-ALI-MACRO-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-MACRO-004` | `8fb55a8574987423` | — |
| Cenário | `Alteração` | `80145cedf0134ca1` | — |
| RN | `RN-ALI-MACRO-009` | `aa0c6ed7b4799084` | — |
| RN | `RN-ALI-MACRO-010` | `5be9b09ff5e38516` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-MACRO-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Alteração | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-macro-004.test.ts` | Local (Vitest) | E4 | passou |
| C01 Alteração | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro004Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C01 Alteração | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliMacro004Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C01 Alteração | ios | mockado (modelo de tela, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliMacro004Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C01 Alteração | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-macro.test.tsx` | Local (Vitest) | E4 | passou |
| C02 Rascunho avisa que a meta mudou | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-macro-004.test.ts` | Local (Vitest) | E4 | passou |
| C02 Rascunho avisa que a meta mudou | and | mockado | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliMacro004Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C02 Rascunho avisa que a meta mudou | ios | mockado (modelo de tela, gateway em memória) | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliMacro004Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C02 Rascunho avisa que a meta mudou | ios | unidade (quem saiu da família) | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/WhoLeftTheFamilyTests.swift` | Local (swift test, macOS) | E8 | passou |
| C02 Rascunho avisa que a meta mudou | web | mockado | `codigo/apps/web-app/modules/menu/tests/rf-ali-macro-004.test.tsx` | Local (Vitest) | E4 | passou |
| C02 Rascunho avisa que a meta mudou | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/13-avisos-do-cardapio.spec.mjs` | dev | E6 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-25 | `0d5f638e7` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal; serviço com a cobertura do rascunho recalculada (DEC-1950) |
| E4 | 2026-12-25 | `7b431539b` | Local (Vitest) | passou | PR do aviso de meta mudada e do selo "Meta atendida" (branch `claude/project-thread-wd46ha`): command-side e query-side do `servico-alimentacao`, módulos do web-app e `ui-web` |
| E5 | 2026-12-25 | `7b431539b` | Local (JVM, Gradle) | passou | PR do aviso de meta mudada e do selo "Meta atendida" (branch `claude/project-thread-wd46ha`): suíte `unit-jvm` inteira do app Android |
| E6 | 2026-12-25 | `c0bda8295` | dev (Playwright, web-app publicado) | passou | Jornada web `13-avisos-do-cardapio`, na versão de `13008b6e9`. C02: mudar a meta mostra o aviso aos dois adultos e gerar pelo aviso o tira |
| E7 | 2026-12-25 | `671c8f345` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#751; pacote `Menu` do app-ios 96 de 96 |
| E8 | 2026-12-26 | `166246efa` | Local (swift test, macOS) | passou | branch `local/saida-da-conta`, PR a abrir; quem saiu da família não aparece pelo id no iPhone (DIV-2121); Menu 101 testes |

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
