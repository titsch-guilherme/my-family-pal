# 2026-12-28 — Entrega dos eventos por dois caminhos

Mensagem do Guilherme no chat do projeto (12:16 UTC), sobre a lista de decisões de 28/12:

> Aprovado todas as decisões

Entre elas, a opção B da proposta "Espera depois de criar a família": o serviço entrega cada gravação por dois caminhos.

Tarefa passada pelo coordenador (12:17 UTC): mudar a ADR-0019 e depois o código, família primeiro e alimentação em seguida, um PR por vez. O Pipe continua como garantia, com prova de que o evento em dobro não duplica nem reordena nada. Só `dev` por enquanto, sem deploy durante a rodada completa da Saúde.

Às 12:25 UTC, o Guilherme escolheu no cartão "Sim, uma branch por PR deste trabalho".
