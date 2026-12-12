---
id: VAL-RF-APP-NAV-003
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-NAV-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-11
---

# Validação — RF-APP-NAV-003 Trocar de destino sem perder o lugar

Requisito: [RF-APP-NAV-003](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario/README.md#rf-app-nav-003--trocar-de-destino-sem-perder-o-lugar) · capacidade `navegacao-principal` · matriz: [RF-APP-NAV-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-APP-NAV-003` | `85f53c3da88e5f78` | — |
| Cenário | `Voltar a um destino retoma onde parou` | `f39dfde093908dc5` | — |
| Cenário | `Rascunho não se perde ao trocar de destino` | `8bf5f5d2e3faf243` | — |
| Cenário | `Tocar no destino atual volta à raiz (decidido em 2026-12-10, APP-P-01)` | `eeb38ef3df486d50` | — |
| Cenário | `Tocar no destino atual já na raiz rola ao topo (decidido em 2026-12-10, APP-P-01)` | `e70ac8598e0898ce` | — |
| RN | `RN-APP-NAV-004` | `23e5b44991a8f628` | — |
| RN | `RN-APP-NAV-005` | `f3aa8ea172b2c940` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-NAV-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Voltar a um destino retoma onde parou | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Voltar a um destino retoma onde parou | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Tocar no destino atual volta à raiz (decidido em 2026-12-10, APP-P-01) | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Tocar no destino atual volta à raiz (decidido em 2026-12-10, APP-P-01) | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Tocar no destino atual já na raiz rola ao topo (decidido em 2026-12-10, APP-P-01) | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C04 Tocar no destino atual já na raiz rola ao topo (decidido em 2026-12-10, APP-P-01) | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Voltar a um destino retoma onde parou | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E2 | passou |
| C02 Rascunho não se perde ao trocar de destino | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C03 Tocar no destino atual volta à raiz (decidido em 2026-12-10, APP-P-01) | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E2 | passou |
| C04 Tocar no destino atual já na raiz rola ao topo (decidido em 2026-12-10, APP-P-01) | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E2 | passou |
| C02 Rascunho não se perde ao trocar de destino | ios | — | N/A — o campo de mensagem do Assistente ainda não existe; no Android, o teste do mecanismo (estado salvo das outras pilhas) cobre; volta na validação do Assistente (DEC-034) | — | E2 | passou |
| C02 Rascunho não se perde ao trocar de destino | web | — | N/A — o campo de mensagem do Assistente ainda não existe; no Android, o teste do mecanismo (estado salvo das outras pilhas) cobre; volta na validação do Assistente (DEC-034) | — | E2 | passou |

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
