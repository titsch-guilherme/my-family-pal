---
status: ativo
data: 2027-01-02
resumo: "No modo treino, o web manda setDone: se a série mostrada no painel já foi feita"
pedido: 98-prompt/2027-01-02-serie-feita-web.md
---

# 2027-01-02: a série feita, no web

- Com todas as séries do exercício feitas, o painel continua na última. O serviço deduzia que ela estava feita pela falta de carga e repetições sugeridas, mas o web manda os valores que estão na tela mesmo assim. Agora ele manda `setDone` (DEC-2952).
- O contrato recusa campo desconhecido: o web só pode mandar o campo depois de o serviço que o aceita (PR 1307) estar no ar.
