---
id: VAL-RF-IDF-SENHA-008
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario]
afeta: [servico-identidade-familia, infra]
rf: RF-IDF-SENHA-008
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-IDF-SENHA-008 Mesmo e-mail com Google e com senha

Requisito: [RF-IDF-SENHA-008](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario/README.md#rf-idf-senha-008--mesmo-e-mail-com-google-e-com-senha) · capacidade `autenticacao-email-senha` · matriz: [RF-IDF-SENHA-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-SENHA-008` | `80a9d3728c141164` | — |
| Cenário | `Senha primeiro, Google depois` | `834e8841bd7463c5` | — |
| Cenário | `Cadastro não confirmado não captura o e-mail` | `f2beada66c299743` | — |
| Cenário | `Google primeiro, senha depois` | `adad43876cae60bb` | — |
| Cenário | `Excluir a conta ligada` | `03cece8eff2825ef` | — |
| RN | `RN-IDF-SENHA-009` | `aecf401ebf282ec8` | — |
| RN | `RN-IDF-SENHA-010` | `e1079f78bb4b43c8` | — |
| RN | `RN-IDF-SENHA-011` | `4e2aff0e8b09bb1e` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-SENHA-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Senha primeiro, Google depois | id-fam | unitário (Vitest, gatilhos do Cognito) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-triggers.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C01 Senha primeiro, Google depois | id-fam | unitário (Vitest, diretório do pool) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-user-directory.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C01 Senha primeiro, Google depois | infra | unitário (Vitest, síntese do CDK, dev e prod) | `codigo/infra/test/test-accounts.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C02 Cadastro não confirmado não captura o e-mail | id-fam | unitário (Vitest, gatilhos do Cognito) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-triggers.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C02 Cadastro não confirmado não captura o e-mail | id-fam | unitário (Vitest, diretório do pool) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-user-directory.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C02 Cadastro não confirmado não captura o e-mail | infra | unitário (Vitest, síntese do CDK, dev e prod) | `codigo/infra/test/test-accounts.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C03 Google primeiro, senha depois | id-fam | unitário (Vitest, gatilhos do Cognito) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-triggers.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C03 Google primeiro, senha depois | infra |  |  |  |  |  |
| C04 Excluir a conta ligada | id-fam |  |  |  |  |  |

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

- C04 (excluir a conta ligada) não tem teste. O C01 não tem o teste mockado que a tabela pede.
- O login com Google fica fora do E2E (ADR-0066).
