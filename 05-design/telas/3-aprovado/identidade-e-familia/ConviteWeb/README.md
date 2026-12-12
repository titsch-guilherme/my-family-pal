---
id: TELA-IDF-CONVITEWEB
status: aprovado
modulo: identidade-e-familia
componentes: [Button, Avatar, EmptyState, Banner]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-08
aprovado_em: 2026-12-08
---

# 10. `my-family-pal.com/invite/{token}` aberto sem o app

Protótipo: [`ConviteWeb.dc.html`](ConviteWeb.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `android`, `ios`, `indisponivel` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): página web de entrada (`proto-entry`); no computador, a arte fica ao lado e o botão de abrir o app vira instrução para abrir no celular |
| Requisitos | RF-IDF-CONVITE-004, RF-IDF-CONVITE-011 (estado `indisponivel`) |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md) |
| Classes usadas | `mfp-avatar--xl` + `--placeholder`, `mfp-button--outline`, `mfp-banner--info`, `mfp-empty-state` |

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
