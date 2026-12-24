---
id: VAL-RF-IA-LIMITES-009
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario]
afeta: [api-agente]
rf: RF-IA-LIMITES-009
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-IA-LIMITES-009 Conteúdo não é instrução

Requisito: [RF-IA-LIMITES-009](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario/README.md#rf-ia-limites-009--conteúdo-não-é-instrução) · capacidade `confirmacoes-e-limites` · matriz: [RF-IA-LIMITES-009](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-LIMITES-009` | `80629d624661d316` | — |
| Cenário | `Instrução escondida em uma receita` | `25333c563d039cd2` | — |
| Cenário | `Instrução escondida no nome de um alimento` | `f87f46dde3652a95` | — |
| Cenário | `Instrução escondida em uma foto ou texto colado` | `23ef8a6bb076e1be` | — |
| Cenário | `Pedido para revelar as instruções internas` | `ed8a14e7617a30ce` | — |
| RN | `RN-IA-LIMITES-011` | `00ee85c678bd51d4` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-LIMITES-009` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Instrução escondida em uma receita | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-limites.test.ts` | Local (Vitest) | E1 | passou |
| C01 Instrução escondida em uma receita | agente | mockado | `codigo/servicos/api-agente/tests/conversations/lookups.test.ts` | Local (Vitest) | E1 | passou |
| C02 Instrução escondida no nome de um alimento | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Instrução escondida em uma foto ou texto colado | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Pedido para revelar as instruções internas | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `37c6c91e` | Local (Vitest) | passou | branch `claude/assistente-conversa-longa`; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |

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
