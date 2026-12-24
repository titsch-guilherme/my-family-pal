---
status: ativo
---
# 2026-12-24: CI sem testes em dobro na main

- Pedido: fazer o deploy em dev terminar ([prompt](../../98-prompt/2026-12-24-004-ci-sem-testes-em-dobro-na-main.md)). Thread na nuvem.
- **Diagnóstico:** o `deploy-dev` já usava `cancel-in-progress: false`. As execuções "cancelled" conferidas tinham zero jobs: eram da espera, trocadas por um merge mais novo. A demora vinha da fila de runners do GitHub (cerca de 200 execuções na fila às 14:19 UTC; o deploy inteiro leva 14 min sem fila e levou 62 min com ela).
- **Mudança (`DEC-1650`):** `ci-servicos`, `ci-api-agente`, `ci-mcp-backoffice`, `ci-web-app`, `ci-web-admin-app` e `ci-landing-page` não rodam mais por `push` na `main`, só em PR e dentro do `deploy-dev`. São 49 jobs a menos por merge. O filtro do `deploy-dev` ganhou os caminhos que faltavam.
