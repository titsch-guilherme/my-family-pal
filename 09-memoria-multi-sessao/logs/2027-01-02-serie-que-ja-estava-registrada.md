---
status: ativo
data: 2027-01-02
resumo: "O assistente não chama de registrada a série que não está, e a resposta que só cita a série anterior não termina em erro"
pedido: 98-prompt/2027-01-02-serie-que-ja-estava-registrada.md
---

# 2027-01-02: série que já estava registrada

- "Foi outra série" não grava de novo, mas a ferramenta respondia só "já foi feito", e o modelo entendeu que era a segunda. Com o treino na tela, ela agora diz qual é a última série registrada e que a seguinte não está.
- "A série que registrei foi a 1" só diz qual foi. Não conta como mudança dita sem ser feita, desde que o número dito seja o de uma série gravada no painel. "Aqui está o treino que criei" continua a contar.
- Um raciocínio longo não solta mais a resposta curta que vem depois dele antes de ela ser conferida: era assim que a pessoa lia a resposta e depois o aviso de erro.
