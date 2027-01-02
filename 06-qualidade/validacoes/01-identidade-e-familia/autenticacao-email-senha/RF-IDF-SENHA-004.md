---
id: VAL-RF-IDF-SENHA-004
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario]
afeta: [app-android, app-ios, web-app, servico-identidade-familia, infra]
rf: RF-IDF-SENHA-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-26
---

# Validação — RF-IDF-SENHA-004 Esqueci minha senha

Requisito: [RF-IDF-SENHA-004](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario/README.md#rf-idf-senha-004--esqueci-minha-senha) · capacidade `autenticacao-email-senha` · matriz: [RF-IDF-SENHA-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-SENHA-004` | `28db6b2409273cf9` | — |
| Cenário | `Pedir o código` | `a68f9d3b9f488a59` | — |
| Cenário | `Resposta igual exista ou não a conta` | `37bb6c84e7ed9937` | — |
| Cenário | `Definir a nova senha` | `186fa34058542845` | — |
| Cenário | `Código errado ou vencido` | `a90b311b0cf6f4d1` | — |
| Cenário | `Conta bloqueada por tentativas` | `eec0ca530e2af6ed` | — |
| Cenário | `Conta ainda não confirmada` | `8d6df0e80a4e5756` | — |
| RN | `RN-IDF-SENHA-004` | `36cf02e1ed7aa856` | — |
| RN | `RN-IDF-SENHA-006` | `0cb41c2b5610a81b` | — |
| RN | `RN-IDF-SENHA-007` | `7ae2b9e691ad94e9` | — |
| RN | `RN-IDF-SENHA-011` | `4e2aff0e8b09bb1e` | — |
| RN | `RN-IDF-SENHA-013` | `288683aa9569cb49` | — |
| Contrato | `codigo/contratos/family/commands/ConfirmPasswordReset.v1.json` | `a629aaa612d50392` | — |
| Tela | `identidade-e-familia/CodigoEmail` | `f2a4c098c5e770ff` | — |
| Tela | `identidade-e-familia/EsqueciSenha` | `accb4a3b42f5e1b3` | — |
| Tela | `identidade-e-familia/Login` | `fd5a2eef860b04b9` | — |
| Tela | `identidade-e-familia/LoginComSenha` | `e28487b56b3a69eb` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-SENHA-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Pedir o código | id-fam | unitário (Vitest, comandos do serviço com pool em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha.test.ts` | Local (Vitest, Linux) | E4 | passou |
| C01 Pedir o código | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest, Linux) | E2 | passou |
| C01 Pedir o código | ios |  |  |  |  |  |
| C02 Resposta igual exista ou não a conta | id-fam | unitário (Vitest, comandos do serviço com pool em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha.test.ts` | Local (Vitest, Linux) | E4 | passou |
| C02 Resposta igual exista ou não a conta | infra | unitário (Vitest, síntese do CDK, dev e prod) | `codigo/infra/test/test-accounts.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C02 Resposta igual exista ou não a conta | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest, Linux) | E2 | passou |
| C02 Resposta igual exista ou não a conta | ios |  |  |  |  |  |
| C03 Definir a nova senha | id-fam | unitário (Vitest, comandos do serviço com pool em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha.test.ts` | Local (Vitest, Linux) | E4 | passou |
| C03 Definir a nova senha | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest, Linux) | E2 | passou |
| C03 Definir a nova senha | ios |  |  |  |  |  |
| C04 Código errado ou vencido | id-fam | unitário (Vitest, comandos do serviço com pool em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha.test.ts` | Local (Vitest, Linux) | E4 | passou |
| C04 Código errado ou vencido | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest, Linux) | E2 | passou |
| C04 Código errado ou vencido | ios |  |  |  |  |  |
| C05 Conta bloqueada por tentativas | infra |  |  |  |  |  |
| C05 Conta bloqueada por tentativas | web | — | N/A — comportamento do Cognito, conferido em dev; o web só mostra a mensagem da recusa | — | — | — |
| C05 Conta bloqueada por tentativas | and | — | N/A — comportamento do Cognito, conferido em dev; o app só mostra a mensagem da recusa | — | — | — |
| C05 Conta bloqueada por tentativas | id-fam | N/A | N/A — o bloqueio é do Cognito, sem código no serviço; a conferir em dev | — | — | N/A |
| C06 Conta ainda não confirmada | infra |  |  |  |  |  |
| C06 Conta ainda não confirmada | web | — | N/A — comportamento do Cognito, conferido em dev; o web só mostra a mensagem da recusa | — | — | — |
| C06 Conta ainda não confirmada | and | — | N/A — comportamento do Cognito, conferido em dev; o app só mostra a mensagem da recusa | — | — | — |
| C06 Conta ainda não confirmada | id-fam | N/A | N/A — a recusa é do Cognito, sem código no serviço; a conferir em dev | — | — | N/A |
| C01 Pedir o código | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordViewModelsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Resposta igual exista ou não a conta | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordScreensTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C03 Definir a nova senha | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordViewModelsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C04 Código errado ou vencido | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordViewModelsTest.kt` | Local (JVM, Gradle) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-25 | `2e4647b14e` | Local (Linux, nuvem): Vitest do serviço (command-side 232, query-side 152) e `test-accounts` da infra (28) | passou | PR titsch-guilherme/my-family-pal#696 |
| E2 | 2026-12-26 | `ee67a33826` | Local (Linux, nuvem): Vitest do web-app e do `web-auth`, e capturas das telas no Chromium | passou | PR titsch-guilherme/my-family-pal#879 |
| E3 | 2026-12-27 | `95e039a527` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#940; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E4 | 2027-01-02 | `4b4545ab6c` | Local (Linux, nuvem): Vitest do serviço | 323 passou / 0 falhou / 0 pulou (command-side); o serviço responde depois do segundo da saída (`DIV-2885`) | [PR 1281](https://github.com/titsch-guilherme/my-family-pal/pull/1281) |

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

- **Apps:** as telas do login com e-mail e senha existem no web desde 2026-12-26. No Android e no iPhone ainda não: as linhas deles ficam vazias até a implementação.
- As provas novas do web são de tela, com a rede simulada. Falta a jornada E2E em dev, que só pode rodar depois do merge.
- C05 e C06 são comportamento do Cognito, a conferir em dev: sem prova.
- C01 e C04 têm prova no serviço além da que a tabela pede, que é só dos apps.
