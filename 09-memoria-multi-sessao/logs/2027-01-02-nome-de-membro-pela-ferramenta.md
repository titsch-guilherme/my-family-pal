---
status: ativo
data: 2027-01-02
resumo: "O pedido de um membro para mudar o nome de alguém começa pela ferramenta: é ela que aceita ou recusa, e não o modelo"
pedido: 98-prompt/2027-01-02-nome-de-membro-pela-ferramenta.md
---

# 2027-01-02: nome de membro pela ferramenta

- No caso da jornada web 04/01, os eventos mostram que a trava (PR 1315) devolveu a recusa e exigiu a lista de membros, e que nenhuma ferramenta rodou. O serviço então mostrou a recusa de antes. Os eventos não dizem se o modelo escreveu de novo em vez de usar a ferramenta, ou se a chamada veio com outro motivo de fim e foi lida como resposta. Os dois casos ficam cobertos, e cada um tem o seu evento (`required_not_used` e `call_at_the_end`).
- A mesma leitura achou outra passagem: depois de o modelo dizer que fez e ser avisado de que nada foi feito, a recusa seguinte não era conferida.
- Para mudar o nome de alguém, o serviço não espera mais a recusa: exige a lista de membros, acha quem a pessoa citou e exige a ferramenta, com o identificador certo. A ferramenta aceita ou recusa.
- Com dúvida sobre quem é, o modelo pergunta. Se ele recusa assim mesmo duas vezes, a pessoa lê o aviso de que não deu certo, e não que ela não pode.
- Quem administra segue como antes.
