---
id: FL-IA-CARDAPIO
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/cardapio-por-pedido]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# fluxos — cardapio-por-pedido

### FL-IA-CARDAPIO-01 — Cardápio com pedidos

- Ator principal: membro adulto.
- Requisitos: RF-IA-CARDAPIO-001.

**Caminho feliz**
1. A pessoa pede o cardápio com condições.
2. O assistente identifica a semana e traduz as condições em pedidos estruturados; busca a categoria, o alimento ou a receita citados (`search_foods`, `search_recipes`).
3. Se a semana já tem cardápio, pede confirmação simples (`FL-IA-LIMITES-01`).
4. Chama `generate_weekly_menu` com os pedidos.
5. Mostra o cartão do cardápio em rascunho, com os pedidos aplicados, os avisos e o botão "Revisar".

**Alternativos**
- A1: receita pedida não existe: avisa e pergunta se gera sem ela.
- A2: condição que não cabe nos tipos aceitos: explica e oferece os tipos que existem; gera com as demais se a pessoa quiser.
