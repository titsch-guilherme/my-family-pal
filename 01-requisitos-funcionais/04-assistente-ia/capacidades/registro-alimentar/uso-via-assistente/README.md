---
id: UA-IA-REGISTRO
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/registro-alimentar]
afeta: [api-agente]
atualizado: 2026-12-24
---

# uso-via-assistente — registro-alimentar

Esta capacidade é do próprio assistente e não cria command novo nos serviços.

| Ferramenta | Tipo | Uso nesta capacidade | Confirmação | Requisitos |
|---|---|---|---|---|
| `search_foods`, `search_recipes`, `get_food` | query | Achar cada item no catálogo e as medidas dele | nenhuma | RF-IA-REGISTRO-001 |
| `get_dietary_restrictions` | query | Avisos de restrição do membro-alvo | nenhuma | RF-IA-REGISTRO-001 |
| `propose_meal_log` | proposta | Entregar os itens, as medidas e as quantidades; o sistema calcula os valores e mostra o cartão | proposta ("Registrar") | RF-IA-REGISTRO-001 |
| `log_food` | command | Executado pelo sistema ao registrar a proposta, um só, com todos os itens (ADR-0054) | proposta | RF-IA-REGISTRO-001 |
| `log_planned_meal` | command | "Comi o planejado": registro direto, com "Desfazer" | nenhuma | RF-IA-REGISTRO-001 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Almocei 150 g de arroz, uma concha de feijão e um filé de frango" | Cartão de proposta com os três itens; registra só com "Registrar". |
| "Comi uma banana" | Proposta com 1 unidade, marcada como medida padrão. |
| "Comi um iogurte" (vários no catálogo) | Pergunta qual, com botões. |
| "Jantei o que estava no cardápio" | `log_planned_meal`, com cartão de resultado e "Desfazer". |

## O que não é feito pelo assistente

- Estimar calorias ou macros de um item que não está no catálogo.
- Registrar a partir de foto do prato (backlog).
- Registrar em dia futuro.
