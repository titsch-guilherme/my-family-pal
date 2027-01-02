---
status: ativo
data: 2027-01-01
resumo: "O que a pessoa confirma no cartão volta ao modelo com a ferramenta que fez (DIV-2835), e mudar não cria de novo (DIV-2836)"
pedido: 98-prompt/2027-01-01-cartao-com-ferramenta.md
---

# 2027-01-01: "você salvou o plano?" e o alimento criado de novo

- **Medida (`da59c24960`, modelo real):** nada gravado a mais, mas ele negava o que a pessoa tinha confirmado no cartão: plano 3 de 3, café 2 de 2, receita apagada 7 de 7.
- **Causa:** só o que é gravado na hora voltava ao modelo com a ferramenta e o resultado. O confirmado no cartão voltava como texto da própria resposta. Conferido com a conversa real de um plano salvo: o cartão dizia `saved`, e ele negou.
- **Conserto (`DIV-2835`, `transcript.ts` e `send-message.ts`):** o que foi confirmado e feito vai com a ferramenta.
- **Alimento composto (`DIV-2836`, `made-before.ts` e `turn.ts`):** o resultado da criação leva o id, e um pedido que só muda não cria outro com o mesmo nome.
- **Falta:** repetir os itens 03, 11, 14 e 23 depois do deploy. Ficam para outro PR "apaga a receita" que às vezes pede a confirmação por texto e o raciocínio em inglês.
