---
id: VAL-RF-IDF-TESTE-003
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario]
afeta: []
rf: RF-IDF-TESTE-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-27
---

# Validação — RF-IDF-TESTE-003 Recusa no servidor fora de dev ou com o toggle desligado

Requisito: [RF-IDF-TESTE-003](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario/README.md#rf-idf-teste-003--recusa-no-servidor-fora-de-dev-ou-com-o-toggle-desligado) · capacidade `login-de-teste` · matriz: [RF-IDF-TESTE-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-TESTE-003` | `d2a2195ac8d20cb7` | E4 |
| Cenário | `Prod não tem a API de contas de teste` | `6b163b3b0aa4280c` | E4 |
| Cenário | `Toggle desligado em dev recusa a criação` | `a2f1fce928093db6` | E1 |
| Cenário | `Toggle desligado em dev recusa o login e a renovação` | `46983d21a71a5382` | E1 |
| Cenário | `Domínio de teste só pela API` | `45c1fe55ba645908` | E4 |
| Cenário | `Conta Google não é afetada` | `1fa06d1043740850` | E1 |
| RN | `RN-IDF-TESTE-003` | `2af804d667c99f5f` | E1 |
| RN | `RN-IDF-TESTE-004` | `52fb3be5dca0f07f` | E1 |
| RN | `RN-IDF-TESTE-009` | `2dd4a52a42c19d43` | E4 |
| Contrato | `codigo/contratos/family/commands/CreateTestAccount.v1.json` | `0a036a0db8448662` | E1 |
| Contrato | `codigo/contratos/family/queries/GetFeatureFlags.v1.json` | `73b9b541db5b7576` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-TESTE-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Prod não tem a API de contas de teste | infra | síntese do CDK (dev e prod) | `codigo/infra/test/test-accounts.test.ts` | Local (Vitest) | E3 | passou |
| C01 Prod não tem a API de contas de teste | id-fam | unidade + HTTP (handlers, diretório de contas em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-001.test.ts` | Local (Vitest) | E3 | passou |
| C01 Prod não tem a API de contas de teste | and | — | N/A — quem decide é o servidor (gatilhos do Cognito e serviço), e a tabela de casos não pede prova no Android | — | — | — |
| C02 Toggle desligado em dev recusa a criação | id-fam | unidade + HTTP (handlers, diretório de contas em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-001.test.ts` | Local (Vitest) | E3 | passou |
| C02 Toggle desligado em dev recusa a criação | and | — | N/A — quem decide é o servidor (gatilhos do Cognito e serviço), e a tabela de casos não pede prova no Android | — | — | — |
| C03 Toggle desligado em dev recusa o login e a renovação | id-fam | unidade (gatilhos do Cognito) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-triggers.test.ts` | Local (Vitest) | E3 | passou |
| C03 Toggle desligado em dev recusa o login e a renovação | and | mockado (provedor de sessão, API do Cognito simulada) | `codigo/apps/app-android/core/auth/src/test/kotlin/com/myfamilypal/core/auth/CognitoSessionProviderTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C03 Toggle desligado em dev recusa o login e a renovação | ios | unidade (provedor de sessão) | `codigo/apps/app-ios/Packages/Core/Tests/MFPAuthTests/CognitoSessionProviderTests.swift` | Local (swift test, macOS) | E4 | passou |
| C04 Domínio de teste só pela API | id-fam | unidade (gatilhos do Cognito) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-triggers.test.ts` | Local (Vitest) | E3 | passou |
| C04 Domínio de teste só pela API | and | — | N/A — quem decide é o servidor (gatilhos do Cognito e serviço), e a tabela de casos não pede prova no Android | — | — | — |
| C05 Conta Google não é afetada | id-fam | unidade (gatilhos do Cognito) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-triggers.test.ts` | Local (Vitest) | E3 | passou |
| C05 Conta Google não é afetada | and | — | N/A — quem decide é o servidor (gatilhos do Cognito e serviço), e a tabela de casos não pede prova no Android | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `f13a3464` | Local macOS: Vitest (serviço, infra, web-auth, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-n2oaao`; PR do login de teste. Sem execução em dev: o caminho só existe lá depois do merge e da publicação pela esteira |
| E2 | 2026-12-27 | `3fc015dcbc` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#940; suíte `app-android/unit-jvm` do módulo 01 |
| E3 | 2026-12-27 | `3fc015dcbc` | Local Linux (nuvem): Vitest do serviço (command-side 247, query-side 164) e `test-accounts` da infra (28) | passou | PR titsch-guilherme/my-family-pal#940 não muda o serviço nem a infra |
| E4 | 2026-12-27 | `ba5813ec25` | Local (swift test, macOS), `CognitoSessionProviderTests` | passou | PR titsch-guilherme/my-family-pal#940 não muda o iPhone; 19 testes, 0 falhas |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04, C05 | — | E1 |
| V2 | 2026-12-13 | Contrato `codigo/contratos/family/commands/CreateTestAccount.v1.json` novo; Contrato `codigo/contratos/family/queries/GetFeatureFlags.v1.json` novo | C01, C02, C03, C04, C05 | — | E1 |
| V3 | 2026-12-27 | só and: RF `RF-IDF-TESTE-003` 693295f4→d2a2195a; Cenário `Prod não tem a API de contas de teste` novo; Cenário `Domínio de teste só pela API` novo; Cenário `Prod não tem o caminho` retirado; Cenário `Senha só para contas de teste` retirado; RN `RN-IDF-TESTE-009` e4d11e23→2dd4a52a | C03 | C01: N/A no Android, quem decide é o servidor; C02: N/A no Android, quem decide é o servidor; C04: N/A no Android, quem decide é o servidor; C05: N/A no Android, quem decide é o servidor | E2 |
| V4 | 2026-12-27 | só id-fam, infra: RF `RF-IDF-TESTE-003` falta em id-fam, infra, ios; Cenário `Prod não tem a API de contas de teste` falta em id-fam, infra, ios; Cenário `Domínio de teste só pela API` falta em id-fam, infra, ios; RN `RN-IDF-TESTE-009` falta em id-fam, infra, ios | C01, C02, C03, C04, C05 | — | E3 |
| V5 | 2026-12-27 | só ios: RF `RF-IDF-TESTE-003` falta em ios; Cenário `Prod não tem a API de contas de teste` falta em ios; Cenário `Domínio de teste só pela API` falta em ios; RN `RN-IDF-TESTE-009` falta em ios | C03 | — | E4 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|
| Senha só para contas de teste | 2026-12-14 | r24 do módulo 01 (DEC-350, ADR-0071): coberto agora por `RF-IDF-SENHA-*` | E1 | passou |

## 6. Desvios e observações

- O RF está `proposto` (rodada de revisão do módulo 01 aberta); a implementação veio antes da aprovação por pedido do responsável (2026-12-13).
- A prova ponta a ponta contra dev (login real no Cognito com senha, AppConfig, Remote Config) fica para as jornadas E2E, depois da publicação em dev.
