---
status: ativo
data: 2027-01-01
resumo: "O assistente gera e repete o cardápio por qualquer dia da semana (DIV-2779)"
pedido: 98-prompt/2027-01-01-gerar-e-repetir-o-cardapio-por-qualquer-dia.md
---

# 2027-01-01: gerar e repetir o cardápio por qualquer dia da semana

- Mesma causa da `DIV-2777`, agora nas ferramentas que gravam. O dia vira a segunda-feira da semana dele antes da leitura, do cartão e do comando: os três falam da mesma semana.
- `duplicate_weekly_menu` tinha o mesmo defeito e entrou junto.
- O que protege a pessoa não muda: a semana que passou é recusada, e trocar um cardápio que já existe espera o toque.
- Os testes foram vistos falhar sem a correção.
