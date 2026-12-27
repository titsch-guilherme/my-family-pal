---
id: VAL-RF-IDF-SENHA-005
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario]
afeta: [app-android, app-ios, web-app, servico-identidade-familia, infra]
rf: RF-IDF-SENHA-005
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-26
---

# Validação — RF-IDF-SENHA-005 Regras de senha

Requisito: [RF-IDF-SENHA-005](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario/README.md#rf-idf-senha-005--regras-de-senha) · capacidade `autenticacao-email-senha` · matriz: [RF-IDF-SENHA-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-SENHA-005` | `5049ed3949bce685` | — |
| Cenário | `Tamanho` | `aa1e0da29ab6eeb6` | — |
| Cenário | `Sem regra de composição` | `9bf0ab93950ad2f0` | — |
| Cenário | `Senha igual ao e-mail` | `2a03dfeb6a9c6292` | — |
| Cenário | `Senha comum` | `e51fa3bee494869a` | — |
| Cenário | `Indicação ao digitar` | `a045d07ab045eada` | — |
| Cenário | `Servidor confere as mesmas regras` | `ec4c5d444589d139` | — |
| RN | `RN-IDF-SENHA-004` | `36cf02e1ed7aa856` | — |
| RN | `RN-IDF-SENHA-011` | `4e2aff0e8b09bb1e` | — |
| Contrato | `codigo/contratos/family/commands/ChangePassword.v1.json` | `f72f7049722544c7` | — |
| Contrato | `codigo/contratos/family/commands/ConfirmPasswordReset.v1.json` | `a629aaa612d50392` | — |
| Contrato | `codigo/contratos/family/commands/SignUpWithPassword.v1.json` | `9567335747e8b558` | — |
| Tela | `identidade-e-familia/CodigoEmail` | `f2a4c098c5e770ff` | — |
| Tela | `identidade-e-familia/CriarConta` | `745131750beb544f` | — |
| Tela | `identidade-e-familia/TrocarSenha` | `1f41efc2dce10731` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-SENHA-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Tamanho | id-fam | unitário (Vitest, comandos do serviço com pool em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C01 Tamanho | web | unitário (Vitest) | `codigo/apps/web-app/shell/tests/rf-idf-senha-rules.test.ts` | Local (Vitest, Linux) | E2 | passou |
| C01 Tamanho | ios |  |  |  |  |  |
| C02 Sem regra de composição | id-fam | unitário (Vitest, comandos do serviço com pool em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C02 Sem regra de composição | web | unitário (Vitest) | `codigo/apps/web-app/shell/tests/rf-idf-senha-rules.test.ts` | Local (Vitest, Linux) | E2 | passou |
| C02 Sem regra de composição | ios |  |  |  |  |  |
| C03 Senha igual ao e-mail | id-fam | unitário (Vitest, comandos do serviço com pool em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C03 Senha igual ao e-mail | web | unitário (Vitest) | `codigo/apps/web-app/shell/tests/rf-idf-senha-rules.test.ts` | Local (Vitest, Linux) | E2 | passou |
| C03 Senha igual ao e-mail | ios |  |  |  |  |  |
| C04 Senha comum | id-fam | unitário (Vitest, comandos do serviço com pool em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C04 Senha comum | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest, Linux) | E2 | passou |
| C04 Senha comum | ios |  |  |  |  |  |
| C05 Indicação ao digitar | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest, Linux) | E2 | passou |
| C05 Indicação ao digitar | ios |  |  |  |  |  |
| C06 Servidor confere as mesmas regras | id-fam | unitário (Vitest, gatilhos do Cognito) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-triggers.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C06 Servidor confere as mesmas regras | id-fam | mockado (Vitest, comandos HTTP com pool em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C06 Servidor confere as mesmas regras | infra | unitário (Vitest, síntese do CDK, dev e prod) | `codigo/infra/test/test-accounts.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C06 Servidor confere as mesmas regras | web | — | N/A — quem decide é o servidor (gatilhos do Cognito e serviço), e a tabela de casos não pede prova no web | — | — | — |
| C06 Servidor confere as mesmas regras | and | — | N/A — quem decide é o servidor (gatilhos do Cognito e serviço), e a tabela de casos não pede prova no Android | — | — | — |
| C01 Tamanho | and | unitário | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordRulesTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Sem regra de composição | and | unitário | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordRulesTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C03 Senha igual ao e-mail | and | unitário | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordRulesTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C04 Senha comum | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordScreensTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C05 Indicação ao digitar | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordScreensTest.kt` | Local (JVM, Gradle) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-25 | `2e4647b14e` | Local (Linux, nuvem): Vitest do serviço (command-side 232, query-side 152) e `test-accounts` da infra (28) | passou | PR titsch-guilherme/my-family-pal#696 |
| E2 | 2026-12-26 | `ee67a33826` | Local (Linux, nuvem): Vitest do web-app e do `web-auth`, e capturas das telas no Chromium | passou | PR titsch-guilherme/my-family-pal#879 |
| E3 | 2026-12-27 | `95e039a527` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#940; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |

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
