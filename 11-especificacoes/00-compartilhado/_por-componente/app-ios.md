---
id: ESP-FILA-IOS-APP
status: gerado
afeta: [app-ios]
atualizado: 2026-12-17
---

# Fila de `app-ios` — 00-compartilhado

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Tudo o que `app-ios` precisa implementar neste módulo, na ordem sugerida. Pegue a primeira spec `a fazer` e `pronta`, marque `em implementação` com o seu nome (`especificacao.py status <RF> app-ios "em implementação" --responsavel <quem>`) e siga a spec.

## Design system (app-ios)

Implemente antes das telas que os usam (podem ser feitos em paralelo entre si).

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| ActionDock | [ActionDock/app-ios.md](../../00-design-system/ActionDock/app-ios.md) | a atualizar | pronta |
| Avatar | [Avatar/app-ios.md](../../00-design-system/Avatar/app-ios.md) | em implementação | pronta |
| Badge | [Badge/app-ios.md](../../00-design-system/Badge/app-ios.md) | em implementação | pronta |
| Banner | [Banner/app-ios.md](../../00-design-system/Banner/app-ios.md) | em implementação | pronta |
| Button | [Button/app-ios.md](../../00-design-system/Button/app-ios.md) | em implementação | pronta |
| Checkbox | [Checkbox/app-ios.md](../../00-design-system/Checkbox/app-ios.md) | em implementação | pronta |
| Chip | [Chip/app-ios.md](../../00-design-system/Chip/app-ios.md) | a fazer | pronta |
| Field | [Field/app-ios.md](../../00-design-system/Field/app-ios.md) | em implementação | pronta |
| IconButton | [IconButton/app-ios.md](../../00-design-system/IconButton/app-ios.md) | em implementação | pronta |
| ListItem | [ListItem/app-ios.md](../../00-design-system/ListItem/app-ios.md) | em implementação | pronta |
| NavigationRail | [NavigationRail/app-ios.md](../../00-design-system/NavigationRail/app-ios.md) | a atualizar | pronta |
| ProgressBar | [ProgressBar/app-ios.md](../../00-design-system/ProgressBar/app-ios.md) | em implementação | pronta |
| RestTimer | [RestTimer/app-ios.md](../../00-design-system/RestTimer/app-ios.md) | a fazer | pronta |
| SegmentedControl | [SegmentedControl/app-ios.md](../../00-design-system/SegmentedControl/app-ios.md) | a fazer | pronta |
| SetRow | [SetRow/app-ios.md](../../00-design-system/SetRow/app-ios.md) | a fazer | pronta |
| Sheet | [Sheet/app-ios.md](../../00-design-system/Sheet/app-ios.md) | a atualizar | pronta |
| Skeleton | [Skeleton/app-ios.md](../../00-design-system/Skeleton/app-ios.md) | a fazer | pronta |
| Snackbar | [Snackbar/app-ios.md](../../00-design-system/Snackbar/app-ios.md) | em implementação | pronta |
| TabBar | [TabBar/app-ios.md](../../00-design-system/TabBar/app-ios.md) | em implementação | pronta |
| TopBar | [TopBar/app-ios.md](../../00-design-system/TopBar/app-ios.md) | em implementação | pronta |

## Requisitos

| # | RF | Título | Spec | Status | Prontidão | Responsável |
|---|---|---|---|---|---|---|
| 1 | RF-APP-DADOS-001 | Abrir com o que está guardado e atualizar sozinho | [spec](../dados-e-conexao/RF-APP-DADOS-001/app-ios.md) | a atualizar | bloqueada | thread do lote 1 |
| 2 | RF-APP-DADOS-002 | Puxar para atualizar | [spec](../dados-e-conexao/RF-APP-DADOS-002/app-ios.md) | a atualizar | bloqueada |  |
| 3 | RF-APP-DADOS-003 | Sem conexão: a tela continua legível | [spec](../dados-e-conexao/RF-APP-DADOS-003/app-ios.md) | a atualizar | bloqueada |  |
| 4 | RF-APP-DADOS-004 | Sem conexão: ações da família ficam indisponíveis | [spec](../dados-e-conexao/RF-APP-DADOS-004/app-ios.md) | a atualizar | bloqueada |  |
| 5 | RF-APP-DADOS-005 | Preferências e trabalho em andamento sem conexão | [spec](../dados-e-conexao/RF-APP-DADOS-005/app-ios.md) | a fazer | bloqueada |  |
| 6 | RF-APP-DADOS-006 | Voltar de uma criação atualiza a tela de origem | [spec](../dados-e-conexao/RF-APP-DADOS-006/app-ios.md) | a atualizar | bloqueada | thread lote 1 (PR 233) |
| 7 | RF-APP-NAV-001 | Destinos principais e ordem padrão | [spec](../navegacao-principal/RF-APP-NAV-001/app-ios.md) | a atualizar | bloqueada |  |
| 8 | RF-APP-NAV-002 | Forma da navegação pela largura da janela | [spec](../navegacao-principal/RF-APP-NAV-002/app-ios.md) | a atualizar | bloqueada |  |
| 9 | RF-APP-NAV-003 | Trocar de destino sem perder o lugar | [spec](../navegacao-principal/RF-APP-NAV-003/app-ios.md) | a atualizar | bloqueada |  |
| 10 | RF-APP-NAV-004 | Destino atual visível e anunciado | [spec](../navegacao-principal/RF-APP-NAV-004/app-ios.md) | a atualizar | bloqueada |  |
| 11 | RF-APP-NAV-005 | Onde a navegação aparece e onde some | [spec](../navegacao-principal/RF-APP-NAV-005/app-ios.md) | a atualizar | bloqueada |  |
| 12 | RF-APP-NAV-006 | Selo de atenção num destino | [spec](../navegacao-principal/RF-APP-NAV-006/app-ios.md) | a atualizar | bloqueada |  |
| 13 | RF-APP-NAV-007 | Seções dentro de um destino, com voltar entre seções | [spec](../navegacao-principal/RF-APP-NAV-007/app-ios.md) | a atualizar | bloqueada |  |
| 14 | RF-APP-NAV-008 | Mesma navegação para o dependente | [spec](../navegacao-principal/RF-APP-NAV-008/app-ios.md) | a atualizar | bloqueada |  |
| 15 | RF-APP-NAV-010 | Ordem dos destinos configurável e item "Mais" | [spec](../navegacao-principal/RF-APP-NAV-010/app-ios.md) | a atualizar | bloqueada |  |
| 16 | RF-APP-TELA-001 | Teclado aberto: campo e ação principal visíveis | [spec](../teclado-e-folhas/RF-APP-TELA-001/app-ios.md) | a fazer | bloqueada |  |
| 17 | RF-APP-TELA-002 | Folha que fecha ao arrastar e acompanha o teclado | [spec](../teclado-e-folhas/RF-APP-TELA-002/app-ios.md) | a fazer | bloqueada |  |
