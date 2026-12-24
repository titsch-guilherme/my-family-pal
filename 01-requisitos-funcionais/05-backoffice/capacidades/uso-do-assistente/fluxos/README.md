---
id: FL-BKO-USOIA
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente]
afeta: [web-admin-app]
atualizado: 2026-12-13
---

# fluxos — uso-do-assistente

### FL-BKO-USOIA-01 — Família reclama que o assistente parou

- Ator principal: suporte, com o administrador da plataforma.
- Requisitos: RF-BKO-USOIA-005, RF-BKO-USOIA-003.

**Caminho feliz**
1. "Bia" abre a ficha da família e vê "Assistente: no limite do mês, volta em 01/02".
2. Vê o consumo do mês e os pedidos encerrados por limite.
3. Se o caso pede exceção, encaminha a "Rafa", que define a exceção com prazo e motivo.
4. A família volta a ter o assistente na hora; o contato com a família é pelo canal de suporte (BKO-P-15).

### FL-BKO-USOIA-02 — Calibrar o teto padrão

- Ator principal: administrador da plataforma.
- Requisitos: RF-BKO-USOIA-005, RF-BKO-USOIA-002, RF-BKO-USOIA-006.

**Caminho feliz**
1. "Rafa" abre "Visão do mês" e compara o custo médio por família ativa com a meta.
2. Abre "Teto e limites", altera o teto e lê a prévia (quantas famílias voltam ou param).
3. Confirma com a passkey; o valor vale em até 1 minuto.
4. Se o resultado for ruim, volta ao valor anterior pelo histórico.
