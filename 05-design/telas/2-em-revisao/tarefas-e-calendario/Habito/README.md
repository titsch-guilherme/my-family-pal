---
id: TELA-TAR-HABITO
status: proposto
modulo: tarefas-e-calendario
componentes: [ActionDock, Banner, Button, IconButton, MonthGrid, NavigationRail, SegmentedControl, Snackbar, StatGroup, TopBar]
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario, 05-design/telas/tarefas-e-calendario.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# Histórico de um hábito

Protótipo: [`Habito.dc.html`](Habito.dc.html) (abrir por um servidor local, ver [como abrir](../../../tarefas-e-calendario.md#como-abrir)). **Em revisão.** Gerado por `05-design/_ferramentas/gerar_prototipos_tarefas.py`: o HTML não se edita à mão.

| | |
|---|---|
| Estados (`?state=`) | `mes`, `hojePorFazer`, `naoPrevistos`, `recomeco`, `mesAnterior`, `novo`, `semConexao`, `dependente` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`). Largura de leitura em todos; o mês cresce até 720 px |
| Requisitos | RF-TAR-HABITO-001, -002 |
| Componentes do design system | [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [MonthGrid](../../../../design-system/componentes/2-em-revisao/MonthGrid/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [StatGroup](../../../../design-system/componentes/3-aprovado/StatGroup/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md) |

Dia feito é cheio, dia pulado tem borda tracejada e dia em branco fica só com a borda. O dia de hoje ainda por fazer não quebra a sequência. Depois de dias em branco a sequência recomeça em 1, sem mensagem de perda. O leitor de tela diz o estado de cada dia.

## Estado por requisito

| Estado | O que mostra | Requisito (cenário) |
|---|---|---|
| `mes` | Mês, sequência e recorde | RF-TAR-HABITO-001, RF-TAR-HABITO-002 |
| `hojePorFazer` | Hoje ainda por fazer: a sequência continua | RF-TAR-HABITO-002 (C02) |
| `naoPrevistos` | Só terças e quintas-feiras: os outros dias apagados | RF-TAR-HABITO-001 (C03) |
| `recomeco` | Depois de dias em branco: recomeça em 1, sem cobrança | RF-TAR-HABITO-002 (C03, C04) |
| `mesAnterior` | Mês anterior | apoio |
| `novo` | Rotina criada hoje | FL-TAR-HABITO-01 |
| `semConexao` | Sem conexão: último histórico carregado | apoio |
| `dependente` | Theo vê o próprio hábito | RN-TAR-HABITO-006 |

Visão do módulo e rastreabilidade: [`tarefas-e-calendario.md`](../../../tarefas-e-calendario.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/` (faltam MonthGrid, em revisão na mesma rodada).
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
