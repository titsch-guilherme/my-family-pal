---
id: FL-ALI-COMPRAS
status: proposto
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-26
---

# fluxos — lista-de-compras

### FL-ALI-COMPRAS-01 — Do cardápio aprovado à compra feita

- Ator principal: membro adulto (aprova); qualquer membro (compra).
- Requisitos: RF-ALI-COMPRAS-001, -002, -003, -005.
- Pré-condições: cardápio da semana em Rascunho.

**Caminho feliz**
1. O adulto aprova o cardápio. O app avisa "Cardápio aprovado" com "Ver lista".
2. A lista abre com os ingredientes somados, depois do que já estava nela.
3. Ele remove o que já tem em casa.
4. No mercado, cada pessoa marca o que pegou; o item desce para comprados.

**Caminhos alternativos**
- A1 — depois do passo 2, alguém ajusta uma refeição: as quantidades são recalculadas (`RN-ALI-COMPRAS-007`).
- A2 — no passo 4, marcou por engano: abre comprados e desmarca.

**Erros**
- E1 — no passo 4, sem conexão: a lista continua visível, com o aviso, e não aceita mudanças (`RN-ALI-COMPRAS-015`).

### FL-ALI-COMPRAS-02 — Anotar algo que falta

- Ator principal: qualquer membro.
- Requisitos: RF-ALI-COMPRAS-001, -004, -008.

**Caminho feliz**
1. Abre a lista pelo ícone no topo de qualquer seção da Alimentação.
2. Toca em "Adicionar item", escreve e confirma; o campo continua aberto para o próximo.

**Erros**
- E1 — texto vazio: nada é adicionado e o campo fecha.
