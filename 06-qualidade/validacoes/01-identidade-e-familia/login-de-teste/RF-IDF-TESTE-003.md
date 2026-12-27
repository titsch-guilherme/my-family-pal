---
id: VAL-RF-IDF-TESTE-003
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario]
afeta: []
rf: RF-IDF-TESTE-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-14
---

# Validação — RF-IDF-TESTE-003 Recusa no servidor fora de dev ou com o toggle desligado

Requisito: [RF-IDF-TESTE-003](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario/README.md#rf-idf-teste-003--recusa-no-servidor-fora-de-dev-ou-com-o-toggle-desligado) · capacidade `login-de-teste` · matriz: [RF-IDF-TESTE-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-TESTE-003` | `693295f45b005270` | E1 |
| Cenário | `Prod não tem o caminho` | `26c5e2d9899fd7f8` | E1 |
| Cenário | `Toggle desligado em dev recusa a criação` | `a2f1fce928093db6` | E1 |
| Cenário | `Toggle desligado em dev recusa o login e a renovação` | `46983d21a71a5382` | E1 |
| Cenário | `Senha só para contas de teste` | `ca6b61ed1fa56c37` | E1 |
| Cenário | `Conta Google não é afetada` | `1fa06d1043740850` | E1 |
| RN | `RN-IDF-TESTE-003` | `2af804d667c99f5f` | E1 |
| RN | `RN-IDF-TESTE-004` | `52fb3be5dca0f07f` | E1 |
| RN | `RN-IDF-TESTE-009` | `e4d11e2388fdff9a` | E1 |
| Contrato | `codigo/contratos/family/commands/CreateTestAccount.v1.json` | `0a036a0db8448662` | E1 |
| Contrato | `codigo/contratos/family/queries/GetFeatureFlags.v1.json` | `73b9b541db5b7576` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-TESTE-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Prod não tem a API de contas de teste | infra | síntese do CDK (dev e prod) | `codigo/infra/test/test-accounts.test.ts` | Local (Vitest) | E1 | passou |
| C01 Prod não tem a API de contas de teste | id-fam | unidade + HTTP (handlers, diretório de contas em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-001.test.ts` | Local (Vitest) | E1 | passou |
| C01 Prod não tem a API de contas de teste | and | — | N/A — quem decide é o servidor (gatilhos do Cognito e serviço), e a tabela de casos não pede prova no Android | — | — | — |
| C02 Toggle desligado em dev recusa a criação | id-fam | unidade + HTTP (handlers, diretório de contas em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-001.test.ts` | Local (Vitest) | E1 | passou |
| C02 Toggle desligado em dev recusa a criação | and | — | N/A — quem decide é o servidor (gatilhos do Cognito e serviço), e a tabela de casos não pede prova no Android | — | — | — |
| C03 Toggle desligado em dev recusa o login e a renovação | id-fam | unidade (gatilhos do Cognito) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-triggers.test.ts` | Local (Vitest) | E1 | passou |
| C03 Toggle desligado em dev recusa o login e a renovação | and | unidade (provedor de sessão) | `codigo/apps/app-android/core/auth/src/test/kotlin/com/myfamilypal/core/auth/CognitoSessionProviderTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Toggle desligado em dev recusa o login e a renovação | ios | unidade (provedor de sessão) | `codigo/apps/app-ios/Packages/Core/Tests/MFPAuthTests/CognitoSessionProviderTests.swift` | Local (swift test, macOS) | E1 | passou |
| C04 Domínio de teste só pela API | id-fam | unidade (gatilhos do Cognito) | N/A — a implementar no PR de infra e gatilhos do ADR-0071 (o `PreSignUp_SignUp` recusa o domínio reservado) | — | — | pendente |
| C04 Domínio de teste só pela API | and | — | N/A — quem decide é o servidor (gatilhos do Cognito e serviço), e a tabela de casos não pede prova no Android | — | — | — |
| C05 Conta Google não é afetada | id-fam | unidade (gatilhos do Cognito) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-triggers.test.ts` | Local (Vitest) | E1 | passou |
| C05 Conta Google não é afetada | and | — | N/A — quem decide é o servidor (gatilhos do Cognito e serviço), e a tabela de casos não pede prova no Android | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `f13a3464` | Local macOS: Vitest (serviço, infra, web-auth, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-n2oaao`; PR do login de teste. Sem execução em dev: o caminho só existe lá depois do merge e da publicação pela esteira |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04, C05 | — | E1 |
| V2 | 2026-12-13 | Contrato `codigo/contratos/family/commands/CreateTestAccount.v1.json` novo; Contrato `codigo/contratos/family/queries/GetFeatureFlags.v1.json` novo | C01, C02, C03, C04, C05 | — | E1 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|
| Senha só para contas de teste | 2026-12-14 | r24 do módulo 01 (DEC-350, ADR-0071): coberto agora por `RF-IDF-SENHA-*` | E1 | passou |

## 6. Desvios e observações

- O RF está `proposto` (rodada de revisão do módulo 01 aberta); a implementação veio antes da aprovação por pedido do responsável (2026-12-13).
- A prova ponta a ponta contra dev (login real no Cognito com senha, AppConfig, Remote Config) fica para as jornadas E2E, depois da publicação em dev.
