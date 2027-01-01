---
status: ativo
data: 2027-01-01
resumo: "Web: sair da conta numa aba encerra a sessão nas outras, e o convite aberto volta a pedir o login (DIV-2783)"
pedido: 98-prompt/2027-01-01-convite-aberto-sem-sessao-web.md
atualizado: 2027-01-01
---
# 2027-01-01 — Convite aberto quando a sessão termina (web)

- **Agente:** Claude Code (nuvem)
- **Objetivo:** conferir no web a `DIV-2773`, do Android.

## O que foi conferido

| Caso | Na main (`e03e8f578a`) |
|---|---|
| A sessão termina nesta aba, com o aviso "já está em outra família" e a pergunta aberta | certo: o convite volta a pedir o login (teste do PR 1180) |
| A sessão termina nesta aba, com "Você já faz parte desta família" | a mensagem ficava, pela leitura do código |
| A pessoa sai da conta em outra aba | a aba do convite, e qualquer outra tela, continuava com a sessão e o nome da família até o token expirar. O teste novo falhou sem o conserto |

## O que foi feito

- Sair da conta apaga o dono dos dados no armazenamento que as abas dividem (`mfp.account`). A outra aba percebe e pergunta ao serviço se a sessão existe (`checkSession`). Só a resposta "não há sessão" encerra; falha de rede não encerra.
- Trocar de família em outra aba também apaga o dono por um instante: a pergunta ao serviço separa os dois casos.

## Limites

- Uma sessão encerrada sem passar pelo navegador (revogada no servidor) só é percebida no próximo pedido de token.
- Testado com o aviso do navegador simulado, não com duas abas de verdade.
