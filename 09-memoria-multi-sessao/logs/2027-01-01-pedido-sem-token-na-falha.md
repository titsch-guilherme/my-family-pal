---
status: ativo
data: 2027-01-01
resumo: "Web: sem conseguir renovar a sessão agora, o pedido conta como falha de rede e não sai sem token (DIV-2786)"
pedido: 98-prompt/2027-01-01-pedido-sem-token-na-falha.md
atualizado: 2027-01-01
---
# 2027-01-01 — Pedido sem token durante uma falha passageira do login

- **Agente:** Claude Code (nuvem)
- **Objetivo:** fechar o achado 1 da revisão do PR 1196.

## O que foi feito

- `getAccessToken` recusa com `not-renewed` quando a pessoa continua na conta mas a renovação falhou. `null` segue querendo dizer "sem sessão".
- O cliente HTTP trata essa recusa como `network` e não envia o pedido. As leituras se repetem pela regra do app.
- As duas rotas públicas do serviço (`GetFeatureFlags` e `GetInvitePreview`) não dependem da renovação. O convite passou a sair sem token: antes ele pedia o token e, com este conserto, deixaria de abrir. O serviço não usa a conta nele.

## No Chromium, com o treino sem conexão (achado 1 da revisão do PR 1200)

A conexão volta com o token vencido e a renovação em 503, com o build de produção e a API simulada.

| | Antes | Agora |
|---|---|---|
| Rascunho com a série pendente | sai sem token, recebe 401 e conta como recusa | não sai enquanto a renovação falha |
| Depois que a renovação volta | nada mais o envia | 1 rascunho, com a série no serviço, na próxima tentativa (até 60 s) |

Os casos de séries, salvar, tudo sem conexão e resposta perdida deram o mesmo resultado do PR 1200.

## Cuidado

- Página tomada por outra conta (`withholdTokens`, `DIV-2500`) e sessão que se renova como outra pessoa continuam em `null`. Se contassem como falha de rede, um pedido da pessoa anterior poderia ser repetido e sair como a nova.
