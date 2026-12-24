---
id: TELA-TAR-RECOMPENSAS
status: proposto
modulo: tarefas-e-calendario
componentes: [ActionDock, Avatar, Banner, Button, Chip, EmptyState, Field, IconButton, ListItem, NavigationRail, SegmentedControl, Sheet, Snackbar, TaskItem, TopBar]
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario, 05-design/telas/tarefas-e-calendario.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# Recompensas

Protótipo: [`Recompensas.dc.html`](Recompensas.dc.html) (abrir por um servidor local, ver [como abrir](../../../tarefas-e-calendario.md#como-abrir)). **Em revisão.** Gerado por `05-design/_ferramentas/gerar_prototipos_tarefas.py`: o HTML não se edita à mão.

| | |
|---|---|
| Estados (`?state=`) | `lista`, `vazia`, `nova`, `novaErros`, `acoes`, `excluir`, `resgatar`, `resgatada`, `saldoMudou`, `pedidos`, `aceito`, `recusado`, `dependente`, `pedir`, `aguardando`, `naoAceito` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`). Cartões em uma coluna no celular e duas a partir de `medium` |
| Requisitos | RF-TAR-ESTRELA-004, -005 |
| Componentes do design system | [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [TaskItem](../../../../design-system/componentes/2-em-revisao/TaskItem/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md) |

Cada recompensa diz quanto falta em texto ("Faltam 3 estrelas"). O adulto resgata na hora; o dependente com conta pede, as estrelas ficam reservadas e um adulto aceita ou recusa. A recusa devolve as estrelas e o texto para o Theo não culpa ninguém.

## Estado por requisito

| Estado | O que mostra | Requisito (cenário) |
|---|---|---|
| `lista` | Recompensas para a Lia, com o que falta | RF-TAR-ESTRELA-004, RF-TAR-ESTRELA-005 |
| `vazia` | Nenhuma recompensa ainda | apoio |
| `nova` | Nova recompensa | RF-TAR-ESTRELA-004 |
| `novaErros` | Título e custo faltando | RF-TAR-ESTRELA-004 (C02) |
| `acoes` | Opções da recompensa | apoio |
| `excluir` | Excluir recompensa | RF-TAR-ESTRELA-004 (C04) |
| `resgatar` | Confirmar o resgate | RF-TAR-ESTRELA-005 (C01) |
| `resgatada` | Resgate feito, com o saldo novo | apoio |
| `saldoMudou` | O saldo mudou em outro aparelho | RF-TAR-ESTRELA-005 (C05) |
| `pedidos` | Pedido do Theo para aceitar ou recusar | RF-TAR-ESTRELA-005 (C03) |
| `aceito` | Pedido aceito | apoio |
| `recusado` | Pedido recusado: as estrelas voltam | apoio |
| `dependente` | Theo escolhe uma recompensa | RF-TAR-ESTRELA-005 (C02) |
| `pedir` | Theo confirma o pedido | apoio |
| `aguardando` | “Aguardando um adulto”, com as estrelas reservadas | apoio |
| `naoAceito` | O pedido do Theo não foi aceito | apoio |

Visão do módulo e rastreabilidade: [`tarefas-e-calendario.md`](../../../tarefas-e-calendario.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/` (faltam TaskItem, em revisão na mesma rodada).
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
