---
id: TELA-TAR-CRONOMETRO
status: aprovado
modulo: tarefas-e-calendario
componentes: [ActionDock, Button, IconButton, NavigationRail, SegmentedControl, Snackbar, TopBar]
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario, 05-design/telas/tarefas-e-calendario.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-24
---

# Cronômetro da tarefa

Protótipo: [`Cronometro.dc.html`](Cronometro.dc.html) (abrir por um servidor local, ver [como abrir](../../../tarefas-e-calendario.md#como-abrir)). **Aprovado em 2026-12-24 (r04).** Gerado por `05-design/_ferramentas/gerar_prototipos_tarefas.py`: o HTML não se edita à mão.

| | |
|---|---|
| Estados (`?state=`) | `pronto`, `contando`, `pausado`, `fim`, `semDuracao`, `semMovimento`, `semConexao` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`). Contagem centralizada em todos os tamanhos |
| Requisitos | RF-TAR-HABITO-003, -004 |
| Componentes do design system | [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md) |

O cronômetro é ajuda, não condição: a tarefa vale do mesmo jeito sem ele. Ao acabar, oferece marcar e não marca sozinho (`TAR-P-24`). Com movimento reduzido, só os números.

## Estado por requisito

| Estado | O que mostra | Requisito (cenário) |
|---|---|---|
| `pronto` | Pronto para começar | RF-TAR-HABITO-004 |
| `contando` | Contando até o fim | RF-TAR-HABITO-004 (C01) |
| `pausado` | Em pausa | RF-TAR-HABITO-004 (C02) |
| `fim` | O tempo acabou: oferece marcar, não marca sozinho | RF-TAR-HABITO-004 (C01, C05) |
| `semDuracao` | Tarefa sem duração: conta para a frente | RF-TAR-HABITO-003 (C02) |
| `semMovimento` | Movimento reduzido: só números | RF-TAR-HABITO-004 (C06) |
| `semConexao` | Marcar sem conexão: explica e não marca | FL-TAR-HABITO-02 |

Visão do módulo e rastreabilidade: [`tarefas-e-calendario.md`](../../../tarefas-e-calendario.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
