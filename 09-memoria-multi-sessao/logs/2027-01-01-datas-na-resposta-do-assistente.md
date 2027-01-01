---
status: ativo
data: 2027-01-01
resumo: "O assistente escreve as datas como se fala, não como 2027-01-04 (DIV-2776)"
pedido: 98-prompt/2027-01-01-datas-na-resposta-do-assistente.md
---

# 2027-01-01: datas na resposta do assistente

- Conferência do PR 1189 em `dev` (`6756265a34`), pela tela real do Android: numa família sem receitas, o assistente disse que não gerou o cardápio porque faltam receitas; num peso com a data de amanhã, disse que o app não aceita data futura. Os dois casos da `DIV-2774` passaram.
- Nas duas conversas ele escreveu a data crua, "2027-01-04". A instrução de idioma passa a pedir a data como se fala, nos dois idiomas.
- Versão do prompt: `2027-01-01.27`.
- **Falta:** conferir à mão em `dev`, depois do deploy, com os mesmos dois pedidos.
