---
status: ativo
data: 2026-12-26
resumo: "Android: excluir a conta reautentica a conta atual, e 429 ou 5xx na renovação não encerra a sessão (DIV-2140, DIV-2142)"
pedido: 98-prompt/2026-12-26-002-reautenticacao-e-renovacao-no-android.md
atualizado: 2026-12-26
---
# 2026-12-26: Reautenticação e renovação do token no Android (DIV-2140, DIV-2142)

- A dúvida da revisão do PR 806 se confirmou em teste: reautenticar com outra conta trocava a sessão. O serviço exclui a conta do token, então repetir "Excluir conta" excluiria a outra conta. Agora o app recusa os tokens de outra conta e mantém a sessão.
- A conta é a mesma quando o `mfp:uid` ou o `sub` coincide, porque um token antigo pode não ter o `mfp:uid`.
- Na renovação, só 400 e 401 são recusa. No `InitiateAuth`, o limite de pedidos também vem como 400, com `TooManyRequestsException`.
- Não provado: a troca com duas contas Google reais, no aparelho.
- Portão: só falta a jornada Maestro do 01 no Android, na rodada da MMB.
- Pendente: a mesma troca de conta no iPhone (`Cognito.swift`, `authorize`).
