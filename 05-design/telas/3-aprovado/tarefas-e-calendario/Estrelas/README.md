---
id: TELA-TAR-ESTRELAS
status: aprovado
modulo: tarefas-e-calendario
componentes: [ActionDock, Avatar, Button, Chip, EmptyState, Field, IconButton, ListItem, NavigationRail, SegmentedControl, Sheet, Snackbar, TopBar]
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario, 05-design/telas/tarefas-e-calendario.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-24
---

# Estrelas de um membro

Protótipo: [`Estrelas.dc.html`](Estrelas.dc.html) (abrir por um servidor local, ver [como abrir](../../../tarefas-e-calendario.md#como-abrir)). **Aprovado em 2026-12-24 (r04).** Gerado por `05-design/_ferramentas/gerar_prototipos_tarefas.py`: o HTML não se edita à mão.

| | |
|---|---|
| Estados (`?state=`) | `saldo`, `reservadas`, `negativo`, `semEstrelas`, `ajustar`, `ajustarErro`, `ajustado`, `dependente` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`). Largura de leitura em todos; as duas ações lado a lado |
| Requisitos | RF-TAR-ESTRELA-002, -003, -006 |
| Componentes do design system | [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md) |

Um membro por vez, sem ranking nem soma da família (`TAR-P-21`). O saldo usa o acento rosé, reservado para estrelas e comemoração; o histórico diz de onde veio cada mudança e quem ajustou. Saldo negativo vem com a explicação, sem vermelho.

## Estado por requisito

| Estado | O que mostra | Requisito (cenário) |
|---|---|---|
| `saldo` | Saldo e histórico da Lia | RF-TAR-ESTRELA-003 |
| `reservadas` | Theo, com estrelas reservadas num pedido | RN-TAR-ESTRELA-006 |
| `negativo` | Saldo negativo depois de desmarcar | RF-TAR-ESTRELA-002 (C06) |
| `semEstrelas` | Membro ainda sem estrelas | apoio |
| `ajustar` | Ajustar: dar ou tirar, com motivo | RF-TAR-ESTRELA-006 |
| `ajustarErro` | Ajustar sem motivo | FL-TAR-ESTRELA-02 |
| `ajustado` | Ajuste no histórico, com o nome de quem fez | RF-TAR-ESTRELA-006 |
| `dependente` | Theo, com conta própria: só as dele | RF-TAR-ESTRELA-003 (C02) |

Visão do módulo e rastreabilidade: [`tarefas-e-calendario.md`](../../../tarefas-e-calendario.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
