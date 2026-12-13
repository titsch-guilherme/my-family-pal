---
id: VAL-RF-APP-NAV-004
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-NAV-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-12
---

# Validação — RF-APP-NAV-004 Destino atual visível e anunciado

Requisito: [RF-APP-NAV-004](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario/README.md#rf-app-nav-004--destino-atual-visível-e-anunciado) · capacidade `navegacao-principal` · matriz: [RF-APP-NAV-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-APP-NAV-004` | `76ff0a5b0ba2a395` | E3 |
| Cenário | `Destino atual destacado` | `e30a1da7204f1d9f` | E3 |
| Cenário | `Leitor de tela` | `b6026d789d82584e` | E3 |
| Cenário | `Teclado no navegador` | `ccddf52c44a3464b` | E3 |
| Cenário | `Fonte grande` | `b71e28e150e96ca7` | E3 |
| RN | `RN-APP-NAV-012` | `2abf0201d7836dfe` | E3 |
| Tela | `compartilhado/NavegacaoPrincipal` | `6c0eaae22aa11020` | E4 |
| Componente | `ActionDock` | `8b6041c420c15255` | E3 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E3 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E3 |
| Componente | `Button` | `14619664fcc3d575` | E3 |
| Componente | `IconButton` | `9f61e15a74322502` | E3 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E3 |
| Componente | `NavigationRail` | `1ef68b25fb714a8e` | E3 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E3 |
| Componente | `Sheet` | `893ee580fec3df97` | E3 |
| Componente | `Snackbar` | `40edabe787a2d1cc` | E3 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E3 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E3 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-NAV-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Destino atual destacado | and, ios, web |  |  |  |  |  |
| C02 Leitor de tela | and, ios, web |  |  |  |  |  |
| C04 Fonte grande | and, ios, web |  |  |  |  |  |
| C01 Destino atual destacado | and | unidade | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpNavigationSuiteTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C01 Destino atual destacado | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E4 | passou |
| C02 Leitor de tela | and | unidade | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpNavigationSuiteTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C02 Leitor de tela | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E4 | passou |
| C04 Fonte grande | and | unidade | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpNavigationSuiteTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C03 Teclado no navegador | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E4 | passou |
| C03 Teclado no navegador | and | — | N/A — cenário do teclado no navegador (web-app) | — | E4 | passou |
| C03 Teclado no navegador | ios | — | N/A — cenário do teclado no navegador (web-app) | — | E4 | passou |
| C01 Destino atual destacado | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPDesignSystemTests/TabBarLookTests.swift` | Local (swift test, macOS) | E4 | passou |
| C02 Leitor de tela | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPDesignSystemTests/TabBarLookTests.swift` | Local (swift test, macOS) | E4 | passou |
| C04 Fonte grande | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPDesignSystemTests/TabBarLookTests.swift` | Local (swift test, macOS) | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `d7a7c448` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E2 | 2026-12-12 | `14f79b35` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E3 | 2026-12-12 | `b59e1748` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E4 | 2026-12-12 | `338c0cf8` | Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS) | passou | PR titsch-guilherme/my-family-pal#48; suítes do 00 todas verdes (Android 246 + Maestro 10, iOS 42 + 87 + Maestro 10, web 86 + 60 + 28 + 25); anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-12 | validação inicial | C01, C02, C03, C04 | — | E3 |
| V2 | 2026-12-12 | Tela `compartilhado/NavegacaoPrincipal` 0902a098→6c0eaae2 | C01, C02, C03, C04 | — | E4 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
