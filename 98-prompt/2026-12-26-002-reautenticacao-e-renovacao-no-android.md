# 2026-12-26 — Reautenticação e renovação do token no Android (DIV-2140, DIV-2142)

Pedidos do coordenador (05:01 e 05:02 UTC), resumidos:

> Corrija um defeito que a revisão do PR 806 (iPhone) achou e que também aparece no Android, em FamilyViewModels.kt:605. Use a DIV-2140, com teste, num PR pequeno a partir da main. A reautenticação antes de excluir a conta chama signIn() em vez de reautenticar a conta atual. Confira também uma dúvida, não reproduzida: reautenticar com outra conta Google e repetir "Excluir conta" excluiria essa outra conta.

> Use a DIV-2142. Em TokenEndpoint.kt:44, 429 e 5xx na renovação do token contam como recusa e terminam a sessão, o que pode apagar o treino em andamento. Só a recusa real deve encerrar. Corrija com teste, no mesmo PR pequeno.
