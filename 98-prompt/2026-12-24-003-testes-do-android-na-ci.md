# Testes do Android na CI (2026-12-24)

Pedido do coordenador ao abrir a thread:

> A revisão do PR 506 achou uma falha na CI. O workflow android-release roda só testDevDebugUnitTest, que existe apenas no módulo :app, com 25 testes. Os testes dos módulos feature e core do Android, que rodam com testDebugUnitTest, não rodam em nenhum workflow. Só o de Treinos tem 496. Faça a CI rodar esses testes nos PRs que mexem no Android. Se algum teste estiver quebrado na main, conserte ou registre um dono. Abra um PR e avise o coordenador, que mantém a fila de entrada da main (DEC-730).
