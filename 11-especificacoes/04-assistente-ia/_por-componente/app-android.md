---
id: ESP-FILA-AND-IA
status: gerado
afeta: [app-android]
atualizado: 2026-12-22
---

# Fila de `app-android` — 04-assistente-ia

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Tudo o que `app-android` precisa implementar neste módulo, na ordem sugerida. Pegue a primeira spec `a fazer` e `pronta`, marque `em implementação` com o seu nome (`especificacao.py status <RF> app-android "em implementação" --responsavel <quem>`) e siga a spec.

## Design system (app-android)

Implemente antes das telas que os usam (podem ser feitos em paralelo entre si).

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| ActionDock | [ActionDock/app-android.md](../../00-design-system/ActionDock/app-android.md) | a atualizar | pronta |
| Avatar | [Avatar/app-android.md](../../00-design-system/Avatar/app-android.md) | em implementação | pronta |
| Badge | [Badge/app-android.md](../../00-design-system/Badge/app-android.md) | em implementação | pronta |
| Banner | [Banner/app-android.md](../../00-design-system/Banner/app-android.md) | em implementação | pronta |
| Button | [Button/app-android.md](../../00-design-system/Button/app-android.md) | em implementação | pronta |
| Card | [Card/app-android.md](../../00-design-system/Card/app-android.md) | a atualizar | pronta |
| ChatBubble | [ChatBubble/app-android.md](../../00-design-system/ChatBubble/app-android.md) | a fazer | pronta |
| Checkbox | [Checkbox/app-android.md](../../00-design-system/Checkbox/app-android.md) | em implementação | pronta |
| Chip | [Chip/app-android.md](../../00-design-system/Chip/app-android.md) | a fazer | pronta |
| Composer | [Composer/app-android.md](../../00-design-system/Composer/app-android.md) | a fazer | pronta |
| ConfirmCard | [ConfirmCard/app-android.md](../../00-design-system/ConfirmCard/app-android.md) | a fazer | pronta |
| EmptyState | [EmptyState/app-android.md](../../00-design-system/EmptyState/app-android.md) | em implementação | pronta |
| Field | [Field/app-android.md](../../00-design-system/Field/app-android.md) | em implementação | pronta |
| IconButton | [IconButton/app-android.md](../../00-design-system/IconButton/app-android.md) | em implementação | pronta |
| ListItem | [ListItem/app-android.md](../../00-design-system/ListItem/app-android.md) | em implementação | pronta |
| NavigationRail | [NavigationRail/app-android.md](../../00-design-system/NavigationRail/app-android.md) | a atualizar | pronta |
| ProposalCard | [ProposalCard/app-android.md](../../00-design-system/ProposalCard/app-android.md) | a fazer | pronta |
| RestTimer | [RestTimer/app-android.md](../../00-design-system/RestTimer/app-android.md) | a fazer | pronta |
| Snackbar | [Snackbar/app-android.md](../../00-design-system/Snackbar/app-android.md) | em implementação | pronta |
| StatGroup | [StatGroup/app-android.md](../../00-design-system/StatGroup/app-android.md) | a fazer | pronta |
| StepProgress | [StepProgress/app-android.md](../../00-design-system/StepProgress/app-android.md) | a fazer | pronta |
| TabBar | [TabBar/app-android.md](../../00-design-system/TabBar/app-android.md) | em implementação | pronta |
| TopBar | [TopBar/app-android.md](../../00-design-system/TopBar/app-android.md) | em implementação | pronta |
| ViewCard | [ViewCard/app-android.md](../../00-design-system/ViewCard/app-android.md) | a fazer | pronta |
| WorkoutCoach | [WorkoutCoach/app-android.md](../../00-design-system/WorkoutCoach/app-android.md) | a fazer | pronta |

## Requisitos

