---
id: COMP-API-AGENTE-DOCS-AGENTE
status: aprovado
deriva_de: [04-componentes/api-agente, 03-arquitetura/02-por-componente/api-agente]
afeta: [api-agente]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# agente

Prompts, ferramentas, guardrails e avaliação do agente.

- Catálogo de ferramentas (origem): `01-requisitos-funcionais/04-assistente-ia`.
- As ferramentas expostas ao LLM são filtradas pelas permissões do usuário que está no chat; a autorização final é do serviço de destino.
- Ações destrutivas ou sensíveis exigem confirmação do usuário.
- Arquitetura: `03-arquitetura/02-por-componente/api-agente`. Avaliação: `06-qualidade`.
- Código: `codigo/servicos/api-agente`.
