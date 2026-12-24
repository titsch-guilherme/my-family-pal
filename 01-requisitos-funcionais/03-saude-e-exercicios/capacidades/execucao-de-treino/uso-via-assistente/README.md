---
id: UA-SAU-EXECUCAO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-24
---

# uso-via-assistente — execucao-de-treino

Dado de **saúde** e, de dependente, também de **dependente**: auditoria minimizada (`RN-IA-LIMITES-010`). A execução guiada (timer, barra de progresso) é da tela; o assistente **lê e registra** na sessão em andamento, útil por voz ou com as mãos ocupadas. Toda ferramenta recebe um **membro-alvo** (padrão: o próprio usuário).

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `get_active_workout_session` | query | Sessão em andamento do membro-alvo: exercício atual, séries feitas e por fazer | qualquer adulto (inclusive sobre outro adulto); responsável; dependente com conta (a própria) | nenhuma | RF-SAU-EXECUCAO-001, -009 |
| `start_workout_session` | command | Inicia a sessão do próximo dia do plano, de um treino ou livre (a tela de execução abre no aparelho) | idem | nenhuma | RF-SAU-EXECUCAO-001 |
| `log_workout_set` | command | Registra uma série no exercício atual (ou no indicado) da sessão em andamento | idem | nenhuma | RF-SAU-EXECUCAO-002 |
| `finish_workout_session` | command | Conclui e salva a sessão; devolve o resumo (duração, volume, recordes) | idem | simples quando há séries por fazer | RF-SAU-EXECUCAO-007, -008 |
| `discard_workout_session` | command | Descarta a sessão em andamento | idem | simples | RF-SAU-EXECUCAO-008 |
| `log_workout_session` | command | Registro rápido de sessão sem execução guiada (capacidade `treinos`) | ver [`treinos`](../../treinos/uso-via-assistente/README.md) | nenhuma | RF-SAU-TREINO-007 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Começa meu treino" | `start_workout_session` do próximo dia; responde "Puxar 1, 7 exercícios. Primeiro: barra fixa, 4 séries." |
| "Fiz 10 com 30" (durante a sessão) | `log_workout_set(carga=30, reps=10)` no exercício atual; responde com a próxima série. Ambíguo (sem sessão): pergunta. |
| "Fiz 45 segundos de prancha" (durante a sessão) | `log_workout_set(duração=45 s)` na "Prancha"; responde com a próxima série. |
| "Quantas séries faltam?" | `get_active_workout_session`. |
| "Terminei, salva" | `finish_workout_session`; se há séries por fazer, confirmação simples; mostra o resumo como cartão de resultado. |
| "Descarta esse treino" | Confirmação simples; `discard_workout_session`. |

## Permissões e limites

- O assistente não controla o timer de descanso, o relógio da série (`RN-SAU-EXECUCAO-017`) nem a navegação da tela.
- Não recomenda carga, número de séries ou progressão (decidido em 2026-12-09, SAU-P-14); usa os valores que o usuário diz ou os sugeridos pela regra `RN-SAU-EXECUCAO-003`.
- Valores fora dos limites (`RN-SAU-TREINO-003`) são recusados com a mensagem da regra.

## O que não é feito pelo assistente

- Atualizar o treino com as mudanças da sessão sem pedido explícito (`RN-SAU-EXECUCAO-006`).

## Critérios de aceite

```gherkin
Cenário: Registrar série por voz
  Dado uma sessão em andamento no "Pullover com halter", série 2
  Quando o usuário diz "fiz 12 com 14"
  Então o assistente chama log_workout_set com 14 kg e 12 repetições na série 2

Cenário: Registrar série por tempo
  Dado uma sessão em andamento na "Prancha", série 1
  Quando o usuário diz "fiz 45 segundos"
  Então o assistente chama log_workout_set com 45 segundos na série 1

Cenário: Descartar pede confirmação
  Quando o usuário pede "descarta esse treino"
  Então o assistente mostra "Confirmar" e "Cancelar" antes de discard_workout_session

Cenário: Sessão do dependente
  Dado que o usuário do chat é responsável pelo Theo e o Theo tem uma sessão em andamento
  Quando diz "registra 8 repetições pro Theo"
  Então o assistente chama log_workout_set com o Theo como alvo
```
