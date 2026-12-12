---
id: VAL-RF-APP-DADOS-003
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-DADOS-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-12
---

# Validação — RF-APP-DADOS-003 Sem conexão: a tela continua legível

Requisito: [RF-APP-DADOS-003](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario/README.md#rf-app-dados-003--sem-conexão-a-tela-continua-legível-decidido-em-2026-12-10-app-p-10) · capacidade `dados-e-conexao` · matriz: [RF-APP-DADOS-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-APP-DADOS-003` | `455e8122153eb888` | — |
| Cenário | `Abrir sem conexão` | `a4a7071db3f0a345` | — |
| Cenário | `A conexão volta` | `3a31e0b59129df36` | — |
| Cenário | `Com conexão, sem aviso de dado antigo (decidido em 2026-12-10, APP-P-10)` | `902ff15428209313` | — |
| RN | `RN-APP-DADOS-004` | `9af7fffe007dcb9c` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-DADOS-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Abrir sem conexão | and, ios, web |  |  |  |  |  |
| C02 A conexão volta | and, ios, web |  |  |  |  |  |
| C03 Com conexão, sem aviso de dado antigo (decidido em 2026-12-10, APP-P-10) | and, ios, web |  |  |  |  |  |
| C01 Abrir sem conexão | and | unidade | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/DataAndConnectionTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Abrir sem conexão | ios | unidade | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DataAndConnectionTests.swift` | Local (swift test, macOS) | E1 | passou |
| C01 Abrir sem conexão | web | unidade | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E1 | passou |
| C02 A conexão volta | and | unidade | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/DataAndConnectionTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 A conexão volta | ios | unidade | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DataAndConnectionTests.swift` | Local (swift test, macOS) | E1 | passou |
| C02 A conexão volta | web | unidade | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Com conexão, sem aviso de dado antigo (decidido em 2026-12-10, APP-P-10) | and | unidade | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/DataAndConnectionTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Com conexão, sem aviso de dado antigo (decidido em 2026-12-10, APP-P-10) | ios | unidade | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DataAndConnectionTests.swift` | Local (swift test, macOS) | E1 | passou |
| C03 Com conexão, sem aviso de dado antigo (decidido em 2026-12-10, APP-P-10) | web | unidade | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `d7a7c448` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |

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
