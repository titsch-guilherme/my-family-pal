---
id: VAL-RF-BKO-ACESSO-009
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario]
afeta: [servico-backoffice, infra, web-admin-app]
rf: RF-BKO-ACESSO-009
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-ACESSO-009 Operador de teste, só em dev

Requisito: [RF-BKO-ACESSO-009](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario/README.md#rf-bko-acesso-009--operador-de-teste-só-em-dev) · capacidade `acesso-de-operadores` · matriz: [RF-BKO-ACESSO-009](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-ACESSO-009` | `8c090ce0a0aa7276` | — |
| Cenário | `Criado pelo pré-voo` | `1cf62cb1edec0ab9` | — |
| Cenário | `Chave ausente ou errada` | `0117b6fa0288e0a1` | — |
| Cenário | `Grupos separados` | `3041f35e3af48b81` | — |
| Cenário | `Apagar no fim` | `a2a9a2cabf8a3ed4` | — |
| Cenário | `Teto e limpeza` | `945229601df65be8` | — |
| Cenário | `Não existe em prod` | `9deb7ae5f9d631ef` | — |
| RN | `RN-BKO-ACESSO-010` | `299a18c718f50ec6` | — |
| RN | `RN-BKO-ACESSO-011` | `70c3902d1d618dac` | — |
| Contrato | `codigo/contratos/backoffice/commands/CreateTestOperator.v1.json` | `eeae2f19645f898d` | — |
| Contrato | `codigo/contratos/backoffice/commands/DeleteTestOperator.v1.json` | `3b64772dc5a245c1` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-ACESSO-009` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Criado pelo pré-voo | bko, infra, admin |  |  |  |  |  |
| C02 Chave ausente ou errada | bko, infra, admin |  |  |  |  |  |
| C03 Grupos separados | bko, infra, admin |  |  |  |  |  |
| C04 Apagar no fim | bko, infra, admin |  |  |  |  |  |
| C05 Teto e limpeza | bko, infra, admin |  |  |  |  |  |
| C06 Não existe em prod | bko, infra, admin |  |  |  |  |  |
| C01 Criado pelo pré-voo | bko | unitário | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/adapters.test.ts` | Local (Vitest) | E1 | passou |
| C02 Chave ausente ou errada | bko | mockado | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/test-operators.test.ts` | Local (Vitest) | E1 | passou |
| C03 Grupos separados | bko | mockado | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/test-operators.test.ts` | Local (Vitest) | E1 | passou |
| C04 Apagar no fim | bko | unitário | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/adapters.test.ts` | Local (Vitest) | E1 | passou |
| C05 Teto e limpeza | bko | mockado | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/test-operators.test.ts` | Local (Vitest) | E1 | passou |
| C06 Não existe em prod | bko | unitário | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/test-operators.test.ts` | Local (Vitest) | E1 | passou |
| C01 Criado pelo pré-voo | bko | mockado | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/test-operators.test.ts` | Local (Vitest) | E1 | passou |
| C04 Apagar no fim | bko | mockado | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/test-operators.test.ts` | Local (Vitest) | E1 | passou |
| C06 Não existe em prod | infra | unitário | `codigo/infra/test/backoffice-api.test.ts` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `441c0e517` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#NNN; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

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

Nenhum.
