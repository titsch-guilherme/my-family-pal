---
id: ESP-FILA-WEB-TAR
status: gerado
afeta: [web-app]
atualizado: 2026-12-24
---

# Fila de `web-app` — 08-tarefas-e-calendario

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
| Checkbox | [Checkbox/web-app.md](../../00-design-system/Checkbox/web-app.md) | em implementação | pronta |
| Chip | [Chip/web-app.md](../../00-design-system/Chip/web-app.md) | a fazer | pronta |
| DatePicker | [DatePicker/web-app.md](../../00-design-system/DatePicker/web-app.md) | a fazer | pronta |
| EmptyState | [EmptyState/web-app.md](../../00-design-system/EmptyState/web-app.md) | em implementação | pronta |
| EventItem | [EventItem/web-app.md](../../00-design-system/EventItem/web-app.md) | a fazer | pronta |
| Field | [Field/web-app.md](../../00-design-system/Field/web-app.md) | em implementação | pronta |
| IconButton | [IconButton/web-app.md](../../00-design-system/IconButton/web-app.md) | em implementação | pronta |
| ListItem | [ListItem/web-app.md](../../00-design-system/ListItem/web-app.md) | em implementação | pronta |
| MonthGrid | [MonthGrid/web-app.md](../../00-design-system/MonthGrid/web-app.md) | a fazer | pronta |
| NavigationRail | [NavigationRail/web-app.md](../../00-design-system/NavigationRail/web-app.md) | a atualizar | pronta |
| ProgressBar | [ProgressBar/web-app.md](../../00-design-system/ProgressBar/web-app.md) | em implementação | pronta |
| SegmentedControl | [SegmentedControl/web-app.md](../../00-design-system/SegmentedControl/web-app.md) | a fazer | pronta |
| Sheet | [Sheet/web-app.md](../../00-design-system/Sheet/web-app.md) | a atualizar | pronta |
| Skeleton | [Skeleton/web-app.md](../../00-design-system/Skeleton/web-app.md) | implementada | pronta |
| Snackbar | [Snackbar/web-app.md](../../00-design-system/Snackbar/web-app.md) | a atualizar | pronta |
| StatGroup | [StatGroup/web-app.md](../../00-design-system/StatGroup/web-app.md) | a fazer | pronta |
| TabBar | [TabBar/web-app.md](../../00-design-system/TabBar/web-app.md) | em implementação | pronta |
| TaskItem | [TaskItem/web-app.md](../../00-design-system/TaskItem/web-app.md) | a fazer | pronta |
| TopBar | [TopBar/web-app.md](../../00-design-system/TopBar/web-app.md) | em implementação | pronta |
| Widget | [Widget/web-app.md](../../00-design-system/Widget/web-app.md) | a fazer | pronta |

## Requisitos

