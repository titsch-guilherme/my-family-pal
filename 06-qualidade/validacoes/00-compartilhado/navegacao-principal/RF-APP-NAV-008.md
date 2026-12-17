---
id: VAL-RF-APP-NAV-008
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-NAV-008
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-17
---

# Validação — RF-APP-NAV-008 Mesma navegação para o dependente

Requisito: [RF-APP-NAV-008](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario/README.md#rf-app-nav-008--mesma-navegação-para-o-dependente) · capacidade `navegacao-principal` · matriz: [RF-APP-NAV-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-APP-NAV-008` | `cf0213f8a6471ff3` | E1 | — |
| Cenário | `Mesmos destinos` | `8eecb33133834d2d` | E1 | — |
| Cenário | `O conteúdo segue as permissões do módulo` | `32283e1e3aaa251d` | E1 | — |
| RN | `RN-APP-NAV-009` | `76221e16a0021185` | E1 | — |
| Tela | `compartilhado/NavegacaoPrincipal` | `43a5408964662dd9` | E4 | and, ios |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E3 | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 | — |
| Componente | `Button` | `14619664fcc3d575` | E1 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E3 | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | E4 | and, ios |
| Componente | `IconButton` | `9f61e15a74322502` | E1 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E4 | and, ios |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E4 | and, ios |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E1 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E3 | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | E1 | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-NAV-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Mesmos destinos | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Mesmos destinos | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/DestinationsTests.swift` | Local (swift test, macOS) | E3 | passou |
| C01 Mesmos destinos | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E4 | passou |
| C02 O conteúdo segue as permissões do módulo | and | unidade | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyScreenContentTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 O conteúdo segue as permissões do módulo | ios | unidade | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E3 | passou |
| C02 O conteúdo segue as permissões do módulo | web | unidade | `codigo/apps/web-app/modules/family/tests/rf-app-nav-dependente.test.tsx` | Local (Vitest) | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `d7a7c448` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E2 | 2026-12-12 | `338c0cf8` | Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS) | passou | PR titsch-guilherme/my-family-pal#48; suítes do 00 todas verdes (Android 246 + Maestro 10, iOS 42 + 87 + Maestro 10, web 86 + 60 + 28 + 25); anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E3 | 2026-12-17 | `b802ca6c` | Local macOS: Vitest e Chromium, Gradle JVM (Android) e swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#256; web 620 testes, Android 581, iOS 359 (86 + 168 + 92 + 13 de captura); nenhuma falha |
| E4 | 2026-12-17 | `1833398ad` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: shell 80, família 158, metas 104, alimentos 129, treinos 164, receitas 31, ui-web 84 e navegação 44 testes; `check-keyboard.mjs` com 16 conferências; 28 capturas comparadas, todas acima de 95% |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-12 | validação inicial | C01, C02 | — | E1 |
| V2 | 2026-12-12 | Tela `compartilhado/NavegacaoPrincipal` 0902a098→6c0eaae2 | C01, C02 | — | E2 |
| V3 | 2026-12-16 | Tela `compartilhado/NavegacaoPrincipal` 6c0eaae2→5bd0f43f; Componente `ActionDock` 8b6041c4→d67f7589; Componente `Checkbox` novo; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→3bc0c698 | C01, C02 | — | E3 |
| V4 | 2026-12-17 | só web: Tela `compartilhado/NavegacaoPrincipal` 5bd0f43f→43a54089; Componente `Chip` novo; Componente `NavigationRail` 4feab192→6018bfc4; Componente `ProgressBar` novo | C01, C02 | — | E4 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
