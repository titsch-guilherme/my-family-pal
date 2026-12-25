---
id: RN-IA-FERRAMENTAS
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas]
afeta: [api-agente]
atualizado: 2026-12-24
---

# regras-de-negocio — catalogo-de-ferramentas

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IA-FERRAMENTAS-001 | Toda ação disponível na interface tem ferramenta correspondente ou exclusão justificada no `uso-via-assistente` da capacidade. | invariante AI Native | RF-IA-FERRAMENTAS-001 |
| RN-IA-FERRAMENTAS-002 | A ficha da ferramenta tem: nome (`snake_case`, inglês, verbo + objeto), tipo (query/command), capacidade e RF de origem, descrição para o modelo, parâmetros, quem pode usar (referência à matriz), membro-alvo (sim/não), confirmação (nenhuma/simples/reforçada), ação de dispositivo (sim/não). A ficha fica no schema do contrato (`x-assistant`: `exposed`, `tool`, `confirmation`, `description`; `x-contract`: autorização e requisitos). | derivado | RF-IA-FERRAMENTAS-002 |
| RN-IA-FERRAMENTAS-003 | Cada ferramenta corresponde a exatamente um command ou query publicado pelo serviço dono (contratos em `03-arquitetura/01-sistema/03-cqrs-e-eventos`). Não há ferramenta de acesso direto a dados nem de uso genérico ("executar qualquer operação"). As ferramentas de proposta (`propose_*`) não gravam nada: montam o cartão, e a gravação usa os commands do serviço (ADR-0054). As ferramentas de conversa `ask_to_choose` e `pick_photo` não têm contrato: só mostram botões, não leem nem gravam dados, e nada acontece sem o toque da pessoa. | invariante 4 | RF-IA-FERRAMENTAS-003 |
| RN-IA-FERRAMENTAS-004 | O conjunto de ferramentas oferecido ao assistente em cada pedido é calculado a partir das permissões **atuais** do usuário do chat (`RN-IDF-MEMBRO-012`). Esse filtro reduz exposição, mas não substitui a autorização do serviço (`RF-IA-LIMITES-003`). | pedido (item 4.1.2) | RF-IA-FERRAMENTAS-004 |
| RN-IA-FERRAMENTAS-005 | Ferramentas com membro-alvo aceitam apenas membros da família do usuário. Alvo dependente exige que o usuário seja responsável por ele; alvo outro adulto é permitido a qualquer adulto da família, sem delegação (decidido em 2026-12-07, PQ-028 e PQ-144); a identidade da conta (nome, conta Google) segue `RN-IDF-MEMBRO-010`. | pedido (iteração 3) | RF-IA-FERRAMENTAS-005 |
| RN-IA-FERRAMENTAS-006 | As regras de permissão e de confirmação são da capacidade de origem; a ficha executável é a do contrato; as tabelas deste catálogo são geradas dos contratos. Mudança numa capacidade atualiza o contrato, o `uso-via-assistente` e a tabela no mesmo commit; `avaliacao.py verificar` acusa tabela desatualizada. | `AGENTS.md` | RF-IA-FERRAMENTAS-006 |
