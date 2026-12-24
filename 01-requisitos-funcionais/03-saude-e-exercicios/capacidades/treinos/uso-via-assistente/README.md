---
id: UA-SAU-TREINO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-19
---

# uso-via-assistente — treinos

Dado de **saúde** e de **dependente**: auditoria minimizada (`RN-IA-LIMITES-010`). Ações sobre dependente só pelo responsável (`RN-IA-LIMITES-008`); entre adultos não há restrição: o assistente lê e altera treinos de outro adulto com as permissões de quem pede (decidido em 2026-12-07, PQ-028 e PQ-144). Toda ferramenta recebe um **membro-alvo** (padrão: o próprio usuário).

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `list_workouts` | query | Lista os treinos do membro-alvo | qualquer adulto (inclusive sobre outro adulto); responsável (dependente); dependente com conta (os próprios) | nenhuma | RF-SAU-TREINO-001, -008 |
| `get_workout` | query | Detalhe de um treino com exercícios | idem | nenhuma | RF-SAU-TREINO-002 |
| `create_workout` | command | Cria treino com exercícios | qualquer adulto (inclusive sobre outro adulto); responsável (dependente) | nenhuma | RF-SAU-TREINO-003, -008 |
| `update_workout` | command | Altera nome, exercícios, séries e alvos por série, ordem, supersets, trocas, descanso | qualquer adulto (inclusive sobre outro adulto); responsável (dependente) | nenhuma | RF-SAU-TREINO-004, -008, -011 a -015 |
| `delete_workout` | command | Exclui treino (mantém sessões) | qualquer adulto (inclusive sobre outro adulto); responsável (dependente) | simples | RF-SAU-TREINO-005 |
| `log_workout_session` | command | Registra sessão realizada, com data, hora e duração, sem séries (registro rápido, `RN-SAU-TREINO-006`) | qualquer adulto (inclusive sobre outro adulto); dependente com conta (o próprio); responsável (dependente) | nenhuma | RF-SAU-TREINO-007 |
| `get_workout_plan` | query | Plano ativo do membro-alvo: modelo (semanal ou por estrutura), ciclo ou dias da semana com folgas, e próximo treino | qualquer adulto (inclusive sobre outro adulto); responsável; dependente com conta (o próprio) | nenhuma | RF-SAU-TREINO-006, RF-SAU-TREINO-010 |
| `set_workout_plan` | command | Cria ou altera o plano (nome, modelo, posições do ciclo com treinos e folgas, ou treino por dia da semana) | qualquer adulto (inclusive sobre outro adulto); responsável (dependente); dependente com conta (o próprio) | nenhuma | RF-SAU-TREINO-006, RF-SAU-TREINO-010 |
| `copy_workout` | command | Copia um treino ou o plano para outro membro | quem pode alterar o destino (`RN-SAU-TREINO-016`) | simples | RF-SAU-TREINO-016 |
| `remove_workout_from_plan` | command | Tira um treino do plano de treino; ele vira treino livre (`RN-SAU-TREINO-018`) | qualquer adulto (inclusive sobre outro adulto); responsável (dependente); dependente com conta (o próprio) | simples | RF-SAU-TREINO-017 |
| `list_workout_plans` | query | Plano ativo, planos guardados da família e treinos livres do membro-alvo | quem vê os treinos do dono (`RN-SAU-TREINO-002`) | nenhuma | RF-SAU-TREINO-018 |
| `archive_workout_plan` | command | Guarda o plano ativo; os treinos viram livres | qualquer adulto (inclusive sobre outro adulto); responsável (dependente); dependente com conta (o próprio) | simples | RF-SAU-TREINO-018 |
| `choose_workout_plan` | command | Reativa um plano guardado próprio ou copia o de outro membro como plano ativo | quem pode alterar o membro-alvo | simples | RF-SAU-TREINO-018 |
| `delete_workout_plan` | command | Exclui um plano guardado; os treinos ficam livres | quem pode alterar o dono do plano | simples | RF-SAU-TREINO-018 |
| `get_training_defaults` | query | Padrões de séries, repetições, tempo e descanso do membro-alvo | quem vê os treinos do membro (`RN-SAU-TREINO-002`) | nenhuma | RF-SAU-TREINO-019 |
| `set_training_defaults` | command | Muda os padrões de séries, repetições, tempo e descanso do membro-alvo | o próprio adulto; responsável (dependente) | nenhuma | RF-SAU-TREINO-019 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Qual meu treino de hoje?" | `get_workout_plan` e `get_workout`; responde com os exercícios. |
| "Cria o treino B: agachamento 4x8 com 80 kg, leg press 3x12 com 150 kg" | `create_workout`; mostra o cartão do treino. Dado faltando: pergunta. |
| "Coloca 30 minutos de bicicleta no treino do Theo" | Responsável: `update_workout` com membro-alvo Theo. Não responsável: explica. |
| "Fiz o treino A hoje" | `log_workout_session`; confirma a sessão. |
| "Apaga o treino C" | Confirmação simples; `delete_workout`. |
| "Qual o treino da Marina?" | Se Marina é adulta: `list_workouts(member=Marina)` e mostra os treinos. |
| "Qual é o próximo dia do meu plano?" | `get_workout_plan`; responde "Dia 3 — Pernas 1, 9 exercícios, cerca de 1 h". |
| "No treino de puxar, faz a rosca e o tríceps em superset" | `update_workout` com o grupo; mostra o cartão do treino. |
| "Troca a remada com barra por remada com halter" | `search_exercises` e `update_workout`; se houver mais de uma opção, pergunta qual. |
| "Copia meu plano para a Marina" | Confirmação simples ("A cópia é independente"); `copy_workout`. |
| "Fiz o treino de pernas ontem às 7" | `log_workout_session` com a data de ontem às 07:00 e a duração estimada; confirma. |
| "Tira o Pernas 2 do meu plano" | Confirmação simples; `remove_workout_from_plan`; diz que o treino ficou em Treinos livres. |
| "Volta para o plano Força em 5 dias" | `list_workout_plans` e, com confirmação, `choose_workout_plan`. |
| "Quero que exercício novo venha com 4 séries de 10" | `set_training_defaults`; diz que os treinos de hoje não mudam. |

