---
id: UA-ALI-CARDAPIO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-31
---

# uso-via-assistente — cardapio-semanal

**Adiado em 2026-12-12** (revisão r02 do módulo 02). O ADR-0024 (provedor de LLM) foi rejeitado com o pedido "adiar, remover usecases e requisitos que precisem de LLM" e segue adiado (`ADI-001`). Sem o modelo de linguagem não há assistente, então esta capacidade **não tem ferramentas do assistente** na primeira implementação: tudo é feito pelas telas do app.

As ferramentas, os exemplos de pedido e os cenários que estavam aqui continuam no histórico do git (versão de 2026-12-12 da branch `claude/project-thread-18g3yx`, antes da rodada r03) e voltam a ser escritos quando o módulo `04-assistente-ia` for desenvolvido. As regras de permissão das telas valem igual para o assistente quando ele existir.

## Proposta de 2026-12-27

As ferramentas do cardápio já existem no catálogo do módulo 04, geradas dos contratos; esta proposta só acrescenta campos a elas.

| Requisito | Pelo assistente |
|---|---|
| RF-ALI-CARDAPIO-015 | "Aumenta o arroz da Marina no almoço de sábado para 80 g": a ferramenta de ajustar refeição (`update_menu_meal`) recebe a quantidade do ingrediente e a resposta diz como ficaram as calorias do dia dela. A barra é só da tela. |
| RF-ALI-CARDAPIO-016 | O passo a passo é só da tela: a conversa já é um passo a passo. "Quero panqueca na segunda e o resto você escolhe" usa a ferramenta de gerar (`generate_weekly_menu`) com as escolhas da pessoa, e o app completa o resto. |
| RF-ALI-CARDAPIO-017 | Nada a pedir: a regra vale para todo cardápio gerado, também pelo assistente. |
| RF-ALI-CARDAPIO-018 | Nada a pedir: a animação é só da tela. A conversa segue com o andamento que o assistente já mostra. |
| RF-ALI-CARDAPIO-019 | "Limpa o sábado do cardápio": uma ferramenta nova (`clear_menu_day`), que diz o dia e quantas refeições saem e pede a confirmação antes. |
| RF-ALI-CARDAPIO-020 | "Descarta o cardápio desta semana": uma ferramenta nova (`discard_weekly_menu`), sempre com confirmação, porque não dá para desfazer. |

## Proposta de 2026-12-31

| Requisito | Pelo assistente |
|---|---|
| RF-ALI-CARDAPIO-021 | "No almoço de sábado põe arroz, feijão e frango grelhado": o assistente procura cada item (`search_foods`, `search_recipes`) e usa `update_menu_meal` com a lista de itens. "Tira o arroz do almoço de sábado" e "junta uma salada" usam a mesma ferramenta, que recebe a refeição como ela deve ficar. `generate_weekly_menu` aceita a lista de itens nas escolhas da pessoa. O cartão de confirmação mostra todos os itens e o aviso de restrição de quem come. `log_planned_meal` registra a refeição inteira, ou só os itens que a pessoa disser. Nenhuma ferramenta nova. |
