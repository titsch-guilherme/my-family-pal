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

## Cuidado

- Página tomada por outra conta (`withholdTokens`, `DIV-2500`) e sessão que se renova como outra pessoa continuam em `null`. Se contassem como falha de rede, um pedido da pessoa anterior poderia ser repetido e sair como a nova.
