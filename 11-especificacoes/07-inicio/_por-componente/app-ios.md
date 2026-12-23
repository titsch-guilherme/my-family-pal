---
id: ESP-FILA-IOS-INI
status: gerado
afeta: [app-ios]
atualizado: 2026-12-22
---

# Fila de `app-ios` — 07-inicio

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Tudo o que `app-ios` precisa implementar neste módulo, na ordem sugerida. Pegue a primeira spec `a fazer` e `pronta`, marque `em implementação` com o seu nome (`especificacao.py status <RF> app-ios "em implementação" --responsavel <quem>`) e siga a spec.

## Design system (app-ios)

Implemente antes das telas que os usam (podem ser feitos em paralelo entre si).

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| Avatar | [Avatar/app-ios.md](../../00-design-system/Avatar/app-ios.md) | em implementação | pronta |
| Badge | [Badge/app-ios.md](../../00-design-system/Badge/app-ios.md) | em implementação | pronta |
| Banner | [Banner/app-ios.md](../../00-design-system/Banner/app-ios.md) | em implementação | pronta |
| Button | [Button/app-ios.md](../../00-design-system/Button/app-ios.md) | em implementação | pronta |
| Card | [Card/app-ios.md](../../00-design-system/Card/app-ios.md) | a atualizar | pronta |
| Composer | [Composer/app-ios.md](../../00-design-system/Composer/app-ios.md) | a fazer | pronta |
| EnergySummaryCompact | [EnergySummaryCompact/app-ios.md](../../00-design-system/EnergySummaryCompact/app-ios.md) | a fazer | pronta |
| IconButton | [IconButton/app-ios.md](../../00-design-system/IconButton/app-ios.md) | em implementação | pronta |
| ListItem | [ListItem/app-ios.md](../../00-design-system/ListItem/app-ios.md) | em implementação | pronta |
| NavigationRail | [NavigationRail/app-ios.md](../../00-design-system/NavigationRail/app-ios.md) | a atualizar | pronta |
| SegmentedControl | [SegmentedControl/app-ios.md](../../00-design-system/SegmentedControl/app-ios.md) | a fazer | pronta |
| SetupGuide | [SetupGuide/app-ios.md](../../00-design-system/SetupGuide/app-ios.md) | a fazer | pronta |
| Snackbar | [Snackbar/app-ios.md](../../00-design-system/Snackbar/app-ios.md) | em implementação | pronta |
| TabBar | [TabBar/app-ios.md](../../00-design-system/TabBar/app-ios.md) | em implementação | pronta |
| TopBar | [TopBar/app-ios.md](../../00-design-system/TopBar/app-ios.md) | em implementação | pronta |
| Widget | [Widget/app-ios.md](../../00-design-system/Widget/app-ios.md) | a fazer | pronta |

## Requisitos

