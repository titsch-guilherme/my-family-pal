---
id: ESP-FILA-WEB-APP
status: gerado
afeta: [web-app]
atualizado: 2026-12-17
---

# Fila de `web-app` — 00-compartilhado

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
| Field | [Field/web-app.md](../../00-design-system/Field/web-app.md) | em implementação | pronta |
| IconButton | [IconButton/web-app.md](../../00-design-system/IconButton/web-app.md) | em implementação | pronta |
| ListItem | [ListItem/web-app.md](../../00-design-system/ListItem/web-app.md) | em implementação | pronta |
| NavigationRail | [NavigationRail/web-app.md](../../00-design-system/NavigationRail/web-app.md) | a atualizar | pronta |
| ProgressBar | [ProgressBar/web-app.md](../../00-design-system/ProgressBar/web-app.md) | em implementação | pronta |
| RestTimer | [RestTimer/web-app.md](../../00-design-system/RestTimer/web-app.md) | a fazer | pronta |
| SegmentedControl | [SegmentedControl/web-app.md](../../00-design-system/SegmentedControl/web-app.md) | a fazer | pronta |
| SetRow | [SetRow/web-app.md](../../00-design-system/SetRow/web-app.md) | a fazer | pronta |
| Sheet | [Sheet/web-app.md](../../00-design-system/Sheet/web-app.md) | implementada | pronta |
| Skeleton | [Skeleton/web-app.md](../../00-design-system/Skeleton/web-app.md) | implementada | pronta |
| Snackbar | [Snackbar/web-app.md](../../00-design-system/Snackbar/web-app.md) | em implementação | pronta |
| TabBar | [TabBar/web-app.md](../../00-design-system/TabBar/web-app.md) | em implementação | pronta |
| TopBar | [TopBar/web-app.md](../../00-design-system/TopBar/web-app.md) | em implementação | pronta |

## Requisitos

| # | RF | Título | Spec | Status | Prontidão | Responsável |
|---|---|---|---|---|---|---|
| 1 | RF-APP-DADOS-001 | Abrir com o que está guardado e atualizar sozinho | [spec](../dados-e-conexao/RF-APP-DADOS-001/web-app.md) | a atualizar | bloqueada | thread lote 1 web (PR 228) |
| 2 | RF-APP-DADOS-002 | Puxar para atualizar | [spec](../dados-e-conexao/RF-APP-DADOS-002/web-app.md) | a atualizar | bloqueada |  |
| 3 | RF-APP-DADOS-003 | Sem conexão: a tela continua legível | [spec](../dados-e-conexao/RF-APP-DADOS-003/web-app.md) | a atualizar | bloqueada |  |
| 4 | RF-APP-DADOS-004 | Sem conexão: ações da família ficam indisponíveis | [spec](../dados-e-conexao/RF-APP-DADOS-004/web-app.md) | a atualizar | bloqueada |  |
| 5 | RF-APP-DADOS-005 | Preferências e trabalho em andamento sem conexão | [spec](../dados-e-conexao/RF-APP-DADOS-005/web-app.md) | a fazer | bloqueada |  |
| 6 | RF-APP-DADOS-006 | Voltar de uma criação atualiza a tela de origem | [spec](../dados-e-conexao/RF-APP-DADOS-006/web-app.md) | a atualizar | bloqueada | thread lote 1 web (PR 228) |
| 7 | RF-APP-NAV-001 | Destinos principais e ordem padrão | [spec](../navegacao-principal/RF-APP-NAV-001/web-app.md) | a atualizar | bloqueada |  |
| 8 | RF-APP-NAV-002 | Forma da navegação pela largura da janela | [spec](../navegacao-principal/RF-APP-NAV-002/web-app.md) | a atualizar | bloqueada |  |
| 9 | RF-APP-NAV-003 | Trocar de destino sem perder o lugar | [spec](../navegacao-principal/RF-APP-NAV-003/web-app.md) | a atualizar | bloqueada |  |
| 10 | RF-APP-NAV-004 | Destino atual visível e anunciado | [spec](../navegacao-principal/RF-APP-NAV-004/web-app.md) | a atualizar | bloqueada |  |
| 11 | RF-APP-NAV-005 | Onde a navegação aparece e onde some | [spec](../navegacao-principal/RF-APP-NAV-005/web-app.md) | a atualizar | bloqueada |  |
| 12 | RF-APP-NAV-006 | Selo de atenção num destino | [spec](../navegacao-principal/RF-APP-NAV-006/web-app.md) | a atualizar | bloqueada |  |
| 13 | RF-APP-NAV-007 | Seções dentro de um destino, com voltar entre seções | [spec](../navegacao-principal/RF-APP-NAV-007/web-app.md) | a atualizar | bloqueada |  |
| 14 | RF-APP-NAV-008 | Mesma navegação para o dependente | [spec](../navegacao-principal/RF-APP-NAV-008/web-app.md) | a atualizar | bloqueada |  |
| 15 | RF-APP-NAV-009 | Endereços no navegador e "voltar" | [spec](../navegacao-principal/RF-APP-NAV-009/web-app.md) | a atualizar | bloqueada |  |
| 16 | RF-APP-NAV-010 | Ordem dos destinos configurável e item "Mais" | [spec](../navegacao-principal/RF-APP-NAV-010/web-app.md) | a atualizar | bloqueada |  |
| 17 | RF-APP-TELA-001 | Teclado aberto: campo e ação principal visíveis | [spec](../teclado-e-folhas/RF-APP-TELA-001/web-app.md) | a atualizar | bloqueada |  |
| 18 | RF-APP-TELA-002 | Folha que fecha ao arrastar e acompanha o teclado | [spec](../teclado-e-folhas/RF-APP-TELA-002/web-app.md) | a atualizar | bloqueada |  |
