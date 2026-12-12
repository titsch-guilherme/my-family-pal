---
id: VAL-RF-APP-NAV-001
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-NAV-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-11
---

# Validação — RF-APP-NAV-001 Destinos principais e ordem padrão

Requisito: [RF-APP-NAV-001](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario/README.md#rf-app-nav-001--destinos-principais-e-ordem-padrão) · capacidade `navegacao-principal` · matriz: [RF-APP-NAV-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-APP-NAV-001` | `b150ffdb89cab77f` | — |
| Cenário | `Os cinco destinos de hoje, na ordem padrão` | `da7fe28ae001324f` | — |
| Cenário | `Mesma ordem em todas as plataformas e formas` | `8d95f2c5a55098e6` | — |
| Cenário | `Módulo que ainda não existe não aparece` | `fbacf7e5d6f57ef2` | — |
| Cenário | `Módulo novo entra no fim da ordem` | `e2af5540c6f60549` | — |
| RN | `RN-APP-NAV-001` | `ed793803da8316fa` | — |
| RN | `RN-APP-NAV-002` | `73402bc0b4462379` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-NAV-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Os cinco destinos de hoje, na ordem padrão | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Os cinco destinos de hoje, na ordem padrão | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/DestinationsTests.swift` | Local (swift test, macOS) | E1 | passou |
| C01 Os cinco destinos de hoje, na ordem padrão | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Mesma ordem em todas as plataformas e formas | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Mesma ordem em todas as plataformas e formas | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Mesma ordem em todas as plataformas e formas | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E2 | passou |
| C03 Módulo que ainda não existe não aparece | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C03 Módulo que ainda não existe não aparece | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E2 | passou |
| C03 Módulo que ainda não existe não aparece | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Módulo novo entra no fim da ordem | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C04 Módulo novo entra no fim da ordem | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E2 | passou |
| C04 Módulo novo entra no fim da ordem | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `d7a7c448` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E2 | 2026-12-12 | `14f79b35` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |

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