| # | RF | Título | Spec | Status | Prontidão | Responsável |
|---|---|---|---|---|---|---|
| 1 | RF-INI-ATALHO-001 | Atalhos no Início | [spec](../atalhos/RF-INI-ATALHO-001/app-ios.md) | a fazer | bloqueada |  |
| 2 | RF-INI-ATALHO-002 | Escolher os atalhos junto com a navegação | [spec](../atalhos/RF-INI-ATALHO-002/app-ios.md) | a fazer | pronta |  |
| 3 | RF-INI-ATALHO-003 | Atalhos padrão | [spec](../atalhos/RF-INI-ATALHO-003/app-ios.md) | a fazer | bloqueada |  |
| 4 | RF-INI-PAINEL-001 | Painel de widgets em três formatos | [spec](../painel-da-familia/RF-INI-PAINEL-001/app-ios.md) | a fazer | bloqueada |  |
| 5 | RF-INI-PAINEL-002 | Widget Diário da família | [spec](../painel-da-familia/RF-INI-PAINEL-002/app-ios.md) | a fazer | bloqueada |  |
| 6 | RF-INI-PAINEL-003 | Widget Cardápio de hoje | [spec](../painel-da-familia/RF-INI-PAINEL-003/app-ios.md) | a fazer | bloqueada |  |
| 7 | RF-INI-PAINEL-004 | Widget Treino de hoje | [spec](../painel-da-familia/RF-INI-PAINEL-004/app-ios.md) | a fazer | bloqueada |  |
| 8 | RF-INI-PAINEL-005 | Widget Semana de treinos | [spec](../painel-da-familia/RF-INI-PAINEL-005/app-ios.md) | a fazer | bloqueada |  |
| 9 | RF-INI-PAINEL-006 | Widget Objetivos | [spec](../painel-da-familia/RF-INI-PAINEL-006/app-ios.md) | a fazer | bloqueada |  |
| 10 | RF-INI-PAINEL-007 | Dia completo de cada membro | [spec](../painel-da-familia/RF-INI-PAINEL-007/app-ios.md) | a fazer | bloqueada |  |
| 11 | RF-INI-PAINEL-008 | Sequência de dias completos | [spec](../painel-da-familia/RF-INI-PAINEL-008/app-ios.md) | a fazer | bloqueada |  |
| 12 | RF-INI-PAINEL-009 | Estados vazio, em andamento e feito | [spec](../painel-da-familia/RF-INI-PAINEL-009/app-ios.md) | a fazer | bloqueada |  |
| 13 | RF-INI-PAINEL-010 | Dados de todos os membros que o usuário pode ver | [spec](../painel-da-familia/RF-INI-PAINEL-010/app-ios.md) | a fazer | bloqueada |  |
| 14 | RF-INI-PAINEL-011 | Resumo do dia de quem está usando | [spec](../painel-da-familia/RF-INI-PAINEL-011/app-ios.md) | a fazer | bloqueada |  |
| 15 | RF-INI-PAINEL-012 | Widget Cardápio da semana | [spec](../painel-da-familia/RF-INI-PAINEL-012/app-ios.md) | a fazer | bloqueada |  |
| 16 | RF-INI-PASSOS-001 | Sugerir os primeiros passos | [spec](../primeiros-passos/RF-INI-PASSOS-001/app-ios.md) | a fazer | bloqueada |  |
| 17 | RF-INI-PASSOS-002 | Passo feito some da lista | [spec](../primeiros-passos/RF-INI-PASSOS-002/app-ios.md) | a fazer | bloqueada |  |
| 18 | RF-INI-PASSOS-003 | Dispensar os primeiros passos | [spec](../primeiros-passos/RF-INI-PASSOS-003/app-ios.md) | a fazer | bloqueada |  |
| 19 | RF-INI-PASSOS-004 | Guia por módulo no Início | [spec](../primeiros-passos/RF-INI-PASSOS-004/app-ios.md) | a fazer | bloqueada |  |
| 20 | RF-INI-RESUMO-001 | Saudação com o nome e a data | [spec](../resumo-do-dia/RF-INI-RESUMO-001/app-ios.md) | a fazer | bloqueada |  |
| 21 | RF-INI-RESUMO-002 | Pilha de avisos que pedem ação | [spec](../resumo-do-dia/RF-INI-RESUMO-002/app-ios.md) | a fazer | bloqueada |  |
| 22 | RF-INI-RESUMO-003 | Próxima refeição da família | [spec](../resumo-do-dia/RF-INI-RESUMO-003/app-ios.md) | a fazer | bloqueada |  |
| 23 | RF-INI-RESUMO-004 | Próximo treino de quem está usando | [spec](../resumo-do-dia/RF-INI-RESUMO-004/app-ios.md) | a fazer | bloqueada |  |
| 24 | RF-INI-RESUMO-005 | Atalho para o assistente | [spec](../resumo-do-dia/RF-INI-RESUMO-005/app-ios.md) | a fazer | bloqueada |  |
| 25 | RF-INI-RESUMO-006 | Sem módulos "em breve" no app | [spec](../resumo-do-dia/RF-INI-RESUMO-006/app-ios.md) | a fazer | bloqueada |  |
| 26 | RF-INI-RESUMO-007 | Carregamento, erro e sem conexão | [spec](../resumo-do-dia/RF-INI-RESUMO-007/app-ios.md) | a fazer | bloqueada |  |
| 27 | RF-INI-RESUMO-008 | Layout por tamanho de tela | [spec](../resumo-do-dia/RF-INI-RESUMO-008/app-ios.md) | a fazer | bloqueada |  |
