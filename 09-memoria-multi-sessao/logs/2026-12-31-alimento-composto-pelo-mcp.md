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
- Falta: o PR seguinte, com o passo do alimento composto na jornada `04-assistente-ia/02` de `e2e-channels` e o resultado dela em dev (o passo só passa com as ferramentas publicadas). Prod só com o sim do Guilherme.
