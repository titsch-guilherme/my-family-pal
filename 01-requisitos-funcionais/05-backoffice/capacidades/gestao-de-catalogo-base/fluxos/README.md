---
id: FL-BKO-CATBASE
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base]
afeta: [web-admin-app, mcp-backoffice, servico-alimentacao]
atualizado: 2026-12-13
---

# fluxos — gestao-de-catalogo-base

### FL-BKO-CATBASE-01 — Achar e corrigir um item

- Ator principal: curador.
- Requisitos: RF-BKO-CATBASE-001, -005, -008.

**Caminho feliz**
1. Em "Catálogo", busca pelo nome, marca ou código de barras e aplica filtros.
2. Abre o item, corrige o campo, informa o motivo e salva.
3. O histórico do item mostra a alteração.

### FL-BKO-CATBASE-02 — Alteração em lote

- Ator principal: curador (pela API, pelo MCP ou enviando o arquivo na tela "Lotes").
- Requisitos: RF-BKO-CATBASE-002 a -004, -007.

**Caminho feliz**
1. Envia o arquivo (CSV ou JSON Lines) e recebe o id da prévia.
2. Acompanha a validação; vê o resumo (novas, atualizações, sem mudança, inválidas) e o antes e depois.
3. Aplica a prévia com o motivo.
4. Acompanha o processamento e baixa o relatório por linha.

**Alternativos**
- A1 — Arquivo recusado (grande demais, fora do modelo): corrige e envia de novo.
- A2 — Prévia vencida (24 h): envia de novo.
- A3 — Resultado errado: pede o desfazer (até 30 dias), revisa a prévia do desfazer e aplica.

### FL-BKO-CATBASE-03 — Fila de sugestões

- Ator principal: curador.
- Requisitos: RF-BKO-CATBASE-006.

**Caminho feliz**
1. Abre "Sugestões", ordenadas da mais antiga para a mais nova.
2. Para cada uma, compara com itens parecidos e escolhe Aprovar, Rejeitar (motivo) ou Duplicata.
3. A sugestão sai da fila; a aprovada vira item do catálogo base.
