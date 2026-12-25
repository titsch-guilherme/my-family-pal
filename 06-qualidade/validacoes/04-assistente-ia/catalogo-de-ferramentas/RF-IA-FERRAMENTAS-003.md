---
id: VAL-RF-IA-FERRAMENTAS-003
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/historias-de-usuario]
afeta: [api-agente]
rf: RF-IA-FERRAMENTAS-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-IA-FERRAMENTAS-003 Ferramentas espelham commands e queries

Requisito: [RF-IA-FERRAMENTAS-003](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/historias-de-usuario/README.md#rf-ia-ferramentas-003--ferramentas-espelham-commands-e-queries) · capacidade `catalogo-de-ferramentas` · matriz: [RF-IA-FERRAMENTAS-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-FERRAMENTAS-003` | `415f08593d52bc71` | — |
| Cenário | `Sem atalho de dados` | `48e456bedce8aa2b` | — |
| Cenário | `Ferramenta de proposta não grava` | `1fabe400f683c249` | — |
| RN | `RN-IA-FERRAMENTAS-003` | `91c237c8af260ccb` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-FERRAMENTAS-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Sem atalho de dados | agente | unitário | `codigo/servicos/api-agente/tests/agent/offered-tools.test.ts` | Local (Vitest) | E1 | passou |
| C02 Ferramenta de proposta não grava | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-propostas.test.ts` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `f98c4429` | Local Linux (nuvem): Vitest (api-agente) | passou | PR titsch-guilherme/my-family-pal#593; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |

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
