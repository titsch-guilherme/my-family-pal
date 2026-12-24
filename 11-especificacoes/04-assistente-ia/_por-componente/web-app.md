---
id: ESP-FILA-WEB-IA
status: gerado
afeta: [web-app]
atualizado: 2026-12-24
---

# Fila de `web-app` — 04-assistente-ia

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Tudo o que `web-app` precisa implementar neste módulo, na ordem sugerida. Pegue a primeira spec `a fazer` e `pronta`, marque `em implementação` com o seu nome (`especificacao.py status <RF> web-app "em implementação" --responsavel <quem>`) e siga a spec.

## Design system (web-app)

Implemente antes das telas que os usam (podem ser feitos em paralelo entre si).

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| ActionDock | [ActionDock/web-app.md](../../00-design-system/ActionDock/web-app.md) | implementada | pronta |
| Avatar | [Avatar/web-app.md](../../00-design-system/Avatar/web-app.md) | em implementação | pronta |
| Badge | [Badge/web-app.md](../../00-design-system/Badge/web-app.md) | em implementação | pronta |
| Banner | [Banner/web-app.md](../../00-design-system/Banner/web-app.md) | em implementação | pronta |
| Button | [Button/web-app.md](../../00-design-system/Button/web-app.md) | em implementação | pronta |
| Card | [Card/web-app.md](../../00-design-system/Card/web-app.md) | a atualizar | pronta |
| ChatBubble | [ChatBubble/web-app.md](../../00-design-system/ChatBubble/web-app.md) | implementada | pronta |
| Checkbox | [Checkbox/web-app.md](../../00-design-system/Checkbox/web-app.md) | em implementação | pronta |
| Chip | [Chip/web-app.md](../../00-design-system/Chip/web-app.md) | a fazer | pronta |
| Composer | [Composer/web-app.md](../../00-design-system/Composer/web-app.md) | implementada | pronta |
| ConfirmCard | [ConfirmCard/web-app.md](../../00-design-system/ConfirmCard/web-app.md) | implementada | pronta |
| EmptyState | [EmptyState/web-app.md](../../00-design-system/EmptyState/web-app.md) | em implementação | pronta |
| Field | [Field/web-app.md](../../00-design-system/Field/web-app.md) | em implementação | pronta |
| IconButton | [IconButton/web-app.md](../../00-design-system/IconButton/web-app.md) | em implementação | pronta |
| ListItem | [ListItem/web-app.md](../../00-design-system/ListItem/web-app.md) | em implementação | pronta |
| NavigationRail | [NavigationRail/web-app.md](../../00-design-system/NavigationRail/web-app.md) | a atualizar | pronta |
| ProposalCard | [ProposalCard/web-app.md](../../00-design-system/ProposalCard/web-app.md) | a fazer | pronta |
| RestTimer | [RestTimer/web-app.md](../../00-design-system/RestTimer/web-app.md) | a fazer | pronta |
| Snackbar | [Snackbar/web-app.md](../../00-design-system/Snackbar/web-app.md) | a atualizar | pronta |
| StatGroup | [StatGroup/web-app.md](../../00-design-system/StatGroup/web-app.md) | a fazer | pronta |
| StepProgress | [StepProgress/web-app.md](../../00-design-system/StepProgress/web-app.md) | a fazer | pronta |
| TabBar | [TabBar/web-app.md](../../00-design-system/TabBar/web-app.md) | em implementação | pronta |
| TopBar | [TopBar/web-app.md](../../00-design-system/TopBar/web-app.md) | em implementação | pronta |
| ViewCard | [ViewCard/web-app.md](../../00-design-system/ViewCard/web-app.md) | a fazer | pronta |
| WorkoutCoach | [WorkoutCoach/web-app.md](../../00-design-system/WorkoutCoach/web-app.md) | a fazer | pronta |

## Requisitos

