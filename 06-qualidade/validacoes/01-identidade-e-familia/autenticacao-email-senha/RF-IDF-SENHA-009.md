---
id: VAL-RF-IDF-SENHA-009
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario]
afeta: [app-android, app-ios, web-app, servico-identidade-familia, infra]
rf: RF-IDF-SENHA-009
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-26
---

# Validação — RF-IDF-SENHA-009 Toggle no servidor e na interface, em dev e prod

Requisito: [RF-IDF-SENHA-009](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario/README.md#rf-idf-senha-009--toggle-no-servidor-e-na-interface-em-dev-e-prod) · capacidade `autenticacao-email-senha` · matriz: [RF-IDF-SENHA-009](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-SENHA-009` | `50f21ca794360876` | — |
| Cenário | `Toggle desligado` | `6d5646afb312b3f5` | — |
| Cenário | `Servidor recusa com o toggle desligado` | `9f01dfed84fd2d48` | — |
| Cenário | `Mesma build em dev e prod` | `8ec67292a2672066` | — |
| Cenário | `Prod começa desligado` | `2b7bec836635e504` | — |
| Cenário | `Conta Google não é afetada` | `a4403babc6f5174f` | — |
| RN | `RN-IDF-SENHA-011` | `4e2aff0e8b09bb1e` | — |
| RN | `RN-IDF-SENHA-015` | `3783cdd54b2896dc` | — |
| Contrato | `codigo/contratos/family/queries/GetFeatureFlags.v1.json` | `73b9b541db5b7576` | — |
| Tela | `identidade-e-familia/CriarConta` | `745131750beb544f` | — |
| Tela | `identidade-e-familia/Login` | `fd5a2eef860b04b9` | — |
| Tela | `identidade-e-familia/LoginComSenha` | `e28487b56b3a69eb` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Fluxo | `identidade-e-familia/01-entrada` | `4ce184758e7f2cd7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-SENHA-009` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Toggle desligado | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest, Linux) | E2 | passou |
| C01 Toggle desligado | ios |  |  |  |  |  |
| C02 Servidor recusa com o toggle desligado | id-fam | unitário (Vitest, gatilhos do Cognito) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-triggers.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C02 Servidor recusa com o toggle desligado | id-fam | mockado (Vitest, comandos HTTP com pool em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C02 Servidor recusa com o toggle desligado | infra | unitário (Vitest, síntese do CDK, dev e prod) | `codigo/infra/test/test-accounts.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C02 Servidor recusa com o toggle desligado | web | — | N/A — quem decide é o servidor (gatilhos do Cognito e serviço), e a tabela de casos não pede prova no web | — | — | — |
| C02 Servidor recusa com o toggle desligado | and | — | N/A — quem decide é o servidor (gatilhos do Cognito e serviço), e a tabela de casos não pede prova no Android | — | — | — |
| C03 Mesma build em dev e prod | web | unitário (Vitest, componente no jsdom) | `codigo/apps/web-app/shell/tests/rf-idf-teste-002.test.tsx` | Local (Vitest, Linux) | E2 | passou |
| C03 Mesma build em dev e prod | and | unitário (JUnit, build de dev) | `codigo/apps/app-android/app/src/testDev/kotlin/com/myfamilypal/app/VariantWiringTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C03 Mesma build em dev e prod | and | unitário (JUnit, build de prod) | `codigo/apps/app-android/app/src/testProd/kotlin/com/myfamilypal/app/PasswordLoginInProdTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C03 Mesma build em dev e prod | ios |  |  |  |  |  |
| C04 Prod começa desligado | infra | unitário (Vitest, síntese do CDK, dev e prod) | `codigo/infra/test/test-accounts.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C04 Prod começa desligado | web | — | N/A — quem decide é o servidor (gatilhos do Cognito e serviço), e a tabela de casos não pede prova no web | — | — | — |
| C04 Prod começa desligado | and | — | N/A — quem decide é o servidor (gatilhos do Cognito e serviço), e a tabela de casos não pede prova no Android | — | — | — |
| C05 Conta Google não é afetada | id-fam | unitário (Vitest, gatilhos do Cognito) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-triggers.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C05 Conta Google não é afetada | infra |  |  |  |  |  |
| C05 Conta Google não é afetada | web | — | N/A — quem decide é o servidor (gatilhos do Cognito e serviço), e a tabela de casos não pede prova no web | — | — | — |
| C05 Conta Google não é afetada | and | — | N/A — quem decide é o servidor (gatilhos do Cognito e serviço), e a tabela de casos não pede prova no Android | — | — | — |
| C01 Toggle desligado | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordScreensTest.kt` | Local (JVM, Gradle) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-25 | `2e4647b14e` | Local (Linux, nuvem): Vitest do serviço (command-side 232, query-side 152) e `test-accounts` da infra (28) | passou | PR titsch-guilherme/my-family-pal#696 |
| E2 | 2026-12-26 | `ee67a33826` | Local (Linux, nuvem): Vitest do web-app e do `web-auth`, e capturas das telas no Chromium | passou | PR titsch-guilherme/my-family-pal#879 |
| E3 | 2026-12-27 | `95e039a527` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#940; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E4 | 2026-12-27 | `b8e2b64b01` | Local (Gradle na nuvem, suíte completa com `testDevDebugUnitTest` e `testProdDebugUnitTest`) | passou | PR titsch-guilherme/my-family-pal#940: 3.846 testes, 0 falhas |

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
- C05 na infra não tem teste.
