# 2027-01-01: testes que quebraram na virada do ano

Pedido do coordenador (a falha foi achada na revisão do PR 1130):

> Conserte dois testes que ficaram vermelhos na main desde a virada do ano em UTC e quebram a ci-web-admin-app dos outros PRs: `codigo/apps/web-admin-app/tests/assistant-family-card.test.tsx`, RF-BKO-USOIA-007 C01 e C03, que esperam "20/02/2027" com o relógio real. Conserte só o teste, fixando o relógio, sem mudar o produto. Procure outros testes que dependam do ano atual do mesmo jeito (web, serviços, api-agente), rode as suítes suspeitas e conserte no mesmo PR os que falharem hoje, se forem só teste.
