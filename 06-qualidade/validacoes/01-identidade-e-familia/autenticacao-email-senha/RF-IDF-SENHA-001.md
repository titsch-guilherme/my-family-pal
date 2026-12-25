---
id: VAL-RF-IDF-SENHA-001
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario]
afeta: [app-android, app-ios, web-app, servico-identidade-familia, infra]
rf: RF-IDF-SENHA-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-IDF-SENHA-001 Criar conta com e-mail e senha

Requisito: [RF-IDF-SENHA-001](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario/README.md#rf-idf-senha-001--criar-conta-com-e-mail-e-senha) · capacidade `autenticacao-email-senha` · matriz: [RF-IDF-SENHA-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-SENHA-001` | `d9ebfc800d3c053c` | — |
| Cenário | `Entrada para criar conta` | `53e158c557232b49` | — |
| Cenário | `Criar conta` | `6cb216e06a537fa3` | — |
| Cenário | `Só nome e e-mail` | `2869ec4c56b8274d` | — |
| Cenário | `E-mail já cadastrado` | `ca1836a7dc2c1c59` | — |
| Cenário | `E-mail que já entra com Google` | `4a192b9c309b6354` | — |
| Cenário | `Termos não aceitos` | `aae3513a41909ee6` | — |
| Cenário | `Senha fora das regras` | `bf0f9c2f8ff3f8c4` | — |
| Cenário | `E-mail em formato inválido` | `0eb8021a3abe45a2` | — |
| Cenário | `Ambiente de dev só para convidados` | `0a0fef65ea4a7a05` | — |
| Cenário | `Domínio de teste reservado` | `efc17bec82f04d0e` | — |
| RN | `RN-IDF-SENHA-001` | `262e9e4836e2e7b6` | — |
| RN | `RN-IDF-SENHA-002` | `f6f9a00ee91ec097` | — |
| RN | `RN-IDF-SENHA-003` | `225e7362bcc52846` | — |
| RN | `RN-IDF-SENHA-004` | `36cf02e1ed7aa856` | — |
| RN | `RN-IDF-SENHA-005` | `a54bfed8d80d28dc` | — |
| RN | `RN-IDF-SENHA-010` | `e1079f78bb4b43c8` | — |
| RN | `RN-IDF-SENHA-011` | `4e2aff0e8b09bb1e` | — |
| RN | `RN-IDF-SENHA-012` | `917dbc77ae4f461a` | — |
| Contrato | `codigo/contratos/family/commands/SignUpWithPassword.v1.json` | `9567335747e8b558` | — |
| Tela | `identidade-e-familia/CriarConta` | `745131750beb544f` | — |
| Tela | `identidade-e-familia/Login` | `fd5a2eef860b04b9` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-SENHA-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Entrada para criar conta | web |  |  |  |  |  |
| C01 Entrada para criar conta | and |  |  |  |  |  |
| C01 Entrada para criar conta | ios |  |  |  |  |  |
| C02 Criar conta | id-fam | unitário (Vitest, comandos do serviço com pool em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C02 Criar conta | id-fam | unitário (Vitest, gatilhos do Cognito) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-triggers.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C02 Criar conta | web |  |  |  |  |  |
| C02 Criar conta | and |  |  |  |  |  |
| C02 Criar conta | ios |  |  |  |  |  |
| C03 Só nome e e-mail | web |  |  |  |  |  |
| C03 Só nome e e-mail | and |  |  |  |  |  |
| C03 Só nome e e-mail | ios |  |  |  |  |  |
| C04 E-mail já cadastrado | id-fam | unitário (Vitest, comandos do serviço com pool em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C04 E-mail já cadastrado | id-fam | unitário (Vitest, gatilhos do Cognito) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-triggers.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C04 E-mail já cadastrado | infra | unitário (Vitest, síntese do CDK, dev e prod) | `codigo/infra/test/test-accounts.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C04 E-mail já cadastrado | web |  |  |  |  |  |
| C04 E-mail já cadastrado | and |  |  |  |  |  |
| C04 E-mail já cadastrado | ios |  |  |  |  |  |
| C05 E-mail que já entra com Google | id-fam | unitário (Vitest, gatilhos do Cognito) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-triggers.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C05 E-mail que já entra com Google | infra |  |  |  |  |  |
| C06 Termos não aceitos | web |  |  |  |  |  |
| C06 Termos não aceitos | and |  |  |  |  |  |
| C06 Termos não aceitos | ios |  |  |  |  |  |
| C07 Senha fora das regras | id-fam | unitário (Vitest, comandos do serviço com pool em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C07 Senha fora das regras | web |  |  |  |  |  |
| C07 Senha fora das regras | and |  |  |  |  |  |
| C07 Senha fora das regras | ios |  |  |  |  |  |
| C08 E-mail em formato inválido | web |  |  |  |  |  |
| C08 E-mail em formato inválido | and |  |  |  |  |  |
| C08 E-mail em formato inválido | ios |  |  |  |  |  |
| C09 Ambiente de dev só para convidados | id-fam | unitário (Vitest, gatilhos do Cognito) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-triggers.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C09 Ambiente de dev só para convidados | infra |  |  |  |  |  |
| C10 Domínio de teste reservado | id-fam | unitário (Vitest, comandos do serviço com pool em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C10 Domínio de teste reservado | id-fam | unitário (Vitest, gatilhos do Cognito) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-triggers.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C10 Domínio de teste reservado | infra |  |  |  |  |  |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-25 | `2e4647b14e` | Local (Linux, nuvem): Vitest do serviço (command-side 232, query-side 152) e `test-accounts` da infra (28) | passou | PR titsch-guilherme/my-family-pal#PRNUM |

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

- **Apps:** as telas novas do login com e-mail e senha ainda não existem no Android, no iPhone nem no web. As linhas dos apps ficam vazias até a implementação.
- Sem teste: C05, C09 e C10 na infra. O C05, o C09 e o C10 estão provados no serviço.
