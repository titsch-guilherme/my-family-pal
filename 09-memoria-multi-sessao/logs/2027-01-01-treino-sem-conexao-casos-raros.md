---
status: ativo
data: 2027-01-01
resumo: "Web: séries recusadas fora da tela passam a ser avisadas, e o treino salvo não é reenviado depois da troca de família (DIV-2788); o envio atrasado só acrescenta séries ao que outra aba gravou (DIV-2789)"
pedido: 98-prompt/2027-01-01-treino-sem-conexao-casos-raros.md
atualizado: 2027-01-01
---
# 2027-01-01 — Casos raros do treino sem conexão no web

- **Agente:** Claude Code (nuvem)
- **Objetivo:** fechar os achados 2, 3 e 4 da revisão do PR 1200.

## O que foi feito

- Recusa na volta sem tela de treino aberta: o caso de uso guarda só de quem foi, e a próxima tela de treino avisa uma vez. Sai com a família (`onFamilyForgotten`).
- `finish` lê a visita antes do primeiro envio.
- Duas abas ou dois aparelhos (`DEC-2800`, `session-merge.ts`): se o serviço tem um estado que não saiu desta página, o envio atrasado leva a sessão de lá mais as séries feitas aqui. Se tem um estado desta página, como depois de uma resposta perdida, leva a daqui inteira, com notas e tudo.

## No Chromium, com o build de produção e a API simulada

Aba A com 1 série sem conexão, aba B registra 3: o serviço ficava com 1 quando a A voltava; agora fica com 4. Os casos do PR 1200 e os da revisão dele deram o resultado esperado.

## Limites

- As notas, o descanso e a ordem mudados sem conexão cedem ao que a outra aba deixou.
- O treino salvo sem conexão relê a sessão antes de ir, mas o `Finish` não leva revisão: se a outra aba gravar entre a leitura e o envio, vale o daqui. Fechar isso muda o contrato (`DIV-2800`).
- Uma série cuja resposta se perdeu e que a outra aba apagou volta: o web não sabe que o serviço a teve.
- Se o treino recusado já acabou em outro aparelho, nenhuma tela de execução abre, e o aviso só aparece no treino seguinte da pessoa.
