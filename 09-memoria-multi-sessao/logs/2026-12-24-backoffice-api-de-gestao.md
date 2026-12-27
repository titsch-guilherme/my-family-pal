---
status: ativo
resumo: "API de gestão por módulo (módulo 05): receitas, cardápio, alimentos, metas e restrições de uma família pelos operadores"
---
# 2026-12-24: API de gestão por módulo (módulo 05)

- Pedido: o desenvolvimento do módulo 05 ([prompt](../../98-prompt/2026-12-23-001-retomada-e-backoffice.md)), dividido em frentes. Esta frente faz as rotas `Admin<Nome>` de alimentação e saúde (`RF-BKO-API-003`, `-004`, `-005`, `-009`), um PR por capacidade.
- **Receitas (`RF-BKO-API-004`):** as cinco operações, com o caso de uso do app e o autor "Equipe My Family Pal" (DEC-1500), prévia que não grava (DEC-1501) e as funções `AdminCommand` e `AdminQuery` na API dos operadores.
- **Cardápio (`RF-BKO-API-003`):** ler, trocar uma refeição e gerar um rascunho, pelo mesmo espelho. O responsável decidiu que o operador vê a cobertura das metas (DEC-1502).
- **Alimentos, metas e restrições (`RF-BKO-API-005`):** os alimentos próprios da família, a meta diária e as restrições de um membro, e o diário só para leitura. O que é de saúde pede revelação ativa, e nem a prévia nem a trilha dizem o valor (DEC-1504).
- **Treinos e objetivos (`RF-BKO-API-009`):** treinos, plano, objetivos, progresso e avaliações de um membro, com revelação ativa e sem escrever em sessões (DEC-1505). O serviço de saúde passa a ter as duas funções de gestão.
- **Limites, repetição e erros (`RF-BKO-API-008`):** 20 chamadas por segundo e 10.000 por dia por operador, somando os serviços, no `@mfp/admin-kit` (DEC-1506). Serviço novo recebe o limite por `awsAdminOptions` e `grantManagement`.
- Combinado com a frente do catálogo base: a rota genérica `{name}` da alimentação é destas funções, e as do catálogo usam rotas exatas (`operations` em `managementRoutes`).
- Combinado com a frente da busca e das fichas: revelar dado sensível nos serviços veio no PR 568, dela.
- **Prova em dev (2026-12-25):** todas as operações, com operador e família de teste, incluindo sem revelar, revelando e com a revelação vencida, o limite somando três serviços e a trilha. As execuções estão nos registros de validação de cada RF.
- O limite de chamadas passou a valer também para o operador com a sessão vencida (achado 1 da revisão do PR 646).
- **Falta:** o nome da equipe no progresso de um objetivo, nos três apps (achado 1 da revisão do PR 635), que entra com o próximo PR do Mac nos objetivos; `RF-BKO-API-001` e `-007`.
- Faixa desta frente: 1500 a 1519 para DEC, DIV e PQ.
