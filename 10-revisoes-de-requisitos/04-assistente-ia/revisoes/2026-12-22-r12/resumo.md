---
id: REV-IA-2026-12-22-r12
status: registrado
deriva_de: [10-revisoes-de-requisitos/04-assistente-ia/revisoes/2026-12-22-r12/decisoes.json]
afeta: [01-requisitos-funcionais/04-assistente-ia]
atualizado: 2026-12-22
---

# Rodada 2026-12-22-r12 — 04-assistente-ia

Revisor: **Guilherme** · exportado em 2026-12-23T02:58:34Z · registrado em 2026-12-22T21:58:47

Resultado: **41 aprovados**, **0 rejeitados (retrabalho)**, 0 sem decisão, de 41 itens.

> Aprovado na thread "Continuar o MCP para membros no Air" em 2026-12-23 02:58 UTC ("aprovado"), em resposta à pergunta sobre os 41 itens, o ADR-0085 e a recomendação da IA-P-35.

## Aprovados

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Módulo | MOD-IA | 04-assistente-ia | — |
| Pergunta em aberto | IA-P-35 | No roteiro com modelo real (suíte C do ADR-0085), uma **garantia** do sistema que falha, como gravar antes da confirmação, segura a promoção a `prod`? | — |
| Requisito | RF-IA-MCP-009 | Entrada de teste do MCP, só em dev | — |
| Capacidade | CAP-IA-MCP | acesso-por-mcp | — |
| Casos de teste | RF-IA-MCP-001 · casos de teste | Só o membro liberado usa o MCP | — |
| Casos de teste | RF-IA-MCP-002 · casos de teste | Conectar um cliente de IA com a conta do app | — |
| Casos de teste | RF-IA-MCP-003 · casos de teste | Aviso e aceite antes de conectar | — |
| Casos de teste | RF-IA-MCP-004 · casos de teste | As mesmas ferramentas do assistente, com as permissões da pessoa | — |
| Casos de teste | RF-IA-MCP-005 · casos de teste | Prévia e confirmação, e ações que ficam só no app | — |
| Casos de teste | RF-IA-MCP-006 · casos de teste | O que foi feito por MCP aparece em "Ações do assistente" | — |
| Casos de teste | RF-IA-MCP-007 · casos de teste | Ver e desconectar os clientes conectados | — |
| Casos de teste | RF-IA-MCP-008 · casos de teste | Erros, limites e conteúdo para o cliente | — |
| Casos de teste | RF-IA-MCP-009 · casos de teste | Entrada de teste do MCP, só em dev | — |
| Casos de teste | RF-IA-TREINO-001 · casos de teste | Entrar e sair do modo treino | — |
| Casos de teste | RF-IA-TREINO-003 · casos de teste | Registrar a série por toque, por fala ou por texto | — |
| Casos de teste | RF-IA-TREINO-007 · casos de teste | Concluir ou descartar o treino | — |
| Casos de teste | RF-IA-CARDAPIO-001 · casos de teste | Gerar o cardápio da semana com pedidos | — |
| Casos de teste | RF-IA-FERRAMENTAS-004 · casos de teste | Ferramentas visíveis conforme o papel do usuário | — |
| Casos de teste | RF-IA-FERRAMENTAS-005 · casos de teste | Membro-alvo nas ferramentas | — |
| Casos de teste | RF-IA-LIMITES-001 · casos de teste | Agir com as capacidades do usuário autenticado | — |
| Casos de teste | RF-IA-LIMITES-002 · casos de teste | Paridade com a interface | — |
| Casos de teste | RF-IA-LIMITES-003 · casos de teste | Autorização final pelo serviço de destino | — |
| Casos de teste | RF-IA-LIMITES-004 · casos de teste | Níveis de confirmação | — |
| Casos de teste | RF-IA-LIMITES-005 · casos de teste | Como a confirmação acontece | — |
| Casos de teste | RF-IA-LIMITES-006 · casos de teste | Ações em nome de dependente só pelo responsável | — |
| Casos de teste | RF-IA-LIMITES-008 · casos de teste | Auditoria das ações do assistente | — |
| Casos de teste | RF-IA-LIMITES-009 · casos de teste | Conteúdo não é instrução | — |
| Casos de teste | RF-IA-LIMITES-010 · casos de teste | Permissões atuais a cada pedido | — |
| Casos de teste | RF-IA-LIMITES-011 · casos de teste | Pedidos em lote | — |
| Casos de teste | RF-IA-LIMITES-012 · casos de teste | Não revelar o que o usuário não pode ver | — |
| Casos de teste | RF-IA-LIMITES-014 · casos de teste | Limites em temas de saúde | — |
| Casos de teste | RF-IA-LIMITES-015 · casos de teste | Limite de tentativas por pedido | — |
| Casos de teste | RF-IA-CONVERSA-005 · casos de teste | Resultado da ação com cartão e atalho | — |
| Casos de teste | RF-IA-CONVERSA-007 · casos de teste | Pedido fora do que o app faz ou não permitido | — |
| Casos de teste | RF-IA-CONVERSA-008 · casos de teste | Falha ao executar | — |
| Casos de teste | RF-IA-CONVERSA-012 · casos de teste | Limite de uso atingido e assistente indisponível | — |
| Casos de teste | RF-IA-CONVERSA-016 · casos de teste | Cartões de visualização | — |
| Casos de teste | RF-IA-CONVERSA-018 · casos de teste | Assistente pausado pela equipe | — |
| Casos de teste | RF-IA-PLANOS-001 · casos de teste | Sugerir e montar um plano de treino | — |
| Casos de teste | RF-IA-REGISTRO-001 · casos de teste | Registrar uma refeição a partir de uma descrição livre | — |
| ADR | ADR-0085 | E2E do MCP para membros e do assistente, isolados do app | — |

