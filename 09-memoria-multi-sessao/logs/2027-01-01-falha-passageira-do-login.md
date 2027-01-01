---
status: ativo
data: 2027-01-01
resumo: "Serviço de identidade e web: só a recusa do Cognito encerra a sessão; falha passageira mantém o cookie e a pessoa na conta (DIV-2784)"
pedido: 98-prompt/2027-01-01-falha-passageira-do-login.md
atualizado: 2027-01-01
---
# 2027-01-01 — Falha passageira do login não encerra a sessão

- **Agente:** Claude Code (nuvem)
- **Objetivo:** corrigir o defeito do `refresh` do token handler achado na revisão do PR 1190.

## O que foi confirmado

Seis falhas que passam (limite de pedidos, erro interno, resposta sem corpo, sem rede, gatilho que não respondeu, gatilho que falhou) davam 401 e apagavam o cookie. Os seis testes falharam antes do conserto.

## Quem trata a resposta nova (503)

| Cliente | Antes | Agora |
|---|---|---|
| Web | 503 ou rede encerrava a sessão da aba | a pessoa continua na conta e o próximo pedido tenta de novo |
| Web já publicado, com o serviço novo | — | 503 encerra só aquela aba, como qualquer erro; o cookie fica e recarregar resolve. Não há ordem de deploy |
| Android e iPhone | não usam a rota: falam com o Cognito | sem mudança; sobra o caso da `DIV-2785` |

## Cuidados

- O gatilho de token recusa de propósito com as próprias mensagens (entrada desligada, não convidado), e isso precisa continuar encerrando a sessão. Mensagem de recusa nova em `triggers.ts` tem de entrar em `isRefused` e no teste, senão vira "tente de novo".
- As chaves de entrada do gatilho contam como desligadas quando não podem ser lidas. Essa falha ainda sai como recusa.
- O serviço passou a registrar o nome da falha (`session not renewed now`), sem a mensagem, que pode ter dado da pessoa.
