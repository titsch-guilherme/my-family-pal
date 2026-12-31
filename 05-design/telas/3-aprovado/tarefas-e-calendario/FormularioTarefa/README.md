---
id: TELA-TAR-FORMULARIO
status: aprovado
modulo: tarefas-e-calendario
componentes: [ActionDock, Avatar, Banner, Button, Checkbox, Chip, DatePicker, Field, IconButton, ListItem, NavigationRail, SegmentedControl, Sheet, Snackbar, TopBar]
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario, 05-design/telas/tarefas-e-calendario.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-24
---

# Formulário de tarefa

Protótipo: [`FormularioTarefa.dc.html`](FormularioTarefa.dc.html) (abrir por um servidor local, ver [como abrir](../../../tarefas-e-calendario.md#como-abrir)). **Aprovado em 2026-12-24 (r04), com ajustes na r05.** Gerado por `05-design/_ferramentas/gerar_prototipos_tarefas.py`: o HTML não se edita à mão.

| | |
|---|---|
| Estados (`?state=`) | `rotina`, `rotinaPreenchida`, `rotinaErros`, `icone`, `mais`, `domestica`, `semData`, `repetirData`, `repetirMes`, `repetirMesDia`, `repetirConclusao`, `livre`, `cadaUm`, `revezar`, `domesticaErros`, `doModelo`, `modeloRepetido`, `editar`, `alcance`, `alcanceRepeticao`, `alcanceMembros`, `excluidaPorOutro`, `mudadaPorOutro`, `descartar`, `salvarErro` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`). Largura de leitura (até 720 px) em todos; folha e diálogo por cima; rail a partir de `medium` e gaveta em `large` |
| Requisitos | RF-TAR-CHORE-001, -004, -005, -006, -007; RF-TAR-ESTRELA-001; RF-TAR-HABITO-003; RF-TAR-MODELO-001, -002; RF-TAR-QUADRO-007; RF-TAR-ROTINA-001, -003 |
| Componentes do design system | [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [DatePicker](../../../../design-system/componentes/3-aprovado/DatePicker/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md) |

Rotina e tarefa doméstica têm formulários diferentes, porque perguntam coisas diferentes: a rotina pede parte do dia e membro; a doméstica aceita ficar sem data, sem hora e sem dono. Toda repetição pela data, nas duas, tem “Termina em”, opcional. Uma frase no lugar certo explica o efeito ("Rotinas não acumulam. Se um dia passar em branco, ela volta na próxima vez").

O que é menos usado fica em "Mais opções" (descrição, estrelas e duração). Editar uma tarefa que se repete pergunta o alcance; mudar a repetição vale só daqui para a frente.

## Estado por requisito

| Estado | O que mostra | Requisito (cenário) |
|---|---|---|
| `rotina` | Nova rotina | RF-TAR-ROTINA-001 |
| `rotinaPreenchida` | Rotina de vários membros, em duas partes do dia e com fim | RF-TAR-ROTINA-001, RF-TAR-ROTINA-003 (C03) |
| `rotinaErros` | Campos que faltam | RF-TAR-ROTINA-001 (C04) |
| `icone` | Escolher o ícone | apoio |
| `mais` | Mais opções: descrição, estrelas e duração | RF-TAR-ESTRELA-001, RF-TAR-HABITO-003 |
| `domestica` | Nova tarefa doméstica, com data e hora | RF-TAR-CHORE-001 |
| `semData` | Sem data | RF-TAR-CHORE-001 (C03) |
| `repetirData` | Repetir pela data, com fim | RF-TAR-CHORE-001 (C04) |
| `repetirMes` | Repetir todo mês, pela semana | RF-TAR-CHORE-001 (C07) |
| `repetirMesDia` | Repetir todo mês, pelo número do dia | RF-TAR-CHORE-001 (C08) |
| `repetirConclusao` | Repetir depois de feita | RF-TAR-CHORE-004 |
| `livre` | Livre para qualquer um | RF-TAR-CHORE-005 |
| `cadaUm` | Vários membros, uma para cada | RF-TAR-CHORE-006 |
| `revezar` | Revezamento, com a ordem | RF-TAR-CHORE-007 |
| `domesticaErros` | Título vazio e fim antes do início | RF-TAR-CHORE-001 (C05) |
| `doModelo` | Aberto da caixa: preenchido, sem membro | RF-TAR-MODELO-002 |
| `modeloRepetido` | Já existe um modelo com esse nome | RF-TAR-MODELO-001 (C02) |
| `editar` | Editar | RF-TAR-QUADRO-007 |
| `alcance` | Editar: só esta ou esta e as próximas | RF-TAR-QUADRO-007 (C01, C02) |
| `alcanceRepeticao` | Mudou a repetição: só vale daqui para a frente | RN-TAR-QUADRO-015 |
| `alcanceMembros` | Tarefa de vários: para um ou para todos | RF-TAR-QUADRO-007 (C03) |
| `excluidaPorOutro` | Excluída por outra pessoa enquanto era editada | RF-TAR-QUADRO-007 (C04) |
| `mudadaPorOutro` | Mudada por outra pessoa enquanto era editada | RN-TAR-QUADRO-017 |
| `descartar` | Sair sem salvar | apoio |
| `salvarErro` | Salvar sem conexão: nada se perde | apoio |

Visão do módulo e rastreabilidade: [`tarefas-e-calendario.md`](../../../tarefas-e-calendario.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
