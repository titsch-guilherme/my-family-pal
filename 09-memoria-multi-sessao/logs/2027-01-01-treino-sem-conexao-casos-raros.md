---
status: ativo
data: 2027-01-01
resumo: "Web: séries recusadas fora da tela passam a ser avisadas, e o treino salvo não é reenviado depois da troca de família (DIV-2788); duas abas no mesmo treino não apagam as séries uma da outra (DIV-2789)"
pedido: 98-prompt/2027-01-01-treino-sem-conexao-casos-raros.md
atualizado: 2027-01-01
---
# 2027-01-01 — Casos raros do treino sem conexão no web

- **Agente:** Claude Code (nuvem)
- **Objetivo:** fechar os achados 2, 3 e 4 da revisão do PR 1200.

## O que foi feito

- Recusa na volta sem tela de treino aberta: o caso de uso guarda só de quem foi, e a próxima tela de treino avisa uma vez. Sai com a família (`onFamilyForgotten`).
- `finish` lê a visita antes do primeiro envio.
- Duas abas ou dois aparelhos (`DEC-2800`, `session-merge.ts`): se o serviço tem um estado que não saiu desta página, a mudança é juntada a ele. Vale com e sem conexão, no rascunho e ao salvar.
- `LogWorkoutSet` deixou de sair do web: grava por posição, sem revisão.
- Treino já concluído em outra aba: o web lê o que foi salvo e, se faltam séries daqui, diz que não salvou.
- "Tentar de novo" na tela Família lê a família e os membros (`DIV-2801`).

## A revisão do código

A primeira versão só juntava no envio que sai sozinho na volta da conexão. A revisora reproduziu 7 falhas: série registrada durante o reenvio, salvar antes do reenvio, a próxima série da outra aba por cima da daqui, relógio numa linha já feita, correção perdida quando só a resposta falhou, "salvo" sem as séries e série que some quando o serviço muda de novo. As 7 viraram testes. Um teste sorteia 60 ordens de duas abas registrando, perdendo a conexão e perdendo respostas, e confere que cada série está no serviço uma vez.

A segunda passada achou mais dois casos, também corrigidos e com teste:

- Uma leitura ainda a caminho quando a conexão caía apagava o histórico da sessão que passou a esperar, e o reenvio deixava de fora a série. Agora a leitura devolve a sessão que espera e não mexe no histórico.
- Com o mesmo exercício duas vezes no treino, as duas ocorrências iam para o mesmo lugar. Agora cada uma tem o seu, e um teste sorteia 300 treinos com exercício repetido e a lista mudada nas duas abas.

## No Chromium, com o build de produção e a API simulada

Aba A com 1 série sem conexão, aba B registra 3: o serviço ficava com 1 quando a A voltava. Agora fica com 4, e com 5 depois da próxima série da B. Os casos do PR 1200 e os da revisão dele deram o resultado esperado.

## Limites

Estão na `DEC-2800`. Além deles: se o treino recusado já acabou em outro aparelho, nenhuma tela de execução abre, e o aviso só aparece no treino seguinte da pessoa.
