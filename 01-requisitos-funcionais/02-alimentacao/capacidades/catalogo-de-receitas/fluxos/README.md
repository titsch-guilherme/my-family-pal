---
id: FL-ALI-RECEITA
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-07
---

# fluxos — catalogo-de-receitas

### FL-ALI-RECEITA-01 — Encontrar e abrir uma receita

- Ator principal: membro.
- Requisitos: RF-ALI-RECEITA-001, -002.
- Pré-condições: aba Alimentação, segmento "Receitas".

**Caminho feliz**
1. O app lista as receitas da família, com as refeições em que se aplicam, tempo, porções e macros por porção.
2. O usuário filtra por chip ou digita na busca.
3. Toca em uma receita e vê o detalhe.

**Caminhos alternativos**
- A1 — no passo 1, catálogo vazio: o app mostra o estado vazio com "Nova receita" (adultos).

### FL-ALI-RECEITA-02 — Criar receita

- Ator principal: membro adulto.
- Requisitos: RF-ALI-RECEITA-003, -006.
- Gatilho: toca em "Nova receita".

**Caminho feliz**
1. O app abre o formulário: nome, refeições em que se aplica, tempo, porções, modo de preparo.
2. O usuário adiciona ingredientes: busca o alimento (nome ou código de barras, `FL-ALI-ALIMENTO-01` e `-03`) e informa a quantidade.
3. O app mostra calorias e macros por porção atualizando a cada ingrediente.
4. O usuário toca em "Salvar"; a receita é criada.

**Caminhos alternativos**
- A1 — no passo 2, o alimento não existe: cadastra um alimento próprio (`FL-ALI-ALIMENTO-02`) e volta à receita com o formulário preservado.

**Erros**
- E1 — no passo 4, validação (`RN-ALI-RECEITA-002`, `-003`): campos destacados; nada é salvo.
- E2 — no passo 4, falha de rede: formulário preservado.

**Pós-condições**
- Receita no catálogo, elegível ao cardápio (`RN-ALI-RECEITA-007`).

### FL-ALI-RECEITA-03 — Editar ou excluir receita

- Ator principal: membro adulto.
- Requisitos: RF-ALI-RECEITA-004, -005.

**Caminho feliz**
1. No detalhe, o usuário escolhe "Editar" ou "Excluir".
2. Editar: altera e salva; os macros são recalculados; se a receita está em cardápio, o app avisa (`RN-ALI-RECEITA-006`).
3. Excluir: o app pede confirmação simples, citando as semanas em que a receita aparece; ao confirmar, remove.

**Erros**
- E1 — falha de rede: nada muda; mensagem.
