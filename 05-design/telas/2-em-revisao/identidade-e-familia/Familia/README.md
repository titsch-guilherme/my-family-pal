---
id: TELA-IDF-FAMILIA
status: proposto
modulo: identidade-e-familia
componentes: [Button, IconButton, Field, Badge, Avatar, ListItem, ProgressBar, TopBar, TabBar, Snackbar, Sheet]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-08
---

# 3. Família: lista de membros

Protótipo: [`Familia.dc.html`](Familia.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `admin`, `membro`, `carregando`, `aposCompartilhar`, `renomear` |
| Requisitos | RF-IDF-FAMILIA-002, -003; RF-IDF-CONVITE-003, -005 |
| Componentes do design system | [Button](../../../../design-system/componentes/2-em-revisao/Button/README.md), [IconButton](../../../../design-system/componentes/2-em-revisao/IconButton/README.md), [Field](../../../../design-system/componentes/2-em-revisao/Field/README.md), [Badge](../../../../design-system/componentes/2-em-revisao/Badge/README.md), [Avatar](../../../../design-system/componentes/2-em-revisao/Avatar/README.md), [ListItem](../../../../design-system/componentes/2-em-revisao/ListItem/README.md), [ProgressBar](../../../../design-system/componentes/2-em-revisao/ProgressBar/README.md), [TopBar](../../../../design-system/componentes/2-em-revisao/TopBar/README.md), [TabBar](../../../../design-system/componentes/2-em-revisao/TabBar/README.md), [Snackbar](../../../../design-system/componentes/2-em-revisao/Snackbar/README.md), [Sheet](../../../../design-system/componentes/2-em-revisao/Sheet/README.md) |
| Classes usadas | `mfp-top-bar--large` (sobrelinha = nome da família), `mfp-icon-button`, `mfp-button--secondary --sm`, `mfp-list` + `mfp-list-item` + `mfp-avatar--tone-*` + `mfp-badge--success|warning|info`, `mfp-progress--indeterminate`, `mfp-tab-bar`, `mfp-snackbar`, `mfp-dialog` + `mfp-field` |

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
