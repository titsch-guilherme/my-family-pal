---
id: VAL-RF-IDF-SENHA-002
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario]
afeta: [app-android, app-ios, web-app, servico-identidade-familia, infra]
rf: RF-IDF-SENHA-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-IDF-SENHA-002 Confirmar o e-mail com código

Requisito: [RF-IDF-SENHA-002](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario/README.md#rf-idf-senha-002--confirmar-o-e-mail-com-código) · capacidade `autenticacao-email-senha` · matriz: [RF-IDF-SENHA-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-SENHA-002` | `70d57196ff02b294` | — |
| Cenário | `Confirmar com o código` | `707b3a7ed90721b9` | — |
| Cenário | `Código errado` | `b4e1a7ecac3b57a6` | — |
| Cenário | `Código vencido` | `7dd0f290141b530a` | — |
| Cenário | `Reenviar o código` | `4f401561ebfcaf36` | — |
| Cenário | `Conta não confirmada tenta entrar` | `df7414a1a9965af7` | — |
| Cenário | `Conta nunca confirmada` | `74ab4741c935af7d` | — |
| RN | `RN-IDF-SENHA-005` | `a54bfed8d80d28dc` | — |
| RN | `RN-IDF-SENHA-006` | `0cb41c2b5610a81b` | — |
| RN | `RN-IDF-SENHA-011` | `4e2aff0e8b09bb1e` | — |
| Tela | `identidade-e-familia/CodigoEmail` | `f2a4c098c5e770ff` | — |
| Tela | `identidade-e-familia/LoginComSenha` | `e28487b56b3a69eb` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-SENHA-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Confirmar com o código | id-fam | unitário (Vitest, gatilhos do Cognito) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-triggers.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C01 Confirmar com o código | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest, Linux) | E4 | passou |
| C01 Confirmar com o código | ios |  |  |  |  |  |
| C02 Código errado | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest, Linux) | E4 | passou |
| C02 Código errado | ios |  |  |  |  |  |
| C03 Código vencido | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest, Linux) | E4 | passou |
| C03 Código vencido | ios |  |  |  |  |  |
| C04 Reenviar o código | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest, Linux) | E4 | passou |
| C04 Reenviar o código | ios |  |  |  |  |  |
| C05 Conta não confirmada tenta entrar | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest, Linux) | E4 | passou |
| C05 Conta não confirmada tenta entrar | ios |  |  |  |  |  |
| C06 Conta nunca confirmada | id-fam | unitário (Vitest, comandos do serviço com pool em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C06 Conta nunca confirmada | infra | unitário (Vitest, síntese do CDK, dev e prod) | `codigo/infra/test/test-accounts.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C06 Conta nunca confirmada | web | — | N/A — quem decide é o servidor (gatilhos do Cognito e serviço), e a tabela de casos não pede prova no web | — | — | — |
| C06 Conta nunca confirmada | and | — | N/A — quem decide é o servidor (gatilhos do Cognito e serviço), e a tabela de casos não pede prova no Android | — | — | — |
| C01 Confirmar com o código | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordViewModelsTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C02 Código errado | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordViewModelsTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C03 Código vencido | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordViewModelsTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C04 Reenviar o código | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordRulesTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C05 Conta não confirmada tenta entrar | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordViewModelsTest.kt` | Local (JVM, Gradle) | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-25 | `2e4647b14e` | Local (Linux, nuvem): Vitest do serviço (command-side 232, query-side 152) e `test-accounts` da infra (28) | passou | PR titsch-guilherme/my-family-pal#696 |
| E2 | 2026-12-26 | `ee67a33826` | Local (Linux, nuvem): Vitest do web-app e do `web-auth`, e capturas das telas no Chromium | passou | PR titsch-guilherme/my-family-pal#879 |
| E3 | 2026-12-27 | `95e039a527` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#940; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E4 | 2027-01-01 | `cc1317b839` | Local Linux (nuvem): Vitest (web-app), teclado e capturas no Chromium; Gradle JVM e Roborazzi (Android, app inteiro) | passou | PR titsch-guilherme/my-family-pal#1233 (DIV-2764, DIV-2765 e DEC-2766); web: família 244, conta 56, web-auth 98, shell 258, ui-web 144, início 183 e teclado 70; Android 5480; capturas `codigo-email` a partir de 96,6% do protótipo |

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
- O código errado e o vencido são do Cognito; os apps só traduzem o erro.