| # | RF | Título | Spec | Status | Prontidão | Responsável |
|---|---|---|---|---|---|---|
| 1 | RF-IA-MCP-001 | Só o membro liberado usa o MCP | [spec](../acesso-por-mcp/RF-IA-MCP-001/app-android.md) | a fazer | bloqueada |  |
| 2 | RF-IA-MCP-002 | Conectar um cliente de IA com a conta do app | [spec](../acesso-por-mcp/RF-IA-MCP-002/app-android.md) | a fazer | bloqueada |  |
| 3 | RF-IA-MCP-003 | Aviso e aceite antes de conectar | [spec](../acesso-por-mcp/RF-IA-MCP-003/app-android.md) | a fazer | bloqueada |  |
| 4 | RF-IA-MCP-006 | O que foi feito por MCP aparece em "Ações do assistente" | [spec](../acesso-por-mcp/RF-IA-MCP-006/app-android.md) | a fazer | bloqueada |  |
| 5 | RF-IA-MCP-007 | Ver e desconectar os clientes conectados | [spec](../acesso-por-mcp/RF-IA-MCP-007/app-android.md) | a fazer | bloqueada |  |
| 6 | RF-IA-TREINO-001 | Entrar e sair do modo treino | [spec](../acompanhamento-de-treino/RF-IA-TREINO-001/app-android.md) | a fazer | bloqueada |  |
| 7 | RF-IA-TREINO-002 | Painel do treino em andamento | [spec](../acompanhamento-de-treino/RF-IA-TREINO-002/app-android.md) | a fazer | pronta |  |
| 8 | RF-IA-TREINO-003 | Registrar a série por toque, por fala ou por texto | [spec](../acompanhamento-de-treino/RF-IA-TREINO-003/app-android.md) | a fazer | bloqueada |  |
| 9 | RF-IA-TREINO-004 | Descanso entre séries | [spec](../acompanhamento-de-treino/RF-IA-TREINO-004/app-android.md) | a fazer | pronta |  |
| 10 | RF-IA-TREINO-005 | Tirar dúvida do exercício | [spec](../acompanhamento-de-treino/RF-IA-TREINO-005/app-android.md) | a fazer | pronta |  |
| 11 | RF-IA-TREINO-006 | Andamento do treino e troca de exercício | [spec](../acompanhamento-de-treino/RF-IA-TREINO-006/app-android.md) | a fazer | pronta |  |
| 12 | RF-IA-TREINO-007 | Concluir ou descartar o treino | [spec](../acompanhamento-de-treino/RF-IA-TREINO-007/app-android.md) | a fazer | bloqueada |  |
| 13 | RF-IA-TREINO-008 | Modo treino sem conexão e retomada | [spec](../acompanhamento-de-treino/RF-IA-TREINO-008/app-android.md) | a fazer | pronta |  |
| 14 | RF-IA-CARDAPIO-001 | Gerar o cardápio da semana com pedidos | [spec](../cardapio-por-pedido/RF-IA-CARDAPIO-001/app-android.md) | a fazer | bloqueada |  |
| 15 | RF-IA-LIMITES-001 | Agir com as capacidades do usuário autenticado | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-001/app-android.md) | a fazer | bloqueada |  |
| 16 | RF-IA-LIMITES-004 | Níveis de confirmação | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-004/app-android.md) | a fazer | bloqueada |  |
| 17 | RF-IA-LIMITES-005 | Como a confirmação acontece | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-005/app-android.md) | a fazer | bloqueada |  |
| 18 | RF-IA-LIMITES-010 | Permissões atuais a cada pedido | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-010/app-android.md) | a fazer | bloqueada |  |
| 19 | RF-IA-LIMITES-011 | Pedidos em lote | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-011/app-android.md) | a fazer | bloqueada |  |
| 20 | RF-IA-LIMITES-013 | Tela "Ações do assistente" | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-013/app-android.md) | a fazer | pronta |  |
| 21 | RF-IA-LIMITES-014 | Limites em temas de saúde | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-014/app-android.md) | a fazer | bloqueada |  |
| 22 | RF-IA-LIMITES-015 | Limite de tentativas por pedido | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-015/app-android.md) | a fazer | bloqueada |  |
| 23 | RF-IA-CONVERSA-001 | Acesso ao assistente | [spec](../conversacao/RF-IA-CONVERSA-001/app-android.md) | a fazer | pronta |  |
| 24 | RF-IA-CONVERSA-004 | Referência a membros por nome e desambiguação | [spec](../conversacao/RF-IA-CONVERSA-004/app-android.md) | a fazer | pronta |  |
| 25 | RF-IA-CONVERSA-005 | Resultado da ação com cartão e atalho | [spec](../conversacao/RF-IA-CONVERSA-005/app-android.md) | a fazer | bloqueada |  |
| 26 | RF-IA-CONVERSA-006 | Sugestões iniciais conforme permissões | [spec](../conversacao/RF-IA-CONVERSA-006/app-android.md) | a fazer | pronta |  |
| 27 | RF-IA-CONVERSA-008 | Falha ao executar | [spec](../conversacao/RF-IA-CONVERSA-008/app-android.md) | a fazer | bloqueada |  |
| 28 | RF-IA-CONVERSA-009 | Histórico de conversas | [spec](../conversacao/RF-IA-CONVERSA-009/app-android.md) | a fazer | pronta |  |
| 29 | RF-IA-CONVERSA-010 | Ações que dependem do dispositivo | [spec](../conversacao/RF-IA-CONVERSA-010/app-android.md) | a fazer | pronta |  |
| 30 | RF-IA-CONVERSA-011 | Resposta em tempo real, com opção de parar | [spec](../conversacao/RF-IA-CONVERSA-011/app-android.md) | a fazer | pronta |  |
| 31 | RF-IA-CONVERSA-012 | Limite de uso atingido e assistente indisponível | [spec](../conversacao/RF-IA-CONVERSA-012/app-android.md) | a fazer | bloqueada |  |
| 32 | RF-IA-CONVERSA-013 | Sem conexão | [spec](../conversacao/RF-IA-CONVERSA-013/app-android.md) | a fazer | pronta |  |
| 33 | RF-IA-CONVERSA-014 | Foto na conversa | [spec](../conversacao/RF-IA-CONVERSA-014/app-android.md) | a fazer | pronta |  |
| 34 | RF-IA-CONVERSA-015 | Ditado por voz | [spec](../conversacao/RF-IA-CONVERSA-015/app-android.md) | a fazer | pronta |  |
| 35 | RF-IA-CONVERSA-016 | Cartões de visualização | [spec](../conversacao/RF-IA-CONVERSA-016/app-android.md) | a fazer | bloqueada |  |
| 36 | RF-IA-CONVERSA-017 | Avaliar a resposta | [spec](../conversacao/RF-IA-CONVERSA-017/app-android.md) | a fazer | pronta |  |
| 37 | RF-IA-CONVERSA-018 | Assistente pausado pela equipe | [spec](../conversacao/RF-IA-CONVERSA-018/app-android.md) | a fazer | bloqueada |  |
| 38 | RF-IA-PLANOS-001 | Sugerir e montar um plano de treino | [spec](../planos-de-treino/RF-IA-PLANOS-001/app-android.md) | a fazer | bloqueada |  |
| 39 | RF-IA-RECEITA-001 | Criar uma receita a partir de foto ou de texto | [spec](../receita-por-foto-ou-texto/RF-IA-RECEITA-001/app-android.md) | a fazer | pronta |  |
| 40 | RF-IA-REGISTRO-001 | Registrar uma refeição a partir de uma descrição livre | [spec](../registro-alimentar/RF-IA-REGISTRO-001/app-android.md) | a fazer | bloqueada |  |
