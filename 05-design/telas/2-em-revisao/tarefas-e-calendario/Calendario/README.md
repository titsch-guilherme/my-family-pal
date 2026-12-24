---
id: TELA-TAR-CALENDARIO
status: proposto
modulo: tarefas-e-calendario
componentes: [ActionDock, Avatar, Banner, Button, Checkbox, Chip, EmptyState, EventItem, Field, IconButton, ListItem, MonthGrid, NavigationRail, SegmentedControl, Sheet, Skeleton, Snackbar, TabBar, TopBar]
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario, 05-design/telas/tarefas-e-calendario.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# Calendário da família

Protótipo: [`Calendario.dc.html`](Calendario.dc.html) (abrir por um servidor local, ver [como abrir](../../../tarefas-e-calendario.md#como-abrir)). **Em revisão.** Gerado por `05-design/_ferramentas/gerar_prototipos_tarefas.py`: o HTML não se edita à mão.

| | |
|---|---|
| Estados (`?state=`) | `mes`, `mesDia`, `semana`, `agenda`, `vazio`, `detalhe`, `detalheRepete`, `detalheConectada`, `ocupado`, `excluir`, `excluirUnico`, `excluido`, `filtro`, `filtrado`, `camadas`, `camadaFalhou`, `busca`, `buscaVazia`, `menu`, `atualizado`, `conexaoComProblema`, `naoExiste`, `semConexao`, `carregando`, `dependente`, `dependenteEvento` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`). `compact` e `medium`: mês com pontos e o dia escolhido embaixo, semana em lista; `expanded` e `large`: mês com os títulos e o dia ao lado, semana em sete colunas |
| Requisitos | RF-APP-DADOS-004, -006; RF-TAR-AGENDA-003, -004, -005; RF-TAR-CALENDARIO-001, -003, -004, -005, -006, -007; RF-TAR-LEMBRETE-004 |
| Componentes do design system | [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [EventItem](../../../../design-system/componentes/2-em-revisao/EventItem/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [MonthGrid](../../../../design-system/componentes/2-em-revisao/MonthGrid/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Skeleton](../../../../design-system/componentes/3-aprovado/Skeleton/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md) |

A cor de cada evento é a do avatar de quem participa, e o nome ou a inicial acompanha sempre: cor nunca é o único sinal. Evento da família toda fica neutro. O que já passou hoje esmaece.

Agendas conectadas são só leitura; "só ocupado" mostra o horário e o dono, sem título. Tarefas domésticas, refeições e treinos entram como camadas desligadas por padrão, com borda tracejada e o tipo escrito. Rotina nunca entra.

## Estado por requisito

| Estado | O que mostra | Requisito (cenário) |
|---|---|---|
| `mes` | Mês, com hoje em destaque | RF-TAR-CALENDARIO-001 |
| `mesDia` | Mês, com um dia cheio escolhido | RF-TAR-CALENDARIO-001 |
| `semana` | Semana | RF-TAR-CALENDARIO-001 (C02) |
| `agenda` | Agenda; o que já passou fica esmaecido | RF-TAR-CALENDARIO-001 (C03, C04) |
| `vazio` | Sem eventos ainda | apoio |
| `detalhe` | Detalhe de um evento da família | apoio |
| `detalheRepete` | Detalhe de um evento que se repete | apoio |
| `detalheConectada` | Evento de agenda conectada: sem editar | RF-TAR-CALENDARIO-003 (C03) |
| `ocupado` | “Só ocupado”: só o horário | RF-TAR-AGENDA-003 (C02) |
| `excluir` | Excluir um evento que se repete: alcance | RF-TAR-CALENDARIO-003 |
| `excluirUnico` | Excluir um evento que não se repete | apoio |
| `excluido` | Evento excluído | apoio |
| `filtro` | Filtro: membros, agendas e camadas | RF-TAR-CALENDARIO-004, RF-TAR-CALENDARIO-006 |
| `filtrado` | Só a Lia ligada: os dela e os da família toda | RF-TAR-CALENDARIO-004 (C01) |
| `camadas` | Camadas ligadas, com aparência diferente | RF-TAR-CALENDARIO-006 |
| `camadaFalhou` | Uma camada não carregou | RF-TAR-CALENDARIO-006 (C04) |
| `busca` | Busca, dos próximos para os passados | RF-TAR-CALENDARIO-005 |
| `buscaVazia` | Busca sem resultado | RF-TAR-CALENDARIO-005 (C02) |
| `menu` | Mais opções: agendas, lembretes e atualizar | apoio |
| `atualizado` | Atualizar agora: hora da última atualização | RF-TAR-AGENDA-004 (C03) |
| `conexaoComProblema` | Uma agenda precisa reconectar | RF-TAR-AGENDA-005 |
| `naoExiste` | O lembrete era de um evento que não existe mais | RF-TAR-LEMBRETE-004 |
| `semConexao` | Sem conexão: período já carregado | RF-APP-DADOS-004 |
| `carregando` | Carregando | RF-APP-DADOS-006 |
| `dependente` | O calendário do Theo: os dele e os da família | RF-TAR-CALENDARIO-007 |
| `dependenteEvento` | Theo abre um evento: só leitura | RF-TAR-CALENDARIO-007 (C02) |

Visão do módulo e rastreabilidade: [`tarefas-e-calendario.md`](../../../tarefas-e-calendario.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/` (faltam EventItem, MonthGrid, em revisão na mesma rodada).
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
