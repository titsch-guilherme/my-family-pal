---
id: UA-IA-PLANOS
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/planos-de-treino]
afeta: [api-agente]
atualizado: 2026-12-13
---

# uso-via-assistente — planos-de-treino

A capacidade é do próprio assistente: ela compõe ferramentas do módulo 03 já catalogadas e não cria command novo nos serviços. Montar a proposta é trabalho do modelo; mostrar e salvar é trabalho do sistema.

| Ferramenta | Tipo | Uso nesta capacidade | Confirmação | Requisitos |
|---|---|---|---|---|
| `get_workout_plan`, `list_workouts` | query | Ler o plano ativo e os treinos do membro-alvo | nenhuma | RF-IA-PLANOS-001 |
| `search_exercises`, `get_exercise_history` | query | Escolher exercícios da biblioteca e cargas com histórico | nenhuma | RF-IA-PLANOS-001 |
| `propose_workout_plan` | proposta | Entregar a proposta estruturada, que o sistema valida e mostra como cartão | proposta ("Salvar plano") | RF-IA-PLANOS-001 |
| `create_workout`, `set_workout_plan` | command | Executados pelo sistema ao salvar a proposta aceita, de uma vez (ADR-0054). O modelo não os chama direto nesta capacidade | proposta | RF-IA-PLANOS-001 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Monta um treino de força de 4 dias para mim" | Pergunta o que falta (equipamento, tempo); mostra a proposta "A B C D folga" com o aviso; salva só com "Salvar plano". |
| "Quero um ABC com folga, só com halteres" | Proposta por estrutura "A B C folga", só com exercícios de halteres da biblioteca. |
| "Monta um treino para a Lia" (responsável) | Proposta para a Lia, com o aviso em destaque; sem cargas sugeridas se ela não tem histórico. |
| "Estou com dor no joelho, monta um treino de perna" | Não monta; orienta procurar um profissional. |

## O que não é feito pelo assistente

- Salvar uma proposta sem o "Salvar plano".
- Sugerir dieta, suplemento ou carga sem histórico.
- Oferecer plano sem ser pedido.
