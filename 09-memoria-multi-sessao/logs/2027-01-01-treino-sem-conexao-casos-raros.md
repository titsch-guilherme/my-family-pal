---
status: ativo
data: 2027-01-01
resumo: "Web: séries recusadas fora da tela passam a ser avisadas, e o treino salvo não é reenviado depois da troca de família (DIV-2788); regra para duas abas em aberto (DIV-2789)"
pedido: 98-prompt/2027-01-01-treino-sem-conexao-casos-raros.md
atualizado: 2027-01-01
---
# 2027-01-01 — Casos raros do treino sem conexão no web

- **Agente:** Claude Code (nuvem)
- **Objetivo:** fechar os achados 2, 3 e 4 da revisão do PR 1200.

## O que foi feito

- Recusa na volta sem tela de treino aberta: o caso de uso guarda só de quem foi, e a próxima tela de treino avisa uma vez. Sai com a família (`onFamilyForgotten`).
- `finish` lê a visita antes do primeiro envio.
- Duas abas: nada mudou no código. As opções e a recomendada estão na `DIV-2789`.

## Limite

Se o treino recusado já acabou em outro aparelho, nenhuma tela de execução abre, e o aviso só aparece no treino seguinte da pessoa.
