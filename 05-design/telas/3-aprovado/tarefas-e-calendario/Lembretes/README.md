---
id: TELA-TAR-LEMBRETES
status: aprovado
modulo: tarefas-e-calendario
componentes: [ActionDock, Banner, Button, Checkbox, DatePicker, Field, IconButton, ListItem, NavigationRail, SegmentedControl, Sheet, Snackbar, TopBar]
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario, 05-design/telas/tarefas-e-calendario.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-24
---

# Lembretes

Protótipo: [`Lembretes.dc.html`](Lembretes.dc.html) (abrir por um servidor local, ver [como abrir](../../../tarefas-e-calendario.md#como-abrir)). **Aprovado em 2026-12-24 (r04).** Gerado por `05-design/_ferramentas/gerar_prototipos_tarefas.py`: o HTML não se edita à mão.

| | |
|---|---|
| Estados (`?state=`) | `oferta`, `ligados`, `negado`, `preferencias`, `semTarefas`, `esconder`, `web`, `notificacaoTarefa`, `notificacaoEvento`, `notificacaoEscondida` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`). Largura de leitura em todos; no navegador, a faixa diz que não há notificação |
| Requisitos | RF-TAR-LEMBRETE-001, -002, -003, -004, -005 |
| Componentes do design system | [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [DatePicker](../../../../design-system/componentes/3-aprovado/DatePicker/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md) |

O pedido do sistema só aparece depois de a pessoa aceitar a oferta, feita ao salvar a primeira tarefa com hora. Rotina não tem lembrete. "Esconder detalhes" troca o texto da notificação por "Você tem um lembrete". As três notificações são um exemplo da tela de bloqueio, desenhada pelo sistema.

## Estado por requisito

| Estado | O que mostra | Requisito (cenário) |
|---|---|---|
| `oferta` | Oferta no momento certo, antes do pedido do sistema | RF-TAR-LEMBRETE-001 |
| `ligados` | Lembretes ligados | apoio |
| `negado` | Permissão negada: como ligar nos ajustes | RF-TAR-LEMBRETE-001 (C02) |
| `preferencias` | Escolher quais receber | RF-TAR-LEMBRETE-005 |
| `semTarefas` | Sem lembretes de tarefas | RF-TAR-LEMBRETE-005 (C01) |
| `esconder` | Esconder detalhes | RF-TAR-LEMBRETE-004 (C03) |
| `web` | No navegador não há notificação | RN-TAR-LEMBRETE-002 |
| `notificacaoTarefa` | Notificação de tarefa na tela de bloqueio | RF-TAR-LEMBRETE-002 |
| `notificacaoEvento` | Notificação de evento | RF-TAR-LEMBRETE-003 |
| `notificacaoEscondida` | Notificação com os detalhes escondidos | RF-TAR-LEMBRETE-004 (C03) |

Visão do módulo e rastreabilidade: [`tarefas-e-calendario.md`](../../../tarefas-e-calendario.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
