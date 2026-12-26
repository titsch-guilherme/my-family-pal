---
status: ativo
data: 2026-12-25
pedido: 98-prompt/2026-12-25-003-fechar-a-alimentacao.md
atualizado: 2026-12-25
resumo: Frente 4 do fechamento da alimentação, os RFs novos no Android, um PR por vez depois da lista de compras (PR 702)
---
# 2026-12-25: RFs novos da alimentação no Android

Frente 4 do pedido de fechar a alimentação (`98-prompt/2026-12-25-003-fechar-a-alimentacao.md`). Faixa 1970 a 1979 para DEC, DIV e PQ.

## Guia do Cardápio e cópia da lista de compras

- Guia do Cardápio (RF-ALI-CARDAPIO-013): testes dos cenários C03 e C05, que não tinham, e o visual do `MfpSetupGuide` igual ao protótipo. As 6 capturas foram de 68% a 90% para 95,4% a 97,7%.
- O Cardápio e o "Hoje" releem a semana quando voltam à frente: o guia contava os passos só uma vez (C03). O mesmo conserto faz a meta mudada em outra tela aparecer; o teste disso (RF-ALI-MACRO-004) vai no PR da Meta, com as capturas dela.
- Quem saiu da família não vê mais a lista de compras dela: quando o serviço responde `family-not-found`, a cópia guardada no aparelho é apagada (achado 2 da revisão do PR 702, RF-ALI-COMPRAS-001).
- Ao sair da conta, as versões gravadas em memória (ADR-0078) são apagadas. Teste novo: o detalhe de um item excluído não é relido.
- Na moldura das capturas do Cardápio, o Diário é a primeira seção, na ordem do app (DEC-526).
- Fica para o PR das receitas do app: a lista de receitas que lê todas as páginas (RF-ALI-RECEITA-001, achado da revisão do PR 705). As capturas de `receitas-lista` só voltam a 95% com o filtro "Do app" (DEC-1961).
