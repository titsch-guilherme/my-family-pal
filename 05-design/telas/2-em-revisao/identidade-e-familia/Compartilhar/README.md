---
id: TELA-IDF-COMPARTILHAR
status: proposto
modulo: identidade-e-familia
componentes: [Button, IconButton, Field, TopBar, Snackbar, Sheet]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-08
---

# 5. Marcador da folha nativa; "Copiar link" no web-app

Protótipo: [`Compartilhar.dc.html`](Compartilhar.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `nativo`, `web`, `webCopiado` |
| Requisitos | RF-IDF-CONVITE-002, -005, -015 |
| Componentes do design system | [Button](../../../../design-system/componentes/2-em-revisao/Button/README.md), [IconButton](../../../../design-system/componentes/2-em-revisao/IconButton/README.md), [Field](../../../../design-system/componentes/2-em-revisao/Field/README.md), [TopBar](../../../../design-system/componentes/2-em-revisao/TopBar/README.md), [Snackbar](../../../../design-system/componentes/2-em-revisao/Snackbar/README.md), [Sheet](../../../../design-system/componentes/2-em-revisao/Sheet/README.md) |
| Classes usadas | `mfp-scrim--contained` + `mfp-sheet--contained` (marcador), `mfp-dialog` + `mfp-field` (readonly), `mfp-snackbar` |

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
