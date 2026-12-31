---
status: ativo
data: 2026-12-31
resumo: "Rodada r38 do 02 aberta: refeição do cardápio com vários alimentos, busca do Diário no cardápio, ALI-P-77 a 83 e ADR-0096 proposto"
pedido: 98-prompt/2026-12-31-refeicao-com-varios-alimentos.md
atualizado: 2026-12-31
---
# 2026-12-31: refeição do cardápio com vários alimentos (rodada r38 do 02)

- **Leitura do pedido:** "Ver todas" do passo a passo sai e dá lugar à busca do Diário; as 3 sugestões continuam (`ALI-P-79`). Cada refeição aceita de 1 a 10 itens, com ou sem receita.
- **Proposto, à espera do responsável:** `RF-ALI-CARDAPIO-021`, `RN-ALI-CARDAPIO-026` a `-028`, `ALI-P-77` a `-83`, ADR-0096 e os estados novos de `Cardapio` e `AdicionarAlimento`. A aprovação muda a `DEC-2362` (um prato por refeição). Nada foi propagado: `revisao_requisitos.py reabrir` lista 17 itens aprovados que mudaram, e essa troca de status só se faz com o ok dele.
- **Medido no gerador atual, com um teste à parte que não ficou no repositório:** 3 itens por refeição dão de 220% a 264% da meta do dia; com receita flexível e 6 pessoas, o dia passa de 12 ms para 3,8 s; o documento da semana chega a 459 KB com 8 itens por refeição, acima dos 400 KB do banco. O ADR-0096 trata os três.
- **Só depois do ok:** código, na ordem serviço, web e assistente, Android e iPhone.
- **Conferido:** casos de teste do 02 sem incoerência; os dois protótipos sem bloqueio em 73 estados e quatro tamanhos.
