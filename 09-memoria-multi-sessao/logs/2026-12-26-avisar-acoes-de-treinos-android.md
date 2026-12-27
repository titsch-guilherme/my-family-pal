---
status: ativo
data: 2026-12-26
resumo: "Android avisa quando uma mudança do plano ou de um treino falha, e repetir não tira outro dia nem copia o plano duas vezes"
pedido: 98-prompt/2026-12-26-002-fechar-a-saude-no-android.md
atualizado: 2026-12-26
---
# 2026-12-26: Avisar nas outras ações de Treinos, no Android

- Achado 3 da revisão do PR 867: as mudanças do plano e dos exercícios de um treino falhavam em silêncio, e "removido" aparecia mesmo com a recusa (DIV-2173).
- As folhas de séries e da semana ficam abertas, porque têm coisa digitada. O aviso vai dentro da folha: o snackbar fica atrás dela.
- Depois da falha, a tela lê de novo sem trocar o plano por um erro. "Adicionar folga" não lê: a repetição depende de a pessoa ainda ver o plano de antes (DIV-2099).
- O web achou dois casos que também aconteciam aqui: repetir "Tirar do plano" tirava o dia seguinte (DIV-2174) e repetir a escolha do plano de outra pessoa copiava duas vezes (DIV-2175).
- O ajuste do pré-voo em `auditoria_dev.py` fica no PR 618, que continua aberto por decisão do responsável.
- Um superset acima do limite e a remoção do único exercício também caem no erro geral, que manda verificar a conexão. Um texto próprio pede rodada do 03.