| # | RF | Título | Spec | Status | Prontidão | Responsável |
|---|---|---|---|---|---|---|
| 1 | RF-IA-MCP-001 | Só o membro liberado usa o MCP | [spec](../acesso-por-mcp/RF-IA-MCP-001/web-app.md) | a fazer | pronta |  |
| 2 | RF-IA-MCP-002 | Conectar um cliente de IA com a conta do app | [spec](../acesso-por-mcp/RF-IA-MCP-002/web-app.md) | a fazer | pronta |  |
| 3 | RF-IA-MCP-003 | Aviso e aceite antes de conectar | [spec](../acesso-por-mcp/RF-IA-MCP-003/web-app.md) | a fazer | pronta |  |
| 4 | RF-IA-MCP-006 | O que foi feito por MCP aparece em "Ações do assistente" | [spec](../acesso-por-mcp/RF-IA-MCP-006/web-app.md) | a fazer | pronta |  |
| 5 | RF-IA-MCP-007 | Ver e desconectar os clientes conectados | [spec](../acesso-por-mcp/RF-IA-MCP-007/web-app.md) | a fazer | pronta |  |
| 6 | RF-IA-TREINO-001 | Entrar e sair do modo treino | [spec](../acompanhamento-de-treino/RF-IA-TREINO-001/web-app.md) | a fazer | pronta |  |
| 7 | RF-IA-TREINO-002 | Painel do treino em andamento | [spec](../acompanhamento-de-treino/RF-IA-TREINO-002/web-app.md) | a fazer | pronta |  |
| 8 | RF-IA-TREINO-003 | Registrar a série por toque, por fala ou por texto | [spec](../acompanhamento-de-treino/RF-IA-TREINO-003/web-app.md) | a fazer | pronta |  |
| 9 | RF-IA-TREINO-004 | Descanso entre séries | [spec](../acompanhamento-de-treino/RF-IA-TREINO-004/web-app.md) | a fazer | pronta |  |
| 10 | RF-IA-TREINO-005 | Tirar dúvida do exercício | [spec](../acompanhamento-de-treino/RF-IA-TREINO-005/web-app.md) | a fazer | pronta |  |
| 11 | RF-IA-TREINO-006 | Andamento do treino e troca de exercício | [spec](../acompanhamento-de-treino/RF-IA-TREINO-006/web-app.md) | a fazer | pronta |  |
| 12 | RF-IA-TREINO-007 | Concluir ou descartar o treino | [spec](../acompanhamento-de-treino/RF-IA-TREINO-007/web-app.md) | a fazer | pronta |  |
| 13 | RF-IA-TREINO-008 | Modo treino sem conexão e retomada | [spec](../acompanhamento-de-treino/RF-IA-TREINO-008/web-app.md) | a fazer | pronta |  |
| 14 | RF-IA-CARDAPIO-001 | Gerar o cardápio da semana com pedidos | [spec](../cardapio-por-pedido/RF-IA-CARDAPIO-001/web-app.md) | a fazer | pronta |  |
| 15 | RF-IA-LIMITES-001 | Agir com as capacidades do usuário autenticado | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-001/web-app.md) | a fazer | pronta |  |
| 16 | RF-IA-LIMITES-004 | Níveis de confirmação | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-004/web-app.md) | implementada | pronta | Claude, thread Implementar o módulo do assistente |
| 17 | RF-IA-LIMITES-005 | Como a confirmação acontece | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-005/web-app.md) | implementada | pronta | Claude, thread Implementar o módulo do assistente |
| 18 | RF-IA-LIMITES-010 | Permissões atuais a cada pedido | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-010/web-app.md) | implementada | pronta | Claude, thread Implementar o módulo do assistente |
| 19 | RF-IA-LIMITES-011 | Pedidos em lote | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-011/web-app.md) | implementada | pronta | Claude, thread Implementar o módulo do assistente |
| 20 | RF-IA-LIMITES-013 | Tela "Ações do assistente" | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-013/web-app.md) | implementada | pronta | Claude, thread Implementar o módulo do assistente |
| 21 | RF-IA-LIMITES-014 | Limites em temas de saúde | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-014/web-app.md) | a fazer | pronta |  |
| 22 | RF-IA-LIMITES-015 | Limite de tentativas por pedido | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-015/web-app.md) | a fazer | pronta |  |
| 23 | RF-IA-CONVERSA-001 | Acesso ao assistente | [spec](../conversacao/RF-IA-CONVERSA-001/web-app.md) | implementada | pronta | Claude, thread Implementar o módulo do assistente |
| 24 | RF-IA-CONVERSA-004 | Referência a membros por nome e desambiguação | [spec](../conversacao/RF-IA-CONVERSA-004/web-app.md) | a fazer | pronta |  |
| 25 | RF-IA-CONVERSA-005 | Resultado da ação com cartão e atalho | [spec](../conversacao/RF-IA-CONVERSA-005/web-app.md) | a fazer | pronta |  |
| 26 | RF-IA-CONVERSA-006 | Sugestões iniciais conforme permissões | [spec](../conversacao/RF-IA-CONVERSA-006/web-app.md) | implementada | pronta | Claude, thread Implementar o módulo do assistente |
| 27 | RF-IA-CONVERSA-008 | Falha ao executar | [spec](../conversacao/RF-IA-CONVERSA-008/web-app.md) | implementada | pronta | Claude, thread Implementar o módulo do assistente |
| 28 | RF-IA-CONVERSA-009 | Histórico de conversas | [spec](../conversacao/RF-IA-CONVERSA-009/web-app.md) | implementada | pronta | Claude, thread Implementar o módulo do assistente |
| 29 | RF-IA-CONVERSA-010 | Ações que dependem do dispositivo | [spec](../conversacao/RF-IA-CONVERSA-010/web-app.md) | a fazer | pronta |  |
| 30 | RF-IA-CONVERSA-011 | Resposta em tempo real, com opção de parar | [spec](../conversacao/RF-IA-CONVERSA-011/web-app.md) | implementada | pronta | Claude, thread Implementar o módulo do assistente |
| 31 | RF-IA-CONVERSA-012 | Limite de uso atingido e assistente indisponível | [spec](../conversacao/RF-IA-CONVERSA-012/web-app.md) | implementada | pronta | Claude, thread Implementar o módulo do assistente |
| 32 | RF-IA-CONVERSA-013 | Sem conexão | [spec](../conversacao/RF-IA-CONVERSA-013/web-app.md) | implementada | pronta | Claude, thread Implementar o módulo do assistente |
| 33 | RF-IA-CONVERSA-014 | Foto na conversa | [spec](../conversacao/RF-IA-CONVERSA-014/web-app.md) | a fazer | pronta |  |
| 34 | RF-IA-CONVERSA-015 | Ditado por voz | [spec](../conversacao/RF-IA-CONVERSA-015/web-app.md) | a fazer | pronta |  |
| 35 | RF-IA-CONVERSA-016 | Cartões de visualização | [spec](../conversacao/RF-IA-CONVERSA-016/web-app.md) | a fazer | pronta |  |
| 36 | RF-IA-CONVERSA-017 | Avaliar a resposta | [spec](../conversacao/RF-IA-CONVERSA-017/web-app.md) | a fazer | pronta |  |
| 37 | RF-IA-CONVERSA-018 | Assistente pausado pela equipe | [spec](../conversacao/RF-IA-CONVERSA-018/web-app.md) | implementada | pronta | Claude, thread Implementar o módulo do assistente |
| 38 | RF-IA-PLANOS-001 | Sugerir e montar um plano de treino | [spec](../planos-de-treino/RF-IA-PLANOS-001/web-app.md) | a fazer | pronta |  |
| 39 | RF-IA-RECEITA-001 | Criar uma receita a partir de foto ou de texto | [spec](../receita-por-foto-ou-texto/RF-IA-RECEITA-001/web-app.md) | a fazer | pronta |  |
| 40 | RF-IA-REGISTRO-001 | Registrar uma refeição a partir de uma descrição livre | [spec](../registro-alimentar/RF-IA-REGISTRO-001/web-app.md) | a fazer | pronta |  |
