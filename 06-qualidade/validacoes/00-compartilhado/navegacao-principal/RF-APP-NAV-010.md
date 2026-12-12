---
id: VAL-RF-APP-NAV-010
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-NAV-010
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-11
---

# Validação — RF-APP-NAV-010 Ordem dos destinos configurável e item "Mais"

Requisito: [RF-APP-NAV-010](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario/README.md#rf-app-nav-010--ordem-dos-destinos-configurável-e-item-mais) · capacidade `navegacao-principal` · matriz: [RF-APP-NAV-010](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-APP-NAV-010` | `c19f3a2794f44f15` | — |
| Cenário | `Reordenar os destinos (decidido em 2026-12-10, APP-P-07)` | `385106fae6b48cbf` | — |
| Cenário | `Início fica fixo na primeira posição (decidido em 2026-12-10, APP-P-07)` | `70fb6686223f6a03` | — |
| Cenário | `Mais de cinco destinos na barra` | `880e0a00a51142b6` | — |
| Cenário | `Cinco destinos ou menos` | `60856af1c360f8b5` | — |
| Cenário | `Destino atual dentro de "Mais"` | `2536f4ca1766b2df` | — |
| Cenário | `Gaveta mostra todos (decidido em 2026-12-10, APP-P-08)` | `b23054f95828a7da` | — |
| Cenário | `Restaurar a ordem padrão` | `05708024f5c2683a` | — |
| Cenário | `A ordem é de cada membro` | `1093850e8902a914` | — |
| RN | `RN-APP-NAV-001` | `ed793803da8316fa` | — |
| RN | `RN-APP-NAV-002` | `73402bc0b4462379` | — |
| RN | `RN-APP-NAV-013` | `cb8054b35b19df22` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-NAV-010` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Reordenar os destinos (decidido em 2026-12-10, APP-P-07) | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Reordenar os destinos (decidido em 2026-12-10, APP-P-07) | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/DestinationsTests.swift` | Local (swift test, macOS) | E1 | passou |
| C01 Reordenar os destinos (decidido em 2026-12-10, APP-P-07) | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Início fica fixo na primeira posição (decidido em 2026-12-10, APP-P-07) | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Início fica fixo na primeira posição (decidido em 2026-12-10, APP-P-07) | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/DestinationsTests.swift` | Local (swift test, macOS) | E1 | passou |
| C02 Início fica fixo na primeira posição (decidido em 2026-12-10, APP-P-07) | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Mais de cinco destinos na barra | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Mais de cinco destinos na barra | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/DestinationsTests.swift` | Local (swift test, macOS) | E1 | passou |
| C04 Cinco destinos ou menos | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C04 Cinco destinos ou menos | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/DestinationsTests.swift` | Local (swift test, macOS) | E1 | passou |
| C04 Cinco destinos ou menos | web | unidade | `codigo/pacotes/web-navigation/tests/destinations.test.ts` | Local (Vitest) | E1 | passou |
| C06 Gaveta mostra todos (decidido em 2026-12-10, APP-P-08) | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C06 Gaveta mostra todos (decidido em 2026-12-10, APP-P-08) | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/DestinationsTests.swift` | Local (swift test, macOS) | E1 | passou |
| C07 Restaurar a ordem padrão | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E1 | passou |
| C08 A ordem é de cada membro | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Mais de cinco destinos na barra | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Destino atual dentro de "Mais" | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C05 Destino atual dentro de "Mais" | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E2 | passou |
| C05 Destino atual dentro de "Mais" | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E2 | passou |
| C06 Gaveta mostra todos (decidido em 2026-12-10, APP-P-08) | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E2 | passou |
| C07 Restaurar a ordem padrão | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C07 Restaurar a ordem padrão | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E2 | passou |
| C08 A ordem é de cada membro | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C08 A ordem é de cada membro | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `d7a7c448` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E2 | 2026-12-12 | `14f79b35` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |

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
