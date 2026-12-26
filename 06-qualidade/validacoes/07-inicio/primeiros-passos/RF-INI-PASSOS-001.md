---
id: VAL-RF-INI-PASSOS-001
status: rascunho
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos/historias-de-usuario]
afeta: [web-app]
rf: RF-INI-PASSOS-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-14
---

# Validação — RF-INI-PASSOS-001 Sugerir os primeiros passos

Requisito: [RF-INI-PASSOS-001](../../../../01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos/historias-de-usuario/README.md#rf-ini-passos-001--sugerir-os-primeiros-passos-decidido-em-2026-12-10-ini-p-01) · capacidade `primeiros-passos` · matriz: [RF-INI-PASSOS-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-INI-PASSOS-001` | `b8acabfb03339f8f` | — |
| Cenário | `Família recém-criada` | `144f352a5a462450` | — |
| Cenário | `Cada passo leva à tela certa` | `106478a8f4de16e3` | — |
| Cenário | `Membro que entra numa família já organizada` | `3606d2c933005dec` | — |
| RN | `RN-INI-PASSOS-001` | `7b2ea9be126dab99` | — |
| RN | `RN-INI-PASSOS-002` | `741153c5e4261406` | — |
| Contrato | `codigo/contratos/family/queries/GetMyContext.v1.json` | `22df786f87335c20` | — |
| Contrato | `codigo/contratos/agent/queries/ListConversations.v1.json` | `824af32d7973bf2e` | — |
| Contrato | `codigo/contratos/family/queries/ListFamilyMembers.v1.json` | `0f942220e7b67379` | — |
| Contrato | `codigo/contratos/health/queries/ListWorkouts.v1.json` | `e97b21aa77eaa0f8` | — |
| Contrato | `codigo/contratos/nutrition/queries/SearchRecipes.v1.json` | `c9e454dd76189e61` | — |
| Tela | `inicio/Inicio` | `86b205edbcf5097f` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `Composer` | `87b07821f778a31d` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-INI-PASSOS-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Família recém-criada | web | — | N/A — o painel substituiu a tela `Inicio` no web (INI-P-25, DEC-319) | — | — | — |
| C01 Família recém-criada | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeRulesTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Família recém-criada | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E5 | passou |
| C01 Família recém-criada | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeRulesTests.swift` | Local (swift test, macOS) | E2 | passou |
| C01 Família recém-criada | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/Adr0078FamilyTests.swift` | Local (swift test, macOS) | E8 | passou |
| C01 Família recém-criada | ios | mockado | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E7 | passou |
| C01 Família recém-criada | ios | screenshot | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeSnapshotTests.swift` | Local (simulador iPhone 18 Pro Max) | E7 | passou |
| C02 Cada passo leva à tela certa | web | — | N/A — o painel substituiu a tela `Inicio` no web (INI-P-25, DEC-319) | — | — | — |
| C02 Cada passo leva à tela certa | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C02 Cada passo leva à tela certa | ios | mockado | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E3 | passou |
| C02 Cada passo leva à tela certa | ios | screenshot | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeSnapshotTests.swift` | Local (simulador iPhone 18 Pro Max) | E7 | passou |
| C03 Membro que entra numa família já organizada | web | — | N/A — o painel substituiu a tela `Inicio` no web (INI-P-25, DEC-319) | — | — | — |
| C03 Membro que entra numa família já organizada | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeRulesTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C03 Membro que entra numa família já organizada | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeRulesTests.swift` | Local (swift test, macOS) | E2 | passou |
| C03 Membro que entra numa família já organizada | ios | mockado | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E7 | passou |
| C03 Membro que entra numa família já organizada | ios | screenshot | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeSnapshotTests.swift` | Local (simulador iPhone 18 Pro Max) | E7 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-14 | `20da43f2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#134; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E2 | 2026-12-14 | `56646e923` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#204; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E3 | 2026-12-14 | `5eb217e1d` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#213; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E4 | 2026-12-14 | `5eb217e1d` | Local (JVM, Gradle; swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#213; camada mockado nativa; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E5 | 2026-12-14 | `5eb217e1d` | Local (JVM, Gradle; swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#213; camada mockado nativa; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E6 | 2026-12-26 | `89fcd6c7e` | Local (swift test, macOS) | passou | branch `local/inicio-div1616`, PR a abrir; o Início espera a versão da conta logo depois de criar a família (DIV-1616): Home 58, e o teste novo falha sem a correção. Causa lida no código, demora não medida no aparelho |
| E7 | 2026-12-26 | `f440ffcb4` | Local (swift test, macOS; capturas no simulador iPhone 18 Pro Max) | passou | branch `local/inicio-div1616`, PR a abrir; Home 60 testes e 11 de captura (88 imagens). A captura do C02 mostra os passos antes do toque; o destino de cada um está no teste mockado |
| E8 | 2026-12-26 | `5499c440e` | Local (swift test, macOS) | passou | branch `local/saida-da-conta`, PR a abrir; a resposta antiga da conta, quando o selo da Família a alcança antes, não fica no Início (DIV-1999): Início 65 e Core 132; o teste novo falha sem a correção |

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
