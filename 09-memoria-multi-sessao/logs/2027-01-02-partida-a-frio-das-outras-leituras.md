---
status: ativo
data: 2027-01-02
resumo: "Alimentação e tarefas também preparam as rotas de leitura na partida da Lambda (DIV-2935)"
pedido: 98-prompt/2027-01-02-partida-a-frio-das-outras-leituras.md
---

# 2027-01-02: a partida a frio das outras leituras

- **Por que valeu:** em dev, a mudança da `DIV-2930` tirou cerca de 460 ms da partida a frio de saúde e 250 ms da de identidade, já descontada a partida mais longa.
- **Feito (`DIV-2935`):** a mesma linha na leitura de alimentação e na de tarefas e calendário.
- **A conferir depois do deploy em dev:** a soma da partida com o primeiro pedido, com cerca de 20 partidas de cada. A estimativa é proporção com saúde, e não medida: cerca de 400 ms a menos em tarefas (512 MB, como saúde) e de 100 a 200 ms na alimentação, que tem 1.024 MB e por isso mais CPU no pedido. A conta com a memória veio da revisão do PR 1300.
- **Não mudado:** notificações, lista de espera, o modelo de serviço (`_template-servico`) e as escritas.
