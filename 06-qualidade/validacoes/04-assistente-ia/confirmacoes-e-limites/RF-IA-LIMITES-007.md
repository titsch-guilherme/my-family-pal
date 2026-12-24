---
id: VAL-RF-IA-LIMITES-007
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario]
afeta: []
rf: RF-IA-LIMITES-007
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-IA-LIMITES-007 Dados de outro adulto (sem restrição entre adultos)

Requisito: [RF-IA-LIMITES-007](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario/README.md#rf-ia-limites-007--dados-de-outro-adulto-sem-restrição-entre-adultos) · capacidade `confirmacoes-e-limites` · matriz: [RF-IA-LIMITES-007](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-LIMITES-007` | `f6e986d5ba4f0eaf` | — |
| Cenário | `Pedido sobre dados de outro adulto` | `c5fcf6fc82654f59` | — |
| Cenário | `Alteração de dados de outro adulto` | `715eb4c6279f1427` | — |
| Cenário | `Dados de dependente` | `806bd0ce32eef82d` | — |
| RN | `RN-IA-LIMITES-009` | `cc027a495da54e6b` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-LIMITES-007` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Pedido sobre dados de outro adulto | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-registros.test.ts` | Local (Vitest) | E1 | passou |
| C02 Alteração de dados de outro adulto | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Dados de dependente | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `5c1049d8` | Local Linux (nuvem): Vitest (api-agente) | passou | branch `claude/assistente-registros-e-desfazer`; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |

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
