---
id: FL-ALI-ALIMENTO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-12
---

# fluxos — catalogo-de-alimentos

### FL-ALI-ALIMENTO-01 — Ler código de barras e adicionar ao catálogo da família

- Ator principal: membro adulto.
- Requisitos: RF-ALI-ALIMENTO-002, -003, -004.
- Pré-condições: usuário na aba Alimentos, tela "Adicionar alimento" (protótipo `Alimento.dc.html`).
- Gatilho: toca em adicionar alimento.

**Caminho feliz**
1. O app abre o leitor: "Aponte a câmera para o código de barras".
2. O usuário aponta para a embalagem; o código é lido.
3. O app procura nos catálogos (família, depois base) e mostra "Produto encontrado · código ..." com os valores por 100 g.
4. O usuário escolhe outra das medidas do produto como porção padrão, se quiser.
5. Toca em "Adicionar ao catálogo da família"; o alimento é criado (`RN-ALI-ALIMENTO-003`) e o app confirma.

**Caminhos alternativos**
- A1 — no passo 1, o usuário toca em "Digitar o código": informa o código e segue para o passo 3.
- A2 — no passo 1, toca em "Buscar pelo nome": segue `FL-ALI-ALIMENTO-03`.
- A3 — no passo 3, o produto já está no catálogo da família: o app mostra o item existente, sem duplicar.
- A4 — no passo 3, o código não existe: segue `FL-ALI-ALIMENTO-02` com o código preenchido.

**Erros**
- E1 — no passo 1, câmera sem permissão: mensagem e oferta de digitar o código; nada é criado.
- E2 — no passo 3 ou 5, falha de rede: mensagem; a leitura e a medida escolhida são preservadas.

**Pós-condições**
- O alimento está disponível como ingrediente de receitas.

### FL-ALI-ALIMENTO-02 — Cadastrar alimento próprio

- Ator principal: membro adulto.
- Requisitos: RF-ALI-ALIMENTO-005, -008.
- Gatilho: toca em "Cadastrar alimento" ou "Cadastrar este produto" (código não encontrado).

**Caminho feliz**
1. O app abre o formulário: nome, marca (opcional), código de barras (opcional, preenchido se veio da leitura), valores por 100 g, porção padrão.
2. O usuário preenche e toca em "Salvar".
3. O app valida (`RN-ALI-ALIMENTO-005`), cria o alimento e o mostra no catálogo da família.

**Caminhos alternativos**
- A1 — no passo 1, o código informado já existe no catálogo da família: o app mostra o item existente em vez de criar outro.

**Erros**
- E1 — no passo 3, validação: campos com erro destacados; nada é salvo.
- E2 — no passo 3, falha de rede: formulário preservado.

**Pós-condições**
- Alimento da família criado; se aplicável, sugestão enviada ao catálogo base [sugestão ALI-P-12].

> **Revisão de 2026-12-12 (referência Lifesum, (decidido em 2026-12-12, ALI-P-28)):** o cadastro pede nome, categoria e código de barras, a forma de informar os valores (por 100 g, por porção do rótulo ou pelos ingredientes) e os valores, com nutrientes opcionais. É uma página só, salva de uma vez, e o nome da porção é opcional; alérgenos e dietas se marcam depois, no alimento salvo (rodada r27, 2026-12-25, DEC-1953). Requisitos: RF-ALI-ALIMENTO-011, -012, -016; RF-ALI-RESTRICAO-006.

### FL-ALI-ALIMENTO-03 — Buscar alimento por nome

- Ator principal: membro (qualquer).
- Requisitos: RF-ALI-ALIMENTO-001, -003.

**Caminho feliz**
1. O usuário digita ao menos 2 caracteres na busca.
2. O app lista os resultados (família primeiro, depois base), cada um com origem e kcal por 100 g.
3. O usuário toca em um item e vê os detalhes.

**Caminhos alternativos**
- A1 — no passo 2, sem resultados: o app oferece "Cadastrar alimento" (`FL-ALI-ALIMENTO-02`).

### FL-ALI-ALIMENTO-04 — Editar ou excluir alimento próprio

- Ator principal: membro adulto.
- Requisitos: RF-ALI-ALIMENTO-006, -007.

**Caminho feliz**
1. No detalhe de um alimento da família, o usuário escolhe "Editar" ou "Excluir".
2. Editar: altera os campos e salva; o app avisa quantas receitas serão recalculadas.
3. Excluir: o app pede confirmação simples e remove o alimento.

**Erros**
- E1 — no passo 3, alimento em uso: o app recusa e lista as receitas (`RN-ALI-ALIMENTO-010`).
