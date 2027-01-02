---
status: ativo
data: 2027-01-02
resumo: "No site, o plano não pede de novo os exercícios da família já lidos (DIV-2934)"
pedido: 98-prompt/2027-01-02-exercicios-da-familia-no-web.md
---

# 2027-01-02: os exercícios da família guardados, no web

- **O que muda:** um `GetExercise` por exercício da família na primeira leitura do plano, e nenhum nas seguintes, enquanto a página está aberta.
- **Ganho:** menos pedidos a cada volta ao plano. A primeira abertura continua igual à do PR 1277.
- **Limite:** músculos mudados por outra pessoa aparecem no resumo só ao recarregar a página.
