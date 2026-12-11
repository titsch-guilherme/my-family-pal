---
id: TELA-IDF-COMPARTILHAR
status: aprovado
modulo: identidade-e-familia
componentes: [Button, IconButton, Field, TopBar, Snackbar, Sheet, ActionDock, ListItem, Avatar, Badge, NavigationRail]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-11
aprovado_em: 2026-12-08
---

# 5. Marcador da folha nativa; "Copiar link" no web-app

Protótipo: [`Compartilhar.dc.html`](Compartilhar.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `nativo`, `web`, `webCopiado` (botão "✓ Link copiado" por 2 s + Snackbar), `webErroCopiar` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): no celular, folha nativa no rodapé; no foldable e no tablet, a folha do sistema vira popover/folha centralizada (iPad, tablets Android); no web, diálogo "Copiar link" sobre a lista-detalhe |
| Requisitos | RF-IDF-CONVITE-002, -005, -015 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md) |
| Classes usadas | `mfp-scrim--contained` + `mfp-sheet` (marcador; popover centralizado ≥ 600), `mfp-dialog` + `mfp-field` (readonly; `--error` na falha), botão "Copiar link" com troca de ícone e rótulo por 2 s, `mfp-snackbar` ("Link copiado. Cole na conversa com {nome}.") |

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