## Permissões e limites

- Dependente com conta vinculada: as ferramentas de treino só sobre os próprios treinos, inclusive criar e alterar, e `log_workout_session` (decidido em 2026-12-07, PQ-026; revisto em 2026-12-08).
- Nomes ambíguos: pergunta qual membro.
- O assistente não cria planos de treino por conta própria nem dá recomendação de saúde (decidido em 2026-12-09, SAU-P-14); registra o que o usuário define.

## O que não é feito pelo assistente

- Conduzir o timer de descanso ou a tela de execução: a execução guiada é da tela; o assistente pode registrar séries na sessão em andamento (`execucao-de-treino`, uso via assistente).
- Ler ou alterar treinos de um dependente sem ser responsável.

## Critérios de aceite

```gherkin
Cenário: Responsável em nome do dependente
  Dado que o usuário do chat é responsável pelo Theo
  Quando pede "adiciona 30 minutos de bicicleta no treino do Theo"
  Então o assistente chama update_workout com o Theo como alvo

Cenário: Exclusão pede confirmação
  Quando o usuário pede "apaga o treino C"
  Então o assistente mostra "Confirmar" e "Cancelar" antes de delete_workout

Cenário: Copiar plano pede confirmação
  Quando o usuário pede "copia meu plano para a Marina"
  Então o assistente mostra "Confirmar" e "Cancelar" antes de copy_workout

Cenário: Treino de outro adulto
  Dado que o usuário do chat é um adulto e Marina também
  Quando pede "mostra o treino da Marina"
  Então o assistente chama list_workouts com a Marina como alvo e mostra os treinos
```
