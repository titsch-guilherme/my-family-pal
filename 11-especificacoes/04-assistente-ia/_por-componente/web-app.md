---
id: ESP-FILA-WEB-IA
status: gerado
afeta: [web-app]
atualizado: 2026-12-13
---

# Fila de `web-app` — 04-assistente-ia

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Tudo o que `web-app` precisa implementar neste módulo, na ordem sugerida. Pegue a primeira spec `a fazer` e `pronta`, marque `em implementação` com o seu nome (`especificacao.py status <RF> web-app "em implementação" --responsavel <quem>`) e siga a spec.

## Design system (web-app)

Implemente antes das telas que os usam (podem ser feitos em paralelo entre si).

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| Avatar | [Avatar/web-app.md](../../00-design-system/Avatar/web-app.md) | em implementação | pronta |
| Badge | [Badge/web-app.md](../../00-design-system/Badge/web-app.md) | em implementação | pronta |
| Banner | [Banner/web-app.md](../../00-design-system/Banner/web-app.md) | em implementação | pronta |
| Button | [Button/web-app.md](../../00-design-system/Button/web-app.md) | em implementação | pronta |
| ChatBubble | [ChatBubble/web-app.md](../../00-design-system/ChatBubble/web-app.md) | a fazer | pronta |
| Checkbox | [Checkbox/web-app.md](../../00-design-system/Checkbox/web-app.md) | em implementação | pronta |
| Chip | [Chip/web-app.md](../../00-design-system/Chip/web-app.md) | a fazer | pronta |
| Composer | [Composer/web-app.md](../../00-design-system/Composer/web-app.md) | a fazer | pronta |
| ConfirmCard | [ConfirmCard/web-app.md](../../00-design-system/ConfirmCard/web-app.md) | a fazer | pronta |
| EmptyState | [EmptyState/web-app.md](../../00-design-system/EmptyState/web-app.md) | em implementação | pronta |
| IconButton | [IconButton/web-app.md](../../00-design-system/IconButton/web-app.md) | em implementação | pronta |
| ListItem | [ListItem/web-app.md](../../00-design-system/ListItem/web-app.md) | em implementação | pronta |
| NavigationRail | [NavigationRail/web-app.md](../../00-design-system/NavigationRail/web-app.md) | em implementação | pronta |
| ProposalCard | [ProposalCard/web-app.md](../../00-design-system/ProposalCard/web-app.md) | a fazer | bloqueada |
| RestTimer | [RestTimer/web-app.md](../../00-design-system/RestTimer/web-app.md) | a fazer | pronta |
| Snackbar | [Snackbar/web-app.md](../../00-design-system/Snackbar/web-app.md) | em implementação | pronta |
| StatGroup | [StatGroup/web-app.md](../../00-design-system/StatGroup/web-app.md) | a fazer | pronta |
| StepProgress | [StepProgress/web-app.md](../../00-design-system/StepProgress/web-app.md) | a fazer | pronta |
| TabBar | [TabBar/web-app.md](../../00-design-system/TabBar/web-app.md) | em implementação | pronta |
| TopBar | [TopBar/web-app.md](../../00-design-system/TopBar/web-app.md) | em implementação | pronta |
| ViewCard | [ViewCard/web-app.md](../../00-design-system/ViewCard/web-app.md) | a fazer | bloqueada |
| WorkoutCoach | [WorkoutCoach/web-app.md](../../00-design-system/WorkoutCoach/web-app.md) | a fazer | bloqueada |

## Requisitos

| # | RF | Título | Spec | Status | Prontidão | Responsável |
|---|---|---|---|---|---|---|
| 1 | RF-IA-CARDAPIO-001 | Gerar o cardápio da semana com pedidos | [spec](../cardapio-por-pedido/RF-IA-CARDAPIO-001/web-app.md) | a fazer | bloqueada |  |
| 2 | RF-IA-LIMITES-001 | Agir com as capacidades do usuário autenticado | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-001/web-app.md) | a fazer | bloqueada |  |
| 3 | RF-IA-LIMITES-004 | Níveis de confirmação | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-004/web-app.md) | a fazer | bloqueada |  |
| 4 | RF-IA-LIMITES-005 | Como a confirmação acontece | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-005/web-app.md) | a fazer | bloqueada |  |
| 5 | RF-IA-LIMITES-010 | Permissões atuais a cada pedido | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-010/web-app.md) | a fazer | bloqueada |  |
| 6 | RF-IA-LIMITES-011 | Pedidos em lote | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-011/web-app.md) | a fazer | bloqueada |  |
| 7 | RF-IA-LIMITES-013 | Tela "Ações do assistente" | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-013/web-app.md) | a fazer | bloqueada |  |
| 8 | RF-IA-LIMITES-014 | Limites em temas de saúde | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-014/web-app.md) | a fazer | bloqueada |  |
| 9 | RF-IA-CONVERSA-001 | Acesso ao assistente | [spec](../conversacao/RF-IA-CONVERSA-001/web-app.md) | a fazer | bloqueada |  |
| 10 | RF-IA-CONVERSA-004 | Referência a membros por nome e desambiguação | [spec](../conversacao/RF-IA-CONVERSA-004/web-app.md) | a fazer | bloqueada |  |
| 11 | RF-IA-CONVERSA-005 | Resultado da ação com cartão e atalho | [spec](../conversacao/RF-IA-CONVERSA-005/web-app.md) | a fazer | bloqueada |  |
| 12 | RF-IA-CONVERSA-006 | Sugestões iniciais conforme permissões | [spec](../conversacao/RF-IA-CONVERSA-006/web-app.md) | a fazer | bloqueada |  |
| 13 | RF-IA-CONVERSA-008 | Falha ao executar | [spec](../conversacao/RF-IA-CONVERSA-008/web-app.md) | a fazer | bloqueada |  |
| 14 | RF-IA-CONVERSA-009 | Histórico de conversas | [spec](../conversacao/RF-IA-CONVERSA-009/web-app.md) | a fazer | bloqueada |  |
| 15 | RF-IA-CONVERSA-010 | Ações que dependem do dispositivo | [spec](../conversacao/RF-IA-CONVERSA-010/web-app.md) | a fazer | bloqueada |  |
| 16 | RF-IA-CONVERSA-011 | Resposta em tempo real, com opção de parar | [spec](../conversacao/RF-IA-CONVERSA-011/web-app.md) | a fazer | bloqueada |  |
| 17 | RF-IA-CONVERSA-012 | Limite de uso atingido e assistente indisponível | [spec](../conversacao/RF-IA-CONVERSA-012/web-app.md) | a fazer | bloqueada |  |
| 18 | RF-IA-CONVERSA-013 | Sem conexão | [spec](../conversacao/RF-IA-CONVERSA-013/web-app.md) | a fazer | bloqueada |  |
| 19 | RF-IA-PLANOS-001 | Sugerir e montar um plano de treino | [spec](../planos-de-treino/RF-IA-PLANOS-001/web-app.md) | a fazer | bloqueada |  |
| 20 | RF-IA-RECEITA-001 | Criar uma receita a partir de foto ou de texto | [spec](../receita-por-foto-ou-texto/RF-IA-RECEITA-001/web-app.md) | a fazer | bloqueada |  |
| 21 | RF-IA-REGISTRO-001 | Registrar uma refeição a partir de uma descrição livre | [spec](../registro-alimentar/RF-IA-REGISTRO-001/web-app.md) | a fazer | bloqueada |  |
