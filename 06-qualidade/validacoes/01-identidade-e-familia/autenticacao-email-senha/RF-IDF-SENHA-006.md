---
id: VAL-RF-IDF-SENHA-006
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario]
afeta: [app-android, app-ios, web-app, servico-identidade-familia, infra]
rf: RF-IDF-SENHA-006
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-26
---

# Validação — RF-IDF-SENHA-006 Bloqueio por tentativas

Requisito: [RF-IDF-SENHA-006](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario/README.md#rf-idf-senha-006--bloqueio-por-tentativas) · capacidade `autenticacao-email-senha` · matriz: [RF-IDF-SENHA-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-SENHA-006` | `35cdc5e3d7bba69a` | — |
| Cenário | `Bloqueio temporário` | `4cb8ce25ea7aa8bc` | — |
| Cenário | `Fim do bloqueio` | `d693c2babeb2eed2` | — |
| Cenário | `Bloqueio não revela a conta` | `d414e4bfa7000d24` | — |
| Cenário | `Google não é afetado` | `962e1537321df0b3` | — |
| Cenário | `Limite de envio de códigos` | `d229a4456481257f` | — |
| RN | `RN-IDF-SENHA-008` | `58c0cb7978e633a3` | — |
| RN | `RN-IDF-SENHA-011` | `4e2aff0e8b09bb1e` | — |
| Contrato | `codigo/contratos/family/commands/SignUpWithPassword.v1.json` | `9567335747e8b558` | — |
| Tela | `identidade-e-familia/CodigoEmail` | `f2a4c098c5e770ff` | — |
| Tela | `identidade-e-familia/Login` | `fd5a2eef860b04b9` | — |
| Tela | `identidade-e-familia/LoginComSenha` | `e28487b56b3a69eb` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-SENHA-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Bloqueio temporário | infra |  |  |  |  |  |
| C01 Bloqueio temporário | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest, Linux) | E2 | passou |
| C01 Bloqueio temporário | ios |  |  |  |  |  |
| C02 Fim do bloqueio | infra |  |  |  |  |  |
| C02 Fim do bloqueio | web | — | N/A — comportamento do Cognito, conferido em dev; o web só mostra a mensagem da recusa | — | — | — |
| C02 Fim do bloqueio | and | — | N/A — comportamento do Cognito, conferido em dev; o app só mostra a mensagem da recusa | — | — | — |
| C03 Bloqueio não revela a conta | infra |  |  |  |  |  |
| C03 Bloqueio não revela a conta | web | — | N/A — comportamento do Cognito, conferido em dev; o web só mostra a mensagem da recusa | — | — | — |
| C03 Bloqueio não revela a conta | and | — | N/A — comportamento do Cognito, conferido em dev; o app só mostra a mensagem da recusa | — | — | — |
| C04 Google não é afetado | infra |  |  |  |  |  |
| C04 Google não é afetado | web | — | N/A — comportamento do Cognito, conferido em dev; o web só mostra a mensagem da recusa | — | — | — |
| C04 Google não é afetado | and | — | N/A — comportamento do Cognito, conferido em dev; o app só mostra a mensagem da recusa | — | — | — |
| C05 Limite de envio de códigos | id-fam | unitário (Vitest, comandos do serviço com pool em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C05 Limite de envio de códigos | id-fam | unitário (Vitest, gatilhos do Cognito) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-triggers.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C05 Limite de envio de códigos | infra | unitário (Vitest, síntese do CDK, dev e prod) | `codigo/infra/test/test-accounts.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C05 Limite de envio de códigos | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest, Linux) | E2 | passou |
| C05 Limite de envio de códigos | ios |  |  |  |  |  |
| C01 Bloqueio temporário | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordScreensTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C05 Limite de envio de códigos | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordScreensTest.kt` | Local (JVM, Gradle) | E3 | passou |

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
- C01 a C04 são comportamento do Cognito, a conferir em dev: sem prova.
