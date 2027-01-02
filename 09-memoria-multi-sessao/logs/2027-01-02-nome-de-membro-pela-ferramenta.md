---
status: ativo
data: 2027-01-02
resumo: "O pedido de um membro para mudar o nome de alguém começa pela ferramenta: é ela que aceita ou recusa, e não o modelo"
pedido: 98-prompt/2027-01-02-nome-de-membro-pela-ferramenta.md
---

# 2027-01-02: nome de membro pela ferramenta

- A trava da recusa por papel (PR 1315) só olhava a primeira resposta. Se o modelo antes dizia que fez, ou se o serviço já tinha avisado que nada foi feito, a recusa seguinte passava. É a explicação que o código permite para o caso da jornada web 04/01; os eventos guardados não mostram o texto, e não dá para ter certeza.
- Para mudar o nome de alguém, o serviço não espera mais a recusa: exige a lista de membros, acha quem a pessoa citou e exige a ferramenta, com o identificador certo. A ferramenta aceita ou recusa.
- Com dúvida sobre quem é, o modelo pergunta. Se ele recusa assim mesmo duas vezes, a pessoa lê o aviso de que não deu certo, e não que ela não pode.
- Quem administra segue como antes.
