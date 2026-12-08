---
id: TELA-IDF-FAMILIAADAPTATIVA
status: proposto
modulo: identidade-e-familia
componentes: [Button, IconButton, Fab, Badge, Avatar, ListItem, Card, EmptyState, TopBar, TabBar, NavigationRail, Banner]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-08
---

# 9. Família adaptativa: TabBar → NavigationRail → lista-detalhe

Protótipo: [`FamiliaAdaptativa.dc.html`](FamiliaAdaptativa.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `nenhum`, `guilherme`, `marina`, `pedro`, `ana`, `lia` (+ `&pane=detail`) |
| Requisitos | RF-IDF-FAMILIA-002 (telas grandes) |
| Componentes do design system | [Button](../../../../design-system/componentes/2-em-revisao/Button/README.md), [IconButton](../../../../design-system/componentes/2-em-revisao/IconButton/README.md), [Fab](../../../../design-system/componentes/2-em-revisao/Fab/README.md), [Badge](../../../../design-system/componentes/2-em-revisao/Badge/README.md), [Avatar](../../../../design-system/componentes/2-em-revisao/Avatar/README.md), [ListItem](../../../../design-system/componentes/2-em-revisao/ListItem/README.md), [Card](../../../../design-system/componentes/2-em-revisao/Card/README.md), [EmptyState](../../../../design-system/componentes/2-em-revisao/EmptyState/README.md), [TopBar](../../../../design-system/componentes/2-em-revisao/TopBar/README.md), [TabBar](../../../../design-system/componentes/2-em-revisao/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/2-em-revisao/NavigationRail/README.md), [Banner](../../../../design-system/componentes/2-em-revisao/Banner/README.md) |
| Classes usadas | `mfp-shell` (TabBar < 600; `mfp-nav-rail` + `mfp-fab--icon` ≥ 600), `mfp-list-detail` (`data-pane`), `mfp-list-item[aria-current]`, `mfp-empty-state` ("Escolha um membro") |

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
