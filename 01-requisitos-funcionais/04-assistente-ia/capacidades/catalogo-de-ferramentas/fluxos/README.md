---
id: FL-IA-FERRAMENTAS
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas]
afeta: [api-agente]
atualizado: 2026-12-13
---

# fluxos — catalogo-de-ferramentas

### FL-IA-FERRAMENTAS-01 — Registrar ferramenta de uma capacidade nova

- Ator principal: quem escreve a capacidade (pessoa ou agente).
- Requisitos: RF-IA-FERRAMENTAS-001, -002, -006.

**Caminho feliz**
1. A capacidade é escrita a partir de `01-requisitos-funcionais/_template-modulo`.
2. O `uso-via-assistente` da capacidade lista as ferramentas (ou as exclusões justificadas).
3. A arquitetura define o command ou query correspondente (`03-arquitetura/01-sistema/03-cqrs-e-eventos`) e o schema ganha `x-assistant`.
4. `avaliacao.py catalogo` gera a linha neste catálogo, na seção do módulo.
5. A rastreabilidade em `06-qualidade` liga RF, ferramenta e contrato.
6. Os sinais de uso passam a contar a ferramenta nova (chamadas, falhas, confirmações e desfazer), sem configuração extra: os eventos levam o nome da ferramenta (`06-qualidade/avaliacao-do-assistente`).

**Caminhos alternativos**
- A1 — no passo 2, a ação não deve ser feita pelo assistente: registra a exclusão e o motivo; não entra linha no catálogo, só na lista de exclusões.

### FL-IA-FERRAMENTAS-02 — Montar as ferramentas de um pedido

- Ator principal: assistente.
- Requisitos: RF-IA-FERRAMENTAS-004, -005.

**Caminho feliz**
1. Chega um pedido do usuário do chat.
2. O assistente obtém o contexto atual (família, papel, dependentes sob responsabilidade).
3. Seleciona do catálogo só as ferramentas permitidas a esse contexto.
4. Usa essas ferramentas para atender o pedido (`FL-IA-CONVERSA-01`).
