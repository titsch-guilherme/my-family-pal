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
- **Jornadas:** 07/01 a 07/03 passaram em dev com o módulo do Início desta branch. O caminho é o de `/mnt/project-files/e2e-web-na-nuvem/web-local` (um proxy serve só o módulo da branch). Depois do deploy, passaram também no site publicado (`af3734075b`, 03:04 UTC).
- **Aceite de convite que falhou uma vez (02:13 UTC, na 07/02, com o proxy):** a tela disse "Não foi possível concluir". Não foi o deploy, que só começou a publicar às 02:19. Os logs de dev não têm comando recusado, e os aceites que aparecem não batem com a hora da tentativa: o pedido não chegou a tempo à API. Suspeita, sem prova: pedido preso no proxy local. No código, o aviso só sai se o comando falhar, e o segundo clique é seguro. Passou nas nove repetições seguintes, uma delas no site publicado sem proxy.
