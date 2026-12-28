---
id: VAL-RF-ALI-CARDAPIO-018
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario]
afeta: []
rf: RF-ALI-CARDAPIO-018
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-ALI-CARDAPIO-018 Acompanhar a geração do cardápio

Requisito: [RF-ALI-CARDAPIO-018](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-018--acompanhar-a-geração-do-cardápio) · capacidade `cardapio-semanal` · matriz: [RF-ALI-CARDAPIO-018](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-CARDAPIO-018` | `eec98de84d99c0cf` | — |
| Cenário | `Cena e frases enquanto gera` | `9ccac16133390748` | — |
| Cenário | `O cardápio fica pronto` | `ac7d87ae1c26d893` | — |
| Cenário | `Pronto antes da terceira frase` | `3c2e1613a2f0e5ab` | — |
| Cenário | `Demora maior que o normal` | `1a66ba9899803870` | — |
| Cenário | `Falha ao gerar` | `3adda6cccfbab770` | — |
| Cenário | `Movimento reduzido` | `ade1864019a5048b` | — |
| Cenário | `Leitor de tela` | `661f4dc8808e3b76` | — |
| Cenário | `Completar com o app` | `5623b65d1a0bbd3b` | — |
| RN | `RN-ALI-CARDAPIO-023` | `5b56f0761be62189` | — |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `9fdac01a11e78534` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `e57a82df85c85cdf` | — |
| Tela | `alimentacao/Cardapio` | `75abd7f9d9b44667` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `BannerStack` | `9d22d682b2284825` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MealCard` | `9641d3c1801d0c47` | — |
| Componente | `ModuleScene` | `77aaa83ea60dc251` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `SetupGuide` | `90d8ae17502a4a3c` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Slider` | `6680928fe2752492` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `StepProgress` | `31f512198ce7e7a4` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/02-planejar-a-semana` | `aada71a3dae7c33f` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-CARDAPIO-018` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Cena e frases enquanto gera | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio018Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 O cardápio fica pronto | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio018Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Pronto antes da terceira frase | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio018Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C04 Demora maior que o normal | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio018Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C05 Falha ao gerar | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio018Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C06 Movimento reduzido | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio018Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C07 Leitor de tela | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio018Test.kt` | Local (JVM, Gradle) | E1 | passou |
| C08 Completar com o app | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio018Test.kt` | Local (JVM, Gradle) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-28 | `d4a93979f92da4e1868b5b08105cc7da608ae417` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#PRAQUI: suíte do módulo 02 inteira no Android; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |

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
