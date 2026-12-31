---
status: ativo
data: 2026-12-31
resumo: "Alimento composto pelo MCP e pelo assistente: create_composite_food e update_composite_food (DEC-2710, r28 do 04)"
pedido: 98-prompt/2026-12-31-alimento-composto-pelo-mcp.md
---

# 2026-12-31: alimento composto pelo MCP

- Causa: os commands do composto são outros (`CMD-CreateCompositeFood` e `CMD-UpdateCompositeFood`) e tinham `x-assistant.exposed: false`. O serviço já fazia tudo.
- Ferramenta nova do MCP também precisa entrar em `mcp-operations.ts` do serviço de identidade: sem isso, o token derivado não abre a rota.
- Contrato exposto tem de ter ferramenta no assistente (teste do `RF-IA-FERRAMENTAS-001`), por isso as duas valem nos dois canais.
- Em dev desde 2026-12-31 19:10 UTC (`be40f0c5a`, PR 1104). A jornada `04-assistente-ia/02` do MCP cria e edita um composto e passou às 19:17 UTC. A primeira tentativa supunha mL para um "leite" que o catálogo de dev guarda como sólido: o serviço recusou certo, e a jornada passou a ler o estado do alimento.
- `update_composite_food` passa a aceitar a medida pelo nome, como `create_composite_food` (achado 2 da revisão do PR 1104).
- Avaliação com modelo real em dev (`be40f0c5a`): líquido em mL, 3 de 3; líquido pedido em gramas, 0 de 2, porque o serviço recusa grama em alimento medido em mL. O PR #1104 está em prod desde 2026-12-31 19:49 UTC (`02ebb78af`); o #1121 foi provado em dev às 22:39 UTC (`e66454ac0`) e ainda não está em prod.
- PR seguinte, pendência da revisão do #1121: no MCP, `create_recipe` e `update_recipe` também aceitam a medida própria do alimento pelo nome e, na recusa, dizem as que ele tem. A regra é a mesma (`RN-ALI-ALIMENTO-013`); nenhum requisito, contrato ou texto muda.
