---
status: ativo
data: 2027-01-02
resumo: "No Início do web, o widget Cardápio de hoje abre a tela Hoje do Cardápio, como no Android (DEC-2706)"
pedido: 98-prompt/2027-01-02-widget-abre-hoje.md
---

# 2027-01-02: o widget "Cardápio de hoje" abre "Hoje"

- **Decisão:** `DEC-2706` (Guilherme, opção A da `PQ-2850`, `INI-P-28`). O cenário C04 do `RF-INI-PAINEL-003` foi aprovado por ele no chat (02:08 UTC, rodada 07 r16). A tabela de casos do C04 também, no cartão da thread (02:20 UTC, `DEC-2707`). Lição: sem os casos aprovados, o RF deixa de contar como pronto e o `ci-docs` falha.
- **Web:** o widget leva a `/menu/today`. De lá, a seta de voltar leva à semana. O widget vazio e o "Cardápio da semana" não mudaram, nem o protótipo.
- **Falta:** o iPhone, no PR da r43 dele; o teste do Android já existe e só precisa citar o C04.
- **Jornadas:** 07/01 a 07/03 passaram em dev com o módulo do Início desta branch. O caminho é o de `/mnt/project-files/e2e-web-na-nuvem/web-local` (um proxy serve só o módulo da branch). Na primeira tentativa a 07/02 parou no aceite do convite, durante um deploy de dev; causa não provada.
