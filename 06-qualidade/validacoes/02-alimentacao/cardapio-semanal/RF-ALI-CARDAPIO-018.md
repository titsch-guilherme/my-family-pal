---
id: VAL-RF-ALI-CARDAPIO-018
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario]
afeta: []
rf: RF-ALI-CARDAPIO-018
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-ALI-CARDAPIO-018 Acompanhar a geração do cardápio

Requisito: [RF-ALI-CARDAPIO-018](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-018--acompanhar-a-geração-do-cardápio) · capacidade `cardapio-semanal` · matriz: [RF-ALI-CARDAPIO-018](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-ALI-CARDAPIO-018` | `eec98de84d99c0cf` | E1 | — |
| Cenário | `Cena e frases enquanto gera` | `9ccac16133390748` | E1 | — |
| Cenário | `O cardápio fica pronto` | `ac7d87ae1c26d893` | E1 | — |
| Cenário | `Pronto antes da terceira frase` | `3c2e1613a2f0e5ab` | E1 | — |
| Cenário | `Demora maior que o normal` | `1a66ba9899803870` | E1 | — |
| Cenário | `Falha ao gerar` | `3adda6cccfbab770` | E1 | — |
| Cenário | `Movimento reduzido` | `ade1864019a5048b` | E1 | — |
| Cenário | `Leitor de tela` | `661f4dc8808e3b76` | E1 | — |
| Cenário | `Completar com o app` | `5623b65d1a0bbd3b` | E1 | — |
| RN | `RN-ALI-CARDAPIO-023` | `5b56f0761be62189` | E1 | — |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `de0288b96110a449` | E5 | and, ios |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `a891ebebae4b38fd` | E5 | and, ios |
| Tela | `alimentacao/Cardapio` | `7519d96c2a45cc80` | E5 | and, ios |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E1 | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 | — |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 | — |
| Componente | `BannerStack` | `9d22d682b2284825` | E1 | — |
| Componente | `Button` | `14619664fcc3d575` | E1 | — |
| Componente | `Card` | `45548f5420e11dbb` | E1 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E1 | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | E1 | — |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | E1 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E1 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E1 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 | — |
| Componente | `MealCard` | `9641d3c1801d0c47` | E1 | — |
| Componente | `ModuleScene` | `77aaa83ea60dc251` | E1 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E1 | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E1 | — |
| Componente | `SetupGuide` | `90d8ae17502a4a3c` | E1 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 | — |
| Componente | `Slider` | `6680928fe2752492` | E1 | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | E1 | — |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E1 | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 | — |
| Fluxo | `alimentacao/02-planejar-a-semana` | `fee2a7d9a80f6abf` | E5 | and, ios |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-CARDAPIO-018` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Cena e frases enquanto gera | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-018.test.tsx` | Local (Vitest) | E5 | passou |
| C02 O cardápio fica pronto | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-018.test.tsx` | Local (Vitest) | E5 | passou |
| C03 Pronto antes da terceira frase | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-018.test.tsx` | Local (Vitest) | E5 | passou |
| C04 Demora maior que o normal | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-018.test.tsx` | Local (Vitest) | E5 | passou |
| C05 Falha ao gerar | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-018.test.tsx` | Local (Vitest) | E5 | passou |
| C06 Movimento reduzido | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-018.test.tsx` | Local (Vitest) | E5 | passou |
| C07 Leitor de tela | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-018.test.tsx` | Local (Vitest) | E5 | passou |
| C08 Completar com o app | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-018.test.tsx` | Local (Vitest) | E5 | passou |
| C01 Cena e frases enquanto gera | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio018Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 O cardápio fica pronto | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio018Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C03 Pronto antes da terceira frase | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio018Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C04 Demora maior que o normal | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio018Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C05 Falha ao gerar | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio018Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C06 Movimento reduzido | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio018Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C07 Leitor de tela | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio018Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C08 Completar com o app | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio018Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Cena e frases enquanto gera | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio018Tests.swift` | Local (swift test, macOS) | E3 | passou |
| C02 O cardápio fica pronto | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio018Tests.swift` | Local (swift test, macOS) | E3 | passou |
| C03 Pronto antes da terceira frase | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio018Tests.swift` | Local (swift test, macOS) | E3 | passou |
| C04 Demora maior que o normal | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio018Tests.swift` | Local (swift test, macOS) | E3 | passou |
| C05 Falha ao gerar | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio018Tests.swift` | Local (swift test, macOS) | E3 | passou |
| C06 Movimento reduzido | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio018Tests.swift` | Local (swift test, macOS) | E3 | passou |
| C07 Leitor de tela | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio018Tests.swift` | Local (swift test, macOS) | E3 | passou |
| C08 Completar com o app | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio018Tests.swift` | Local (swift test, macOS) | E3 | passou |
| C02 O cardápio fica pronto | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/33-montar-o-cardapio-passo-a-passo.yaml` | dev (Maestro, simulador) | E4 | passou |
| C03 Pronto antes da terceira frase | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/33-montar-o-cardapio-passo-a-passo.yaml` | dev (Maestro, simulador) | E4 | passou |
| C08 Completar com o app | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/33-montar-o-cardapio-passo-a-passo.yaml` | dev (Maestro, simulador) | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-28 | `732b0a66f4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#983; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-28 | `d43c4e6079e8b29904f056e577f0f3f1f7198f3a` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#1007: suíte do módulo 02 inteira no Android; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-30 | `9215b126ca` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1029; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E4 | 2026-12-30 | `61d04aecf7` | dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | PR titsch-guilherme/my-family-pal#1029: jornada 02/33 passou; o app é o de `61d04aecf7`; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E5 | 2027-01-01 | `b6c75b37fa` | Local (Vitest, nuvem) | passou | [PR 1214](https://github.com/titsch-guilherme/my-family-pal/pull/1214), rodada r43: suítes `web-app/foods` 436, `web-app/menu` 256 e `web-app/recipes` 84, sem falha; capturas das telas mudadas refeitas |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-28 | validação inicial | C01, C02, C03, C04, C05, C06, C07, C08 | — | E1 |
| V2 | 2026-12-28 | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` 9fdac01a→dcec9ebe; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` e57a82df→92f8b102 | C01, C02, C03, C04, C05, C06, C07, C08 | — | E1 |
| V3 | 2027-01-01 | só web: Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` dcec9ebe→de0288b9; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` 92f8b102→a891ebeb; Tela `alimentacao/Cardapio` 75abd7f9→7519d96c; Fluxo `alimentacao/02-planejar-a-semana` aada71a3→fee2a7d9 | C01, C02, C03, C04, C05, C06, C07, C08 | — | E5 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
