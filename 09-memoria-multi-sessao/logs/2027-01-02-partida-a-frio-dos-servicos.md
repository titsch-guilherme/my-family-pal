---
status: ativo
data: 2027-01-02
resumo: "Saúde e identidade preparam as rotas na partida da Lambda, e não no primeiro pedido (DIV-2930)"
pedido: 98-prompt/2027-01-02-partida-a-frio-dos-servicos.md
---

# 2027-01-02: a partida a frio dos serviços da tela de treino

- **Causa (`DIV-2930`):** o Fastify compila rotas e schemas no primeiro pedido, que roda com a CPU de 512 MB. Na partida a CPU é maior.
- **Conserto:** `await app.ready()` depois do `awsLambdaFastify`, que decora o pedido e por isso vem antes.
- **A conferir depois do merge:** em dev, a mediana da duração do primeiro pedido (antes: saúde 910 ms, identidade 536 ms) e a da partida (1.028 e 883 ms). O ganho em Lambda ainda é dedução.
- **Não mudado:** `--enable-source-maps` custa cerca de 120 ms de partida no teste local e deixa os erros legíveis. Mais memória ou instância sempre ligada têm custo mensal: escolha do responsável.
