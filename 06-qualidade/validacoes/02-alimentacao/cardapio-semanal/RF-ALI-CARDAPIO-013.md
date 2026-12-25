---
id: VAL-RF-ALI-CARDAPIO-013
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
rf: RF-ALI-CARDAPIO-013
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-ALI-CARDAPIO-013 Guia de primeiro uso do cardápio

Requisito: [RF-ALI-CARDAPIO-013](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-013--guia-de-primeiro-uso-do-cardápio) · capacidade `cardapio-semanal` · matriz: [RF-ALI-CARDAPIO-013](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-CARDAPIO-013` | `7550a0976ebfeb5a` | — |
| Cenário | `Família sem cardápio vê o guia` | `4a7a812301a3a58c` | — |
| Cenário | `Cada passo leva à tela certa` | `ef31e7df779b08cc` | — |
| Cenário | `Passo feito fica marcado` | `7d6be9979af77a97` | — |
| Cenário | `Gerar sem terminar o guia` | `2648ee596048ba43` | — |
| Cenário | `O guia some com o primeiro cardápio` | `3a71ed3c3764ec52` | — |
| Cenário | `Dispensar o guia` | `a55acb0a90ba54b1` | — |
| RN | `RN-ALI-CARDAPIO-014` | `2a3e0f84041b1626` | — |
| Tela | `alimentacao/Cardapio` | `e6a7eb4c5cc39526` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MealCard` | `9641d3c1801d0c47` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `SetupGuide` | `90d8ae17502a4a3c` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-CARDAPIO-013` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Família sem cardápio vê o guia | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-013.test.ts` | Local (Vitest) | E1 | passou |
| C01 Família sem cardápio vê o guia | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-013.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Família sem cardápio vê o guia | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C01 Família sem cardápio vê o guia | and | screenshot (Roborazzi) | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/capturas/MenuScreenshotTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Família sem cardápio vê o guia | ios |  | N/A — iPhone do guia em PR próprio (feedback ALI-01); pendente | — | — | pendente |
| C02 Cada passo leva à tela certa | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-013.test.ts` | Local (Vitest) | E1 | passou |
| C02 Cada passo leva à tela certa | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-013.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Cada passo leva à tela certa | web | unidade | `codigo/apps/web-app/modules/recipes/tests/rf-ali-cardapio-013.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Cada passo leva à tela certa | ios |  | N/A — iPhone do guia em PR próprio (feedback ALI-01); pendente | — | — | pendente |
| C03 Passo feito fica marcado | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-013.test.ts` | Local (Vitest) | E1 | passou |
| C03 Passo feito fica marcado | web | N/A | N/A — o progresso vem do serviço a cada abertura (staleTime 0); coberto no `ali` | — | — | N/A |
| C03 Passo feito fica marcado | ios |  | N/A — iPhone do guia em PR próprio (feedback ALI-01); pendente | — | — | pendente |
| C04 Gerar sem terminar o guia | ali | N/A | N/A — gerar não depende do guia; regra do melhor esforço em RF-ALI-CARDAPIO-002 | — | — | N/A |
| C04 Gerar sem terminar o guia | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-013.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Gerar sem terminar o guia | ios |  | N/A — iPhone do guia em PR próprio (feedback ALI-01); pendente | — | — | pendente |
| C05 O guia some com o primeiro cardápio | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-013.test.ts` | Local (Vitest) | E1 | passou |
| C05 O guia some com o primeiro cardápio | web | N/A | N/A — a tela só mostra o guia com `visible` do serviço; coberto no `ali` | — | — | N/A |
| C05 O guia some com o primeiro cardápio | ios |  | N/A — iPhone do guia em PR próprio (feedback ALI-01); pendente | — | — | pendente |
| C06 Dispensar o guia | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-013.test.ts` | Local (Vitest) | E1 | passou |
| C06 Dispensar o guia | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-013.test.ts` | Local (Vitest) | E1 | passou |
| C06 Dispensar o guia | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-013.test.tsx` | Local (Vitest) | E1 | passou |
| C06 Dispensar o guia | ios |  | N/A — iPhone do guia em PR próprio (feedback ALI-01); pendente | — | — | pendente |
| C01 Família sem cardápio vê o guia | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio013Test.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Cada passo leva à tela certa | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C03 Passo feito fica marcado | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio013Test.kt` | Local (JVM, Gradle) | E3 | passou |
| C04 Gerar sem terminar o guia | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio013Test.kt` | Local (JVM, Gradle) | E3 | passou |
| C05 O guia some com o primeiro cardápio | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio013Test.kt` | Local (JVM, Gradle) | E3 | passou |
| C06 Dispensar o guia | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio013Test.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Família sem cardápio vê o guia | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio013Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C02 Cada passo leva à tela certa | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio013Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C04 Gerar sem terminar o guia | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio013Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C06 Dispensar o guia | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio013Tests.swift` | Local (swift test, macOS) | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-19 | `9ca7b94f` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#372; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-19 | `9ca7b94f` | Local (Chromium) | passou | PR titsch-guilherme/my-family-pal#372; captura `cardapio-guia` do roteiro do 02, anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-25 | `5f0e528e8` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#717; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E4 | 2026-12-24 | `e4773fb97` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#402; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |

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
