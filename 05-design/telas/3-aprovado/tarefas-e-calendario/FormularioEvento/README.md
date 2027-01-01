---
id: TELA-TAR-EVENTO
status: aprovado
modulo: tarefas-e-calendario
componentes: [ActionDock, Avatar, Banner, Button, Checkbox, Chip, DatePicker, Field, IconButton, ListItem, NavigationRail, SegmentedControl, Sheet, Snackbar, TopBar]
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario, 05-design/telas/tarefas-e-calendario.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-24
---

# Formulário de evento

Protótipo: [`FormularioEvento.dc.html`](FormularioEvento.dc.html) (abrir por um servidor local, ver [como abrir](../../../tarefas-e-calendario.md#como-abrir)). **Aprovado em 2026-12-24 (r04).** Gerado por `05-design/_ferramentas/gerar_prototipos_tarefas.py`: o HTML não se edita à mão.

| | |
|---|---|
| Estados (`?state=`) | `novo`, `preenchido`, `diaInteiro`, `repetir`, `repetirMes`, `fimAntes`, `conflito`, `lembretes`, `editar`, `alcance`, `descartar`, `salvarErro` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`). Largura de leitura em todos; folha e diálogo por cima |
| Requisitos | RF-TAR-CALENDARIO-002, -003; RF-TAR-LEMBRETE-003 |
| Componentes do design system | [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [DatePicker](../../../../design-system/componentes/3-aprovado/DatePicker/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md) |

O conflito de horário avisa e deixa salvar. Sem ninguém escolhido, o evento é da família toda. Editar um evento que se repete pergunta se vale só para este, para este e os próximos ou para todos.

## Estado por requisito

| Estado | O que mostra | Requisito (cenário) |
|---|---|---|
| `novo` | Novo evento | RF-TAR-CALENDARIO-002 |
| `preenchido` | Com participantes, local e lembrete | RF-TAR-CALENDARIO-002 (C01) |
| `diaInteiro` | Dia inteiro | RF-TAR-CALENDARIO-002 (C02) |
| `repetir` | Repete toda semana, até junho | RF-TAR-CALENDARIO-002 (C03) |
| `repetirMes` | Repete todo mês, pela semana | RF-TAR-CALENDARIO-002 (C06) |
| `fimAntes` | O fim antes do início | RF-TAR-CALENDARIO-002 (C04) |
| `conflito` | Conflito de horário: avisa e deixa salvar | RF-TAR-CALENDARIO-002 (C05) |
| `lembretes` | Escolher os lembretes | RF-TAR-LEMBRETE-003 |
| `editar` | Editar evento | RF-TAR-CALENDARIO-003 |
| `alcance` | Editar: só este, este e os próximos ou todos | RF-TAR-CALENDARIO-003 |
| `descartar` | Sair sem salvar | apoio |
| `salvarErro` | Salvar sem conexão: nada se perde | apoio |

Visão do módulo e rastreabilidade: [`tarefas-e-calendario.md`](../../../tarefas-e-calendario.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
