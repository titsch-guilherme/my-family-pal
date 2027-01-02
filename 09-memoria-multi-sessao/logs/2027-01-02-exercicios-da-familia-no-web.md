---
status: ativo
data: 2027-01-02
resumo: "No site, o plano não pede de novo os exercícios da família já lidos (DIV-2934)"
pedido: 98-prompt/2027-01-02-exercicios-da-familia-no-web.md
---

# 2027-01-02: os exercícios da família guardados, no web

- **O que muda:** um `GetExercise` por exercício da família na primeira leitura do plano, e nenhum nas seguintes, por até 5 minutos.
- **Ganho:** menos pedidos a cada volta ao plano. A primeira abertura continua igual à do PR 1277.
- **Limite:** músculos mudados por outra pessoa aparecem no resumo em até 5 minutos, ou ao recarregar a página.
- **Da revisão do PR 1298:** o que fica guardado mora no cache de leituras do site, com chave fora das do módulo. Assim ele sai quando o assistente muda algo (o assistente marca todas as leituras como velhas) e fica quando um comando do próprio Treino relê a tela. Um salvamento que falha tira o exercício do que está guardado.
