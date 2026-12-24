---
id: TELA-TAR-AGENDAS
status: aprovado
modulo: tarefas-e-calendario
componentes: [ActionDock, Avatar, Badge, Banner, Button, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, NavigationRail, SegmentedControl, Sheet, Snackbar, TopBar]
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario, 05-design/telas/tarefas-e-calendario.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-24
---

# Agendas conectadas

Protótipo: [`AgendasConectadas.dc.html`](AgendasConectadas.dc.html) (abrir por um servidor local, ver [como abrir](../../../tarefas-e-calendario.md#como-abrir)). **Aprovado em 2026-12-24 (r04), com ajustes na r05.** Gerado por `05-design/_ferramentas/gerar_prototipos_tarefas.py`: o HTML não se edita à mão.

| | |
|---|---|
| Estados (`?state=`) | `lista`, `vazia`, `escolherOrigem`, `google`, `googleCancelado`, `googleSemPermissao`, `escolher`, `agenda`, `agendaLink`, `link`, `linkIcloud`, `linkOutlook`, `linkInvalido`, `linkRecusado`, `problema`, `linkParado`, `desconectar`, `tirarLink`, `desconectada`, `outroAdulto`, `limite` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`). Largura de leitura em todos os tamanhos |
| Requisitos | RF-TAR-AGENDA-001, -002, -003, -004, -005, -006 |
| Componentes do design system | [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md) |

Antes de abrir o Google, a tela diz o que será lido e que nada será mudado (`TAR-P-10`). Todas as agendas começam desligadas. Para iCloud e Outlook, os passos ajudam a achar o link público. Quando a conexão cai, o aviso usa âmbar, diz desde quando e mantém as escolhas. A agenda por link tem a mesma tela de ajuste das agendas do Google, com “Trocar o link” e “Tirar agenda”; o link guardado nunca aparece. Os outros adultos veem a lista sem poder mudar (`RN-TAR-AGENDA-008`).

## Estado por requisito

| Estado | O que mostra | Requisito (cenário) |
|---|---|---|
| `lista` | Contas e links, com a última atualização | RF-TAR-AGENDA-003, RF-TAR-AGENDA-004 |
| `vazia` | Nenhuma agenda ainda | apoio |
| `escolherOrigem` | De onde vem a agenda | apoio |
| `google` | Antes de abrir o Google: o que será lido | RF-TAR-AGENDA-001 |
| `googleCancelado` | A pessoa cancelou no Google | RF-TAR-AGENDA-001 (C03) |
| `googleSemPermissao` | Faltou dar a permissão de leitura | FL-TAR-AGENDA-01 |
| `escolher` | Escolher as agendas: todas começam desligadas | RF-TAR-AGENDA-001 (C01) |
| `agenda` | Uma agenda: dono, nome e detalhe | RF-TAR-AGENDA-003 |
| `agendaLink` | Uma agenda por link: dono, nome, detalhe, trocar o link ou tirar | RF-TAR-AGENDA-003, RF-TAR-AGENDA-006 |
| `link` | Assinar por link | RF-TAR-AGENDA-002 |
| `linkIcloud` | Como conseguir o link no iCloud | RF-TAR-AGENDA-002 (C04) |
| `linkOutlook` | Como conseguir o link no Outlook | RF-TAR-AGENDA-002 (C04) |
| `linkInvalido` | O link não é de uma agenda | RF-TAR-AGENDA-002 (C02) |
| `linkRecusado` | Endereço não permitido | RF-TAR-AGENDA-002 (C03) |
| `problema` | Precisa reconectar | RF-TAR-AGENDA-005 (C01) |
| `linkParado` | O link parou de funcionar | RF-TAR-AGENDA-005 (C03) |
| `desconectar` | Desconectar a conta: o que acontece | RF-TAR-AGENDA-006 |
| `tirarLink` | Tirar uma agenda por link | RF-TAR-AGENDA-006 (C03) |
| `desconectada` | Conta desconectada | apoio |
| `outroAdulto` | Marina vê o que o Guilherme conectou, sem mudar | RF-TAR-AGENDA-003 (C04) |
| `limite` | Limite de 20 agendas | RN-TAR-AGENDA-001 |

Visão do módulo e rastreabilidade: [`tarefas-e-calendario.md`](../../../tarefas-e-calendario.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
