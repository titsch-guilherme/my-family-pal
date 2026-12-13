---
id: UA-IA-TREINO
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/uso-via-assistente]
afeta: [api-agente]
atualizado: 2026-12-13
---

# uso-via-assistente — acompanhamento-de-treino

A capacidade usa as ferramentas do módulo 03 já catalogadas e não cria command novo nos serviços. O painel não usa ferramenta: é o app agindo na sessão.

| Ferramenta | Tipo | Uso nesta capacidade | Confirmação | Requisitos |
|---|---|---|---|---|
| `get_workout_plan`, `list_workouts` | query | Saber o treino de hoje e montar o cartão "Treino de hoje" | nenhuma | RF-IA-TREINO-001 |
| `start_workout_session` | command | Começar a sessão quando a pessoa pede | nenhuma | RF-IA-TREINO-001 |
| `get_active_workout_session` | query | Web: ler a sessão guardada no serviço. Nos apps, o retrato da sessão vem no pedido (ADR-0065) | nenhuma | RF-IA-TREINO-003, RF-IA-TREINO-006 |
| `log_workout_set` | command | Registrar a série dita ou escrita. Nos apps, vira uma ação que o app aplica na sessão do aparelho | nenhuma; "Desfazer" por 10 minutos | RF-IA-TREINO-003 |
| `get_exercise`, `get_exercise_history` | query | Dúvida do exercício e carga da última sessão | nenhuma | RF-IA-TREINO-005 |
| `finish_workout_session` | command | Concluir pela conversa | simples quando há séries por fazer | RF-IA-TREINO-007 |
| `discard_workout_session` | command | Descartar pela conversa | simples | RF-IA-TREINO-007 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Começa meu treino" | Começa o próximo treino do plano; o painel aparece; resposta de uma frase. |
| "Fiz 10 com 30" | Registra na série atual; mostra "Série 2 registrada" com "Desfazer". |
| "Fiz 8" | Registra 8 repetições com a carga do painel e diz os dois valores. |
| "Como faz esse?" | Cartão "Guia do exercício" com os passos da biblioteca. |
| "Quanto falta?" | Exercícios e séries que faltam. |
| "Senti uma dor no ombro" | Aviso de parar e procurar profissional; oferece pular ou concluir. |
| "Terminei, salva" | Com séries por fazer, cartão de confirmação; depois, cartão "Treino concluído". |

## O que não é feito pelo assistente

- Controlar o descanso pela conversa.
- Trocar, acrescentar ou reordenar exercícios (a ferramenta não existe no catálogo; `IA-P-24`).
- Recomendar carga, número de séries ou progressão.
- Marcar as opções de atualizar o treino ao concluir.
- Começar uma sessão sem pedido.
