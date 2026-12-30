---
id: FL-ALI-DIARIO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-28
---

# fluxos — diario-alimentar

Dado sensível: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`. As telas ainda não foram desenhadas no design system.

### FL-ALI-DIARIO-01 — Registrar o que comi

- Ator principal: membro (ou responsável, no diário do dependente).
- Requisitos: RF-ALI-DIARIO-001, -003, -004, -005, -009, -012, -013, -018, -019.
- Pré-condições: membro na família; para o dependente, o usuário é responsável.

**Caminho feliz**
1. Abre Alimentação → Diário; o app mostra o dia de hoje do próprio membro, com totais, faixa por refeição (se houver meta de calorias) e as cinco refeições.
2. Toca em "Adicionar" numa refeição (ou no botão de adicionar, que usa a refeição da janela atual).
3. O app abre a busca com as abas "Recentes", "Favoritos", "Alimentos" e "Receitas" e os atalhos "Ler código" e "Calorias rápidas".
4. Escolhe um item; o detalhe mostra quantidade, medida ("Quanto?"), refeição, calorias e macros ao vivo, distribuição das calorias por macro e, se houver, avisos de restrição.
5. Toca em "Registrar"; volta ao diário com o item na refeição e os totais recalculados.

**Alternativos**
- A1 — Ler código (passo 3): leitor da câmera com lanterna e "Digitar o código"; achou → passo 4; não achou → "Cadastrar este produto" (`FL-ALI-ALIMENTO-01`) e volta ao passo 4.
- A2 — Receita (passo 3): o detalhe pede porções e mostra uma barra para cada ingrediente flexível e "Outros ingredientes", para tirar ou mudar o resto (passo 4).
- A3 — Calorias rápidas (passo 3): formulário de calorias, macros e descrição; salva direto no passo 5.
- A4 — Comi o planejado (passo 2): na refeição que tem cardápio, abre a folha com os itens e as quantidades do membro; ele ajusta os flexíveis pela barra e tira ou muda qualquer outro ingrediente, se quiser, e registra tudo (`RN-ALI-DIARIO-007`, `-022`). O diário mostra o prato com os ingredientes (`RN-ALI-DIARIO-021`).
- A5 — Copiar de outro dia (passo 2): escolhe o dia e a refeição de origem; os itens entram na refeição (`RN-ALI-DIARIO-010`).
- A6 — Vários itens com restrição (passo 5, "Registrar N itens" ou "Registrar tudo"): um aviso só, com a lista dos itens em conflito, antes de gravar; "Registrar" grava todos, "Cancelar" volta sem gravar (`RN-ALI-DIARIO-012`).

**Exceções**
- E1 — Câmera negada: mensagem de `RN-ALI-ALIMENTO-008` com "Digitar o código" e "Buscar pelo nome".
- E2 — Sem conexão: o registro segue `ADR-0042` (online first para agir): o app avisa e não registra.

### FL-ALI-DIARIO-02 — Acompanhar o diário de outro membro

- Ator principal: responsável ou adulto.
- Requisitos: RF-ALI-DIARIO-002, -011.

**Caminho feliz**
1. No diário, toca no seletor de membro (avatar no topo).
2. O app lista os membros que o usuário pode ver (`RN-ALI-DIARIO-008`).
3. Escolhe o membro; o diário do dia aberto passa a ser o dele, com a meta dele.
4. Registra, edita ou navega entre dias como no próprio diário; cada registro guarda o autor.
