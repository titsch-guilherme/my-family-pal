---
id: VAL-RF-ALI-CARDAPIO-003
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario]
afeta: []
rf: RF-ALI-CARDAPIO-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-ALI-CARDAPIO-003 Ver a cobertura das metas por membro e por dia

Requisito: [RF-ALI-CARDAPIO-003](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-003--ver-a-cobertura-das-metas-por-membro-e-por-dia) · capacidade `cardapio-semanal` · matriz: [RF-ALI-CARDAPIO-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-CARDAPIO-003` | `2609de0368c2b592` | — |
| Cenário | `Cobertura do dia` | `77b73924cb785f05` | — |
| Cenário | `Valores da meta não aparecem` | `67daacfb8fbbe91f` | — |
| Cenário | `Membro sem meta` | `6da7fffac44b7398` | — |
| RN | `RN-ALI-CARDAPIO-005` | `bac8c6405d7a7500` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `f039e7e49cbbd721` | — |
| Tela | `alimentacao/Cardapio` | `bf4d544a18ee9da0` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MealCard` | `9641d3c1801d0c47` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `d93df14393e5f570` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/02-planejar-a-semana` | `16f825fa588a75da` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-CARDAPIO-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Cobertura do dia | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-003.test.ts` | Local (Vitest) | E3 | passou |
| C01 Cobertura do dia | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio003Test.kt` | Local (JVM, Gradle) | E4 | passou |
| C01 Cobertura do dia | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio003Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C01 Cobertura do dia | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-003.test.tsx` | Local (Vitest) | E6 | passou |
| C01 Cobertura do dia | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/13-avisos-do-cardapio.spec.mjs` | dev | E5 | passou |
| C02 Valores da meta não aparecem | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-003.test.ts` | Local (Vitest) | E3 | passou |
| C02 Valores da meta não aparecem | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio003Test.kt` | Local (JVM, Gradle) | E4 | passou |
| C02 Valores da meta não aparecem | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio003Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C02 Valores da meta não aparecem | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-003.test.tsx` | Local (Vitest) | E6 | passou |
| C03 Membro sem meta | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-003.test.ts` | Local (Vitest) | E3 | passou |
| C03 Membro sem meta | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio003Test.kt` | Local (JVM, Gradle) | E4 | passou |
| C03 Membro sem meta | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio003Tests.swift` | Local (swift test, macOS) | E7 | passou |
| C03 Membro sem meta | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-003.test.tsx` | Local (Vitest) | E6 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-25 | `7b431539b` | Local (Vitest) | passou | PR do aviso de meta mudada e do selo "Meta atendida" (branch `claude/project-thread-wd46ha`): command-side e query-side do `servico-alimentacao`, módulos do web-app e `ui-web` |
| E4 | 2026-12-25 | `7b431539b` | Local (JVM, Gradle) | passou | PR do aviso de meta mudada e do selo "Meta atendida" (branch `claude/project-thread-wd46ha`): suíte `unit-jvm` inteira do app Android |
| E5 | 2026-12-25 | `c0bda8295` | dev (Playwright, web-app publicado) | passou | Jornada web `13-avisos-do-cardapio`, na versão de `13008b6e9`. C01: o selo "Meta atendida" aparece quando as calorias e os três macros estão na faixa |
| E6 | 2026-12-25 | `6dccee02a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#785: módulos `foods`, `recipes`, `menu`, `shell` e `ui-web` do web-app. C01: a meta sem calorias mostra só os macros definidos (DIV-1309) |
| E7 | 2026-12-26 | `c99950604` | Local (swift test, macOS) | passou | PR do cardápio no iPhone (branch `local/cardapio-729`, a abrir), sobre a main `59538cff1` e o PR dos alimentos: pacote `Menu` 115 de 115. C01: "Meta atendida" só com as calorias e todos os macros da meta na faixa, e a meta sem calorias mostra só os macros definidos (DIV-1309) |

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

- O selo "Meta atendida" e o ✓ por macro (`RN-ALI-CARDAPIO-005`, DEC-1954) estão no web e no Android. No iPhone entram no PR dele: o teste do C01 no iPhone ainda prova só a porcentagem.
