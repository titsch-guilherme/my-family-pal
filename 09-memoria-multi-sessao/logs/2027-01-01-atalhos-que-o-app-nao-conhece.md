---
status: ativo
data: 2027-01-01
resumo: "Salvar atalhos ou ordem no Android ou no iPhone não tira mais Tarefas e Calendário"
pedido: 98-prompt/2027-01-01-atalhos-que-o-app-nao-conhece.md
---

# 2027-01-01: destinos que o app do celular não conhece

- Os dois apps nativos descartam os destinos que não conhecem antes de salvar, e o serviço trocava a lista inteira (`DIV-1269`). O mesmo valia para a ordem da navegação, que perdia o lugar dos dois destinos.
- O conserto é no serviço (`DEC-1268`, a revisar), então vale para os apps já instalados. O celular é reconhecido pelo `client_id` do token: Android e iPhone têm cada um o seu no Cognito. O assistente usa o token de quem conversa, e por isso é reconhecido pelo `x-conversation-id`.
- Quando um app nativo ganhar o módulo 08, `NOT_ON_PHONES` em `preferences.ts` muda junto. As versões antigas dele continuam sem conhecer os destinos: o app novo vai precisar dizer que os conhece.
