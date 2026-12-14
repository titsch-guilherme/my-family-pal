---
id: TELA-IDF-FAMILIA
status: aprovado
modulo: identidade-e-familia
componentes: [Button, IconButton, Field, Badge, Avatar, ListItem, ProgressBar, TopBar, TabBar, Snackbar, Sheet, ActionDock, NavigationRail]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-13
aprovado_em: 2026-12-13
---

# 3. Família: lista de membros

Protótipo: [`Familia.dc.html`](Familia.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `admin`, `membro` (revisto em 2026-12-13, DIV-015: o membro é responsável pelos dependentes; vê "Adicionar dependente", a orientação dos dependentes e o perfil da Lia; **a reaprovar**), `carregando` (lista guardada atualizando: faixa de 4 dp sobreposta ao topo do conteúdo, sem empurrar a lista; revisto em 2026-12-14, DEC-295, **a reaprovar**), `aposCompartilhar`, `renomear` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): TabBar + ActionDock no celular; NavigationRail a partir do foldable, lista em coluna de até 560 px. A lista-detalhe completa de tablet e web está em [FamiliaAdaptativa](../FamiliaAdaptativa/README.md) |
| Requisitos | RF-IDF-FAMILIA-002, -003; RF-IDF-CONVITE-003, -005; RF-APP-NAV-006 (selo de Família); RF-IDF-SOBRE-001; RF-APP-DADOS-002 (indicador discreto) |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [ProgressBar](../../../../design-system/componentes/3-aprovado/ProgressBar/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md) |
| Classes usadas | `proto-shell`, `mfp-top-bar--large` (sobrelinha = nome da família), `mfp-icon-button` (renomear), `mfp-list` + `mfp-list-item` + `mfp-avatar--tone-*` + `mfp-badge--success|warning|info`, `mfp-progress--indeterminate`, `mfp-action-dock--with-tabbar` ("Adicionar membro"), `mfp-tab-bar`, `mfp-snackbar`, `mfp-dialog` + `mfp-field` |

**2026-12-13 (`sobre-o-app`):** item "Sobre o app" no fim da lista de membros, para todos que veem a tela (`RF-IDF-SOBRE-001`), que abre a tela [SobreApp](../SobreApp/README.md). Volta para reaprovação na próxima rodada do módulo 01.

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.

## Atualização de 2026-12-13 (sincronização com o código)

- Selo "1" em Família (TabBar e NavigationRail) nos estados do administrador com a lista carregada (`admin`, `aposCompartilhar`, `renomear`): o convite da Ana expirou e o administrador precisa gerar outro (RF-APP-NAV-006, DEC-036). Vem do NavegacaoPrincipal e do DadosEConexao aprovados, que já mostram o selo sobre esta mesma lista. Sem selo em `membro` e em `carregando`.

A tela continua em `3-aprovado` enquanto as threads de plataforma comparam com este caminho; a reaprovação é pela rodada de revisão do módulo.

## Atualização de 2026-12-14 (DEC-295)

- Estado `carregando`: a barra de progresso indeterminada passa a ficar **sobreposta ao topo do conteúdo**, logo abaixo da TopBar, sem ocupar espaço, como a faixa de 4 dp dos apps e do web (DEC-170). Antes ela entrava no fluxo e empurrava a lista 4 px para baixo, e as capturas `familia-carregando` (RF-IDF-SOBRE-001 C04) ficavam entre 92% e 94%. Escolha do Guilherme em 2026-12-14 ("Sincronizar o protótipo"); vale igual para as três plataformas. Volta para reaprovação numa rodada curta do 01.