| # | RF | Título | Spec | Status | Prontidão | Responsável |
|---|---|---|---|---|---|---|
| 1 | RF-TAR-AGENDA-001 | Conectar uma conta do Google | [spec](../agendas-externas/RF-TAR-AGENDA-001/web-app.md) | a fazer | pronta |  |
| 2 | RF-TAR-AGENDA-002 | Assinar uma agenda por link | [spec](../agendas-externas/RF-TAR-AGENDA-002/web-app.md) | a fazer | pronta |  |
| 3 | RF-TAR-AGENDA-003 | Escolher agendas, donos e o que mostrar | [spec](../agendas-externas/RF-TAR-AGENDA-003/web-app.md) | a fazer | pronta |  |
| 4 | RF-TAR-AGENDA-004 | Manter as agendas atualizadas | [spec](../agendas-externas/RF-TAR-AGENDA-004/web-app.md) | a fazer | pronta |  |
| 5 | RF-TAR-AGENDA-005 | Avisar e reconectar quando a conexão cai | [spec](../agendas-externas/RF-TAR-AGENDA-005/web-app.md) | a fazer | pronta |  |
| 6 | RF-TAR-AGENDA-006 | Desconectar uma agenda ou conta | [spec](../agendas-externas/RF-TAR-AGENDA-006/web-app.md) | a fazer | pronta |  |
| 7 | RF-TAR-MODELO-001 | Guardar uma tarefa na caixa de tarefas | [spec](../caixa-de-tarefas/RF-TAR-MODELO-001/web-app.md) | a fazer | pronta |  |
| 8 | RF-TAR-MODELO-002 | Criar uma tarefa a partir da caixa | [spec](../caixa-de-tarefas/RF-TAR-MODELO-002/web-app.md) | a fazer | pronta |  |
| 9 | RF-TAR-MODELO-003 | Mudar e excluir modelos | [spec](../caixa-de-tarefas/RF-TAR-MODELO-003/web-app.md) | a fazer | pronta |  |
| 10 | RF-TAR-CALENDARIO-001 | Ver o calendário da família | [spec](../calendario-da-familia/RF-TAR-CALENDARIO-001/web-app.md) | a fazer | pronta |  |
| 11 | RF-TAR-CALENDARIO-002 | Criar um evento | [spec](../calendario-da-familia/RF-TAR-CALENDARIO-002/web-app.md) | a fazer | pronta |  |
| 12 | RF-TAR-CALENDARIO-003 | Editar e excluir um evento | [spec](../calendario-da-familia/RF-TAR-CALENDARIO-003/web-app.md) | a fazer | pronta |  |
| 13 | RF-TAR-CALENDARIO-004 | Filtrar o calendário | [spec](../calendario-da-familia/RF-TAR-CALENDARIO-004/web-app.md) | a fazer | pronta |  |
| 14 | RF-TAR-CALENDARIO-005 | Buscar no calendário | [spec](../calendario-da-familia/RF-TAR-CALENDARIO-005/web-app.md) | a fazer | pronta |  |
| 15 | RF-TAR-CALENDARIO-006 | Ver no calendário o que vem de outros módulos | [spec](../calendario-da-familia/RF-TAR-CALENDARIO-006/web-app.md) | a fazer | pronta |  |
| 16 | RF-TAR-CALENDARIO-007 | O calendário do dependente com conta | [spec](../calendario-da-familia/RF-TAR-CALENDARIO-007/web-app.md) | a fazer | pronta |  |
| 17 | RF-TAR-ESTRELA-001 | Dar estrelas a uma tarefa | [spec](../estrelas-e-recompensas/RF-TAR-ESTRELA-001/web-app.md) | a fazer | pronta |  |
| 18 | RF-TAR-ESTRELA-002 | Ganhar estrelas ao concluir | [spec](../estrelas-e-recompensas/RF-TAR-ESTRELA-002/web-app.md) | a fazer | pronta |  |
| 19 | RF-TAR-ESTRELA-003 | Ver as estrelas de um membro | [spec](../estrelas-e-recompensas/RF-TAR-ESTRELA-003/web-app.md) | a fazer | pronta |  |
| 20 | RF-TAR-ESTRELA-004 | Cadastrar recompensas | [spec](../estrelas-e-recompensas/RF-TAR-ESTRELA-004/web-app.md) | a fazer | pronta |  |
| 21 | RF-TAR-ESTRELA-005 | Resgatar uma recompensa | [spec](../estrelas-e-recompensas/RF-TAR-ESTRELA-005/web-app.md) | a fazer | pronta |  |
| 22 | RF-TAR-ESTRELA-006 | Ajustar estrelas à mão | [spec](../estrelas-e-recompensas/RF-TAR-ESTRELA-006/web-app.md) | a fazer | pronta |  |
| 23 | RF-TAR-HABITO-001 | Ver o histórico de um hábito | [spec](../habitos-e-cronometro/RF-TAR-HABITO-001/web-app.md) | a fazer | pronta |  |
| 24 | RF-TAR-HABITO-002 | Sequência e recorde | [spec](../habitos-e-cronometro/RF-TAR-HABITO-002/web-app.md) | a fazer | pronta |  |
| 25 | RF-TAR-HABITO-003 | Dar uma duração à tarefa | [spec](../habitos-e-cronometro/RF-TAR-HABITO-003/web-app.md) | a fazer | pronta |  |
| 26 | RF-TAR-HABITO-004 | Usar o cronômetro | [spec](../habitos-e-cronometro/RF-TAR-HABITO-004/web-app.md) | a fazer | pronta |  |
| 27 | RF-TAR-LEMBRETE-002 | Lembrar de uma tarefa doméstica com hora | [spec](../lembretes/RF-TAR-LEMBRETE-002/web-app.md) | a fazer | pronta |  |
| 28 | RF-TAR-LEMBRETE-003 | Lembrar de um evento | [spec](../lembretes/RF-TAR-LEMBRETE-003/web-app.md) | a fazer | pronta |  |
| 29 | RF-TAR-LEMBRETE-005 | Escolher quais lembretes receber | [spec](../lembretes/RF-TAR-LEMBRETE-005/web-app.md) | a fazer | pronta |  |
| 30 | RF-TAR-QUADRO-001 | Ver o dia de cada membro | [spec](../quadro-de-tarefas/RF-TAR-QUADRO-001/web-app.md) | a fazer | pronta |  |
| 31 | RF-TAR-QUADRO-002 | Navegar entre dias e ver a semana | [spec](../quadro-de-tarefas/RF-TAR-QUADRO-002/web-app.md) | a fazer | pronta |  |
| 32 | RF-TAR-QUADRO-003 | Filtrar o quadro | [spec](../quadro-de-tarefas/RF-TAR-QUADRO-003/web-app.md) | a fazer | pronta |  |
| 33 | RF-TAR-QUADRO-004 | Buscar uma tarefa | [spec](../quadro-de-tarefas/RF-TAR-QUADRO-004/web-app.md) | a fazer | pronta |  |
| 34 | RF-TAR-QUADRO-005 | Marcar e desmarcar como feita | [spec](../quadro-de-tarefas/RF-TAR-QUADRO-005/web-app.md) | a fazer | pronta |  |
| 35 | RF-TAR-QUADRO-006 | Pular uma vez | [spec](../quadro-de-tarefas/RF-TAR-QUADRO-006/web-app.md) | a fazer | pronta |  |
| 36 | RF-TAR-QUADRO-007 | Editar uma tarefa | [spec](../quadro-de-tarefas/RF-TAR-QUADRO-007/web-app.md) | a fazer | pronta |  |
| 37 | RF-TAR-QUADRO-008 | Excluir uma tarefa | [spec](../quadro-de-tarefas/RF-TAR-QUADRO-008/web-app.md) | a fazer | pronta |  |
| 38 | RF-TAR-QUADRO-009 | O quadro do dependente com conta | [spec](../quadro-de-tarefas/RF-TAR-QUADRO-009/web-app.md) | a fazer | pronta |  |
| 39 | RF-TAR-QUADRO-010 | Comemorar ao concluir todas as tarefas | [spec](../quadro-de-tarefas/RF-TAR-QUADRO-010/web-app.md) | a fazer | pronta |  |
| 40 | RF-TAR-ROTINA-001 | Criar uma rotina | [spec](../rotinas/RF-TAR-ROTINA-001/web-app.md) | a fazer | pronta |  |
| 41 | RF-TAR-ROTINA-002 | Rotina não feita passa em branco | [spec](../rotinas/RF-TAR-ROTINA-002/web-app.md) | a fazer | pronta |  |
| 42 | RF-TAR-ROTINA-003 | A mesma rotina para vários membros | [spec](../rotinas/RF-TAR-ROTINA-003/web-app.md) | a fazer | pronta |  |
| 43 | RF-TAR-CHORE-001 | Criar uma tarefa doméstica | [spec](../tarefas-domesticas/RF-TAR-CHORE-001/web-app.md) | a fazer | pronta |  |
| 44 | RF-TAR-CHORE-002 | Tarefa doméstica fica pendente até ser feita | [spec](../tarefas-domesticas/RF-TAR-CHORE-002/web-app.md) | a fazer | pronta |  |
| 45 | RF-TAR-CHORE-003 | O novo ciclo encerra a pendência anterior | [spec](../tarefas-domesticas/RF-TAR-CHORE-003/web-app.md) | a fazer | pronta |  |
| 46 | RF-TAR-CHORE-004 | Repetir a partir da conclusão | [spec](../tarefas-domesticas/RF-TAR-CHORE-004/web-app.md) | a fazer | pronta |  |
| 47 | RF-TAR-CHORE-005 | Deixar livre para quem puder fazer | [spec](../tarefas-domesticas/RF-TAR-CHORE-005/web-app.md) | a fazer | pronta |  |
| 48 | RF-TAR-CHORE-006 | Dar a tarefa a mais de um membro | [spec](../tarefas-domesticas/RF-TAR-CHORE-006/web-app.md) | a fazer | pronta |  |
| 49 | RF-TAR-CHORE-007 | Revezar entre membros | [spec](../tarefas-domesticas/RF-TAR-CHORE-007/web-app.md) | a fazer | pronta |  |
