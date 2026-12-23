---
id: FL-BKO-VISAO
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia]
afeta: [web-admin-app]
atualizado: 2026-12-13
---

# fluxos — visao-do-usuario-e-da-familia

### FL-BKO-VISAO-01 — Atender um pedido de ajuda

- Ator principal: operador de suporte.
- Requisitos: RF-BKO-VISAO-001 a -006.

**Caminho feliz**
1. Na tela inicial (busca), digita o e-mail que o usuário informou.
2. Escolhe o resultado; o backoffice pede o motivo (categoria e texto ou número do caso).
3. Vê a ficha do usuário com a família, as sessões e as ações de um clique.
4. Abre a ficha da família (abas: Membros, Alimentação, Saúde, Convites, Linha do tempo), sem novo motivo.
5. Se precisar de um dado de saúde ou de dependente, clica em "Revelar dados sensíveis" e confirma o motivo.
6. Resolve com uma ação de um clique (`acoes-de-familia`) ou registra o que precisa ser alterado pela API ou pelo MCP.

**Alternativos**
- A1 — Nada encontrado: tenta pelo identificador ou pelo nome.
- A2 — Papel Leitura: os passos 5 e 6 não aparecem.
