---
id: VAL-RF-IDF-AUTH-007
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-IDF-AUTH-007
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-IDF-AUTH-007 Login cancelado ou com falha

Requisito: [RF-IDF-AUTH-007](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-007--login-cancelado-ou-com-falha) · capacidade `autenticacao-google` · matriz: [RF-IDF-AUTH-007](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-IDF-AUTH-007` | `e5bc9b765db9be4f` | E2 | — |
| Cenário | `Usuário cancela a tela do Google` | `f1b3f76599939cb2` | E2 | — |
| Cenário | `Falha de rede ou do provedor` | `01f778e0b72421ee` | E2 | — |
| Tela | `identidade-e-familia/Login` | `fd5a2eef860b04b9` | E3 | and, ios |
| Tela | `identidade-e-familia/LoginComSenha` | `6cfbfc6483c9ad4b` | E3 | and, ios |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E3 | and, ios |
| Fluxo | `identidade-e-familia/01-entrada` | `4ce184758e7f2cd7` | E3 | and, ios |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-AUTH-007` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Usuário cancela a tela do Google | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/AccountTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Usuário cancela a tela do Google | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E2 | passou |
| C01 Usuário cancela a tela do Google | web | UI do app inteiro (jsdom) | `codigo/apps/web-app/shell/tests/rf-idf-convite-013-nada-da-familia-anterior.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Falha de rede ou do provedor | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/AccountTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Falha de rede ou do provedor | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/IntroTests.swift` | Local (swift test, macOS) | E2 | passou |
| C02 Falha de rede ou do provedor | web | UI do app inteiro (jsdom) | `codigo/apps/web-app/shell/tests/rf-idf-convite-013-nada-da-familia-anterior.test.tsx` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E3 | 2027-01-01 | `2fc7643cd8` | Local Linux (nuvem): Vitest (web-app) | passou | [PR 1186](https://github.com/titsch-guilherme/my-family-pal/pull/1186), `DIV-2782`; web: shell 254, web-auth 78. Não visto com uma conta Google de verdade |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-11 | validação inicial | C01, C02 | — | E2 |
| V2 | 2027-01-01 | só web: Tela `identidade-e-familia/Login` 56718548→fd5a2eef; Tela `identidade-e-familia/LoginComSenha` novo; Componente `Field` novo; Fluxo `identidade-e-familia/01-entrada` 478aeb6d→4ce18475 | C01, C02 | — | E3 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
