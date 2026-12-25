# CI sem testes em dobro na main (2026-12-24)

Pedido do coordenador ao abrir a thread:

> Em titsch-guilherme/my-family-pal, o workflow de deploy em dev cancela o deploy em andamento a cada merge na main. Mude a concorrência para que o deploy em andamento sempre termine e só o mais novo da espera rode depois dele. Abra um PR pequeno a partir da main. Não mexa no deploy de prod.

Depois do diagnóstico (a concorrência já estava certa; a demora vinha da fila de runners), o coordenador respondeu:

> Pela delegação do Guilherme, aprovo o PR que tira o `push: main` das 5 CIs. Junto, amplie o filtro do deploy-dev com os caminhos que faltam. Registre a decisão como "a revisar pelo Guilherme". Prepare o PR agora, mas só empurre depois que o deploy atual passar.
