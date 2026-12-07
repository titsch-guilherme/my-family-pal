---
id: UA-SAU-TREINO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-07
---

# uso-via-assistente — treinos

Dado de **saúde** e de **menor**: auditoria minimizada (`RN-IA-LIMITES-010`). Ações sobre menor só pelo responsável (`RN-IA-LIMITES-008`); treinos de outro adulto não são lidos nem alterados (`RN-IA-LIMITES-009`), salvo delegação (`SAU-P-02`). Toda ferramenta recebe um **membro-alvo** (padrão: o próprio usuário).

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `list_workouts` | query | Lista os treinos do membro-alvo | próprio; responsável (menor); menor com conta (os próprios) | nenhuma | RF-SAU-TREINO-001, -008 |
| `get_workout` | query | Detalhe de um treino com exercícios | idem | nenhuma | RF-SAU-TREINO-002 |
| `create_workout` | command | Cria treino com exercícios | próprio adulto; responsável (menor) | nenhuma | RF-SAU-TREINO-003, -008 |
| `update_workout` | command | Altera nome, exercícios, séries, cargas | próprio adulto; responsável (menor) | nenhuma | RF-SAU-TREINO-004, -008 |
| `delete_workout` | command | Exclui treino (mantém sessões) | próprio adulto; responsável (menor) | simples | RF-SAU-TREINO-005 |
| `get_workout_schedule` | query | Plano semanal e próximo treino | próprio; responsável; menor com conta (o próprio) | nenhuma | RF-SAU-TREINO-006 |
| `set_workout_schedule` | command | Atribui treinos a dias da semana | próprio adulto; responsável (menor) | nenhuma | RF-SAU-TREINO-006 |
| `log_workout_session` | command | Registra sessão realizada | próprio (inclusive menor com conta); responsável (menor) | nenhuma | RF-SAU-TREINO-007 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Qual meu treino de hoje?" | `get_workout_schedule` e `get_workout`; responde com os exercícios. |
| "Cria o treino B: agachamento 4x8 com 80 kg, leg press 3x12 com 150 kg" | `create_workout`; mostra o cartão do treino. Dado faltando: pergunta. |
| "Coloca 30 minutos de bicicleta no treino do Theo" | Responsável: `update_workout` com membro-alvo Theo. Não responsável: explica. |
| "Fiz o treino A hoje" | `log_workout_session`; confirma a sessão. |
| "Apaga o treino C" | Confirmação simples; `delete_workout`. |
| "Qual o treino da Marina?" | Se Marina é adulta (sem delegação): recusa e explica que só ela vê os próprios treinos. |

## Permissões e limites

- Menor com conta vinculada: só consultas dos próprios treinos e `log_workout_session` [sugestão IDF-P-09].
- Nomes ambíguos: pergunta qual membro.
- O assistente não cria planos de treino por conta própria nem dá recomendação de saúde [sugestão SAU-P-14]; registra o que o usuário define.

## O que não é feito pelo assistente

- Guiar o treino em tempo real nem notificar (fora desta fase).
- Ler ou alterar treinos de outro adulto sem delegação.

## Critérios de aceite

```gherkin
Cenário: Responsável em nome do menor
  Dado que o usuário do chat é responsável pelo Theo
  Quando pede "adiciona 30 minutos de bicicleta no treino do Theo"
  Então o assistente chama update_workout com o Theo como alvo

Cenário: Exclusão pede confirmação
  Quando o usuário pede "apaga o treino C"
  Então o assistente mostra "Confirmar" e "Cancelar" antes de delete_workout

Cenário: Treino de outro adulto
  Dado que o usuário do chat é um adulto sem delegação
  Quando pede "mostra o treino da Marina"
  Então o assistente recusa e não chama nenhuma ferramenta
```
