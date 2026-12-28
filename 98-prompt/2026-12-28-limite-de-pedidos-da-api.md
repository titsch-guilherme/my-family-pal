# 2026-12-28 — Limite de pedidos da API

Mensagem do Guilherme no chat do projeto (03:09 UTC):

> Vou ficar AFK até amanhã às 7, assuma as decisões e não deixe os PRs parados

Tarefa passada pelo coordenador, por decisão dele: tornar o limite de pedidos do gateway da API configurável por ambiente, subir só o de dev, registrar a `DEC-2439` como "a revisar" e escrever uma recomendação para `prod`, sem mudar `prod`. Relatar se os clientes tentam de novo depois de um 429.

Depois (06:23 UTC), o coordenador trocou a decisão por uma proposta: o Guilherme já tinha decidido manter 20 e 50 (`DIV-2125`), e o PR espera o sim dele.

Às 12:02 UTC, o Guilherme escolheu no cartão "Subir em dev e em prod".
