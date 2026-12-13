---
id: UA-IA-CARDAPIO
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/cardapio-por-pedido]
afeta: [api-agente]
atualizado: 2026-12-13
---

# uso-via-assistente — cardapio-por-pedido

Capacidade só de conversa: não tem tela própria. Usa ferramentas do módulo 02 já catalogadas.

| Ferramenta | Tipo | Uso nesta capacidade | Confirmação | Requisitos |
|---|---|---|---|---|
| `search_foods`, `search_recipes` | query | Achar a categoria, o alimento ou a receita citados no pedido | nenhuma | RF-IA-CARDAPIO-001 |
| `get_weekly_menu` | query | Saber se a semana já tem cardápio | nenhuma | RF-IA-CARDAPIO-001 |
| `generate_weekly_menu` | command | Gerar com `options.constraints` | nenhuma se a semana não tem cardápio; simples se substitui um existente | RF-IA-CARDAPIO-001 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Monta o cardápio da semana que vem sem peixe" | `generate_weekly_menu` com `exclude_category`; cartão do rascunho com "Revisar". |
| "Quarta à noite quero sopa de legumes" | `pin_recipe` com a receita da família; se não existe, avisa e pergunta. |
| "Um jantar mais leve na quarta" | Explica que não sabe aplicar "mais leve"; oferece limitar tempo, excluir ingrediente ou fixar uma receita. |

## O que não é feito pelo assistente

- Escolher receitas ou porções (ADR-0050).
- Criar receita para caber num pedido.
- Desligar a dieta ou a alergia de alguém para uma geração.
