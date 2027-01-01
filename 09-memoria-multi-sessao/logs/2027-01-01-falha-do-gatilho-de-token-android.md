---
status: ativo
data: 2027-01-01
resumo: "No Android, a falha do gatilho de token do serviço não tira mais a pessoa da conta (DIV-2785)"
pedido: 98-prompt/2027-01-01-falha-do-gatilho-de-token-android.md
---

# 2027-01-01: falha do gatilho de token no Android

- Ao renovar, todo 400 ou 401 do Cognito encerrava a sessão, menos "muitos pedidos". A falha do gatilho de token também chega como 400.
- Agora só encerra a resposta que fala do token, ou a recusa de propósito do gatilho (acesso desligado no ambiente, e-mail não convidado). Conta bloqueada segue no caminho dela.
- A documentação do Cognito não diz com que `error` o `/oauth2/token` responde quando o gatilho falha. O app olha o texto antes do código. **Não foi provado contra o Cognito de verdade:** para isso o gatilho de `dev` teria de falhar.
- Resposta 400 que o app não conhece mantém a sessão. A pessoa continua podendo sair pela conta.
- O iPhone fica com a thread dele.
