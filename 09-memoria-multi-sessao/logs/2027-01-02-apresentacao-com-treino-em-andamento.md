---
status: ativo
data: 2027-01-02
resumo: "O site não abre mais \"Conheça o app\" por cima de um treino em andamento fora do plano (DIV-2962)"
pedido: 98-prompt/2027-01-02-apresentacao-com-treino-em-andamento.md
---

# 2027-01-02: a apresentação espera qualquer treino em andamento

- O resumo da Saúde (`GetHomeHealthSummary`) só diz `in_progress` para o treino do plano de hoje, e é o certo para o cartão "Treino de hoje". Para a apresentação, o Início pergunta pela sessão aberta (`GetActiveWorkoutSession`).
- A consulta lê a tabela de escrita da Saúde. Por isso só sai enquanto há algo da apresentação para mostrar naquele navegador: uma vez, e quando houver novidade.
- Para o dependente com conta, o Início dizia sempre que não havia treino. Agora pergunta também.
- No Android e no iPhone a apresentação ainda não foi implementada: só os textos existem.
