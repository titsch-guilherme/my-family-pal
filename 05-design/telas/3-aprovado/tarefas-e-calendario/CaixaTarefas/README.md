---
id: TELA-TAR-CAIXA
status: aprovado
modulo: tarefas-e-calendario
componentes: [ActionDock, Button, Checkbox, DatePicker, EmptyState, Field, IconButton, ListItem, NavigationRail, SegmentedControl, Sheet, Snackbar, TopBar]
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario, 05-design/telas/tarefas-e-calendario.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-24
---

# Caixa de tarefas

Protótipo: [`CaixaTarefas.dc.html`](CaixaTarefas.dc.html) (abrir por um servidor local, ver [como abrir](../../../tarefas-e-calendario.md#como-abrir)). **Aprovado em 2026-12-24 (r04).** Gerado por `05-design/_ferramentas/gerar_prototipos_tarefas.py`: o HTML não se edita à mão.

| | |
|---|---|
| Estados (`?state=`) | `lista`, `vazia`, `guardada`, `acoes`, `editar`, `editarMes`, `excluir`, `excluido` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`). Lista de uma coluna na largura de leitura em todos os tamanhos |
| Requisitos | RF-TAR-MODELO-001, -002, -003 |
| Componentes do design system | [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [DatePicker](../../../../design-system/componentes/3-aprovado/DatePicker/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md) |

Cada modelo mostra o tipo e a repetição. Tocar abre o formulário já preenchido, sem membro escolhido; nada é criado até salvar. Mudar ou excluir um modelo não mexe nas tarefas que já existem.

## Estado por requisito

| Estado | O que mostra | Requisito (cenário) |
|---|---|---|
| `lista` | Modelos da família | RF-TAR-MODELO-002 |
| `vazia` | Caixa vazia: como guardar o primeiro | RF-TAR-MODELO-002 (C02) |
| `guardada` | Modelo guardado | RF-TAR-MODELO-001 |
| `acoes` | Opções do modelo | RF-TAR-MODELO-003 |
| `editar` | Mudar o modelo | RF-TAR-MODELO-003 |
| `editarMes` | Mudar um modelo que se repete todo mês | RF-TAR-MODELO-003 (C03) |
| `excluir` | Excluir o modelo | RF-TAR-MODELO-003 (C02) |
| `excluido` | Modelo excluído | apoio |

Visão do módulo e rastreabilidade: [`tarefas-e-calendario.md`](../../../tarefas-e-calendario.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
