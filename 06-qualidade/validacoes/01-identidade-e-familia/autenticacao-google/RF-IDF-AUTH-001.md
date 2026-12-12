---
id: VAL-RF-IDF-AUTH-001
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario]
afeta: [app-android, app-ios]
rf: RF-IDF-AUTH-001
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-11
---

# Validação — RF-IDF-AUTH-001 Splash padrão do sistema operacional

Requisito: [RF-IDF-AUTH-001](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-001--splash-padrão-do-sistema-operacional) · capacidade `autenticacao-google` · matriz: [RF-IDF-AUTH-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-AUTH-001` | `ae70034a32c5a3fe` | E2 |
| Cenário | `Abertura do app no Android ou iOS` | `a3b7d15ba15daf62` | E2 |
| Cenário | `Fim da splash sem sessão` | `5440215fa23f37ee` | E2 |
| Cenário | `Fim da splash com sessão` | `1aae2a02dfef3d68` | E2 |
| RN | `RN-IDF-AUTH-009` | `bff9960f2d8de86f` | E2 |
| Fluxo | `identidade-e-familia/01-entrada` | `478aeb6db7a07c68` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-AUTH-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Abertura do app no Android ou iOS | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/app/src/test/kotlin/com/myfamilypal/app/SplashTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Abertura do app no Android ou iOS | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E2 | passou |
| C02 Fim da splash sem sessão | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpLaunchTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Fim da splash sem sessão | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E2 | passou |
| C03 Fim da splash com sessão | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpLaunchTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C03 Fim da splash com sessão | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-11 | validação inicial | C01, C02, C03 | — | E2 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
