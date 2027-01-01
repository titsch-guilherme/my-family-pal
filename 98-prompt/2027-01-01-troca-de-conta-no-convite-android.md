# Troca de conta no convite, no Android (2027-01-01)

O coordenador do projeto, às 10:24 UTC, a partir da revisão do PR 1176:

> A revisora do 1176 achou um defeito de privacidade: depois de "Entrar com outra conta" por um link de convite, a aba Assistente mostra a B a conversa de A. Pode começar o conserto agora: limpar a conversa em memória na troca de conta e na troca de família.

E às 10:34 UTC:

> Como o defeito é do código comum e já está na main, ele não deve esperar o 1123. Faça um PR próprio para a DIV-2772, sobre a main com o 1165, que entra antes. O 1165 já recomeça a navegação quando a pessoa entra numa família: fique só com o que falta, sem duas limpezas para a mesma coisa.
