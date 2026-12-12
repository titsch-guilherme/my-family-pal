---
id: VAL-RF-APP-NAV-007
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-NAV-007
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-11
---

# Validação — RF-APP-NAV-007 Seções dentro de um destino, com voltar entre seções

Requisito: [RF-APP-NAV-007](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario/README.md#rf-app-nav-007--seções-dentro-de-um-destino-com-voltar-entre-seções) · capacidade `navegacao-principal` · matriz: [RF-APP-NAV-007](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-APP-NAV-007` | `e835391d4258b40f` | — |
| Cenário | `Seções de Saúde` | `33a6145ce2f01dc3` | — |
| Cenário | `O membro escolhido acompanha a troca de seção` | `a8ba002a418112b9` | — |
| Cenário | `Seção lembrada ao voltar ao destino` | `8b1be822f137e55e` | — |
| Cenário | `Seções na gaveta` | `0bddceef923c40e8` | — |
| Cenário | `Seções de Alimentação (decidido em 2026-12-10, APP-P-03)` | `f92caf2a7d30387f` | — |
| Cenário | `Voltar do Android leva à seção anterior` | `3154bc15cdb50537` | — |
| Cenário | `Voltar do navegador leva à seção anterior` | `5ed18dab879d5235` | — |
| Cenário | `Na primeira seção aberta, vale o voltar da navegação principal` | `9bc6c8b08bb993b5` | — |
| Cenário | `Trocar de seção pelo seletor também empilha` | `849ca74a066e51af` | — |
| RN | `RN-APP-NAV-008` | `8a300cd56f90f6bb` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-NAV-007` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Seções de Saúde | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Seções de Saúde | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/DestinationsTests.swift` | Local (swift test, macOS) | E1 | passou |
| C01 Seções de Saúde | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Seção lembrada ao voltar ao destino | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Seção lembrada ao voltar ao destino | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Seções na gaveta | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E1 | passou |
| C05 Seções de Alimentação (decidido em 2026-12-10, APP-P-03) | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/DestinationsTests.swift` | Local (swift test, macOS) | E1 | passou |
| C05 Seções de Alimentação (decidido em 2026-12-10, APP-P-03) | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E1 | passou |
| C06 Voltar do Android leva à seção anterior | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C08 Na primeira seção aberta, vale o voltar da navegação principal | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C09 Trocar de seção pelo seletor também empilha | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Seção lembrada ao voltar ao destino | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E2 | passou |
| C04 Seções na gaveta | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C04 Seções na gaveta | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E2 | passou |
| C05 Seções de Alimentação (decidido em 2026-12-10, APP-P-03) | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C07 Voltar do navegador leva à seção anterior | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E2 | passou |
| C02 O membro escolhido acompanha a troca de seção | and | — | N/A — o seletor de membro fica nas telas de Saúde, que ainda não existem; volta na validação do módulo de Saúde (DEC-034) | — | E2 | passou |
| C02 O membro escolhido acompanha a troca de seção | ios | — | N/A — o seletor de membro fica nas telas de Saúde, que ainda não existem; volta na validação do módulo de Saúde (DEC-034) | — | E2 | passou |
| C02 O membro escolhido acompanha a troca de seção | web | — | N/A — o seletor de membro fica nas telas de Saúde, que ainda não existem; volta na validação do módulo de Saúde (DEC-034) | — | E2 | passou |
| C06 Voltar do Android leva à seção anterior | ios | — | N/A — cenário do voltar do Android; no web o voltar do navegador é o C07 e no iOS não há voltar do sistema | — | E2 | passou |
| C06 Voltar do Android leva à seção anterior | web | — | N/A — cenário do voltar do Android; no web o voltar do navegador é o C07 e no iOS não há voltar do sistema | — | E2 | passou |
| C08 Na primeira seção aberta, vale o voltar da navegação principal | ios | — | N/A — cenário do voltar do Android; no web o voltar do navegador é o C07 e no iOS não há voltar do sistema | — | E2 | passou |
| C08 Na primeira seção aberta, vale o voltar da navegação principal | web | — | N/A — cenário do voltar do Android; no web o voltar do navegador é o C07 e no iOS não há voltar do sistema | — | E2 | passou |
| C09 Trocar de seção pelo seletor também empilha | ios | — | N/A — cenário do voltar do Android; no web o voltar do navegador é o C07 e no iOS não há voltar do sistema | — | E2 | passou |
| C09 Trocar de seção pelo seletor também empilha | web | — | N/A — cenário do voltar do Android; no web o voltar do navegador é o C07 e no iOS não há voltar do sistema | — | E2 | passou |
| C07 Voltar do navegador leva à seção anterior | and | — | N/A — cenário do voltar do navegador (web-app) | — | E2 | passou |
| C07 Voltar do navegador leva à seção anterior | ios | — | N/A — cenário do voltar do navegador (web-app) | — | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `d7a7c448` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E2 | 2026-12-12 | `14f79b35` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |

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
