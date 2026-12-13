---
id: TELA-IDF-FAMILIAADAPTATIVA
status: aprovado
modulo: identidade-e-familia
componentes: [Button, IconButton, Field, Sheet, Badge, Avatar, ListItem, Card, EmptyState, TopBar, TabBar, NavigationRail, Banner, ActionDock]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-13
aprovado_em: 2026-12-08
reaprovar: "2026-12-11: lápis \"Renomear a família\" na TopBar e estado renomear (diálogo Nome da família, como em Familia) acrescentados para a lista-detalhe ter a ação (decisão do responsável, rodada da auditoria do iOS); texto de privacidade do adulto igual ao do PerfilAdulto e do catálogo (adultos veem as informações uns dos outros; decisão do responsável, 2026-12-11); seta de \"Personalizar navegação\" na mesma linha (sem mfp-card) e e-mail de exemplo em example.test (decisão do responsável, 2026-12-11); entra na próxima revisão"
---

# 9. Família adaptativa: TabBar → NavigationRail → lista-detalhe

Protótipo: [`FamiliaAdaptativa.dc.html`](FamiliaAdaptativa.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `nenhum`, `guilherme`, `marina`, `pedro`, `ana`, `lia` (+ `&pane=detail`), `renomear` (diálogo "Nome da família" aberto pelo lápis da TopBar, sobre o perfil de Marina; acrescentado em 2026-12-11, **a reaprovar**) |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large`: o protótipo responde à largura da janela (media queries 600 e 840; abra com a janela no tamanho, ou use o seletor de tamanho da página de revisão): TabBar e um painel no celular; NavigationRail e detalhe empilhado no foldable; lista-detalhe (lista de 360 + perfil) no tablet e no web |
| Requisitos | RF-IDF-FAMILIA-002 (telas grandes); RF-IDF-SOBRE-001 (item "Sobre o app" no fim da coluna da lista; a tela Sobre o app ocupa o detalhe, no protótipo aberta como página no tamanho Tablet) |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md) (diálogo), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md) |
| Classes usadas | `mfp-shell` (TabBar < 600; `mfp-nav-rail` ≥ 600), `mfp-action-dock--with-tabbar` ("Adicionar membro" no rodapé em todos os tamanhos; o FAB do rail saiu na revisão r01), `mfp-list-detail` (`data-pane`), `mfp-list-item[aria-current]`, `mfp-empty-state` ("Escolha um membro") |

**2026-12-13 (`sobre-o-app`):** item "Sobre o app" no fim da lista de membros, para todos que veem a tela (`RF-IDF-SOBRE-001`), que abre a tela [SobreApp](../../../2-em-revisao/identidade-e-familia/SobreApp/README.md). Volta para reaprovação na próxima rodada do módulo 01.

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
