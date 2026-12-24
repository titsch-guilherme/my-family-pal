---
id: TELA-IDF-FAMILIAADAPTATIVA
status: aprovado
modulo: identidade-e-familia
componentes: [Button, IconButton, Field, Sheet, Badge, Avatar, ListItem, Card, EmptyState, TopBar, TabBar, NavigationRail, Banner, ActionDock]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-18
aprovado_em: 2026-12-13
reaprovar: "2026-12-23 (r34 do módulo 03): no perfil de Lia, item Padrões de treino, como em Dependente (RF-SAU-TREINO-019). 2026-12-18 (r27, revisão do responsável): no perfil de Guilherme, as preferências viraram um item \"Preferências\" que abre a tela Preferências (IDF-P-25). 2026-12-18 (rodada r27): no perfil de Guilherme e de Marina, zona de perigo no fim do painel (Sair da família e Excluir conta; Remover da família) e seção Preferências com Idioma e Unidades, como no PerfilAdulto"
---

# 9. Família adaptativa: TabBar → NavigationRail → lista-detalhe

Protótipo: [`FamiliaAdaptativa.dc.html`](FamiliaAdaptativa.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `nenhum`, `guilherme`, `marina`, `pedro`, `ana`, `lia` (+ `&pane=detail`), `renomear` (diálogo "Nome da família" aberto pelo lápis da TopBar, sobre o perfil de Marina; acrescentado em 2026-12-11, **a reaprovar**) |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large`: o protótipo responde à largura da janela (media queries 600 e 840; abra com a janela no tamanho, ou use o seletor de tamanho da página de revisão): TabBar e um painel no celular; NavigationRail e detalhe empilhado no foldable; lista-detalhe (lista de 360 + perfil) no tablet e no web |
| Requisitos | RF-IDF-FAMILIA-002 (telas grandes); RF-APP-NAV-006 (selo de Família); RF-APP-DADOS-002 (botão "Atualizar" no web); RF-IDF-SOBRE-001 (item "Sobre o app" no fim da coluna da lista; a tela Sobre o app ocupa o detalhe, no protótipo aberta como página no tamanho Tablet) |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md) (diálogo), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md) |
| Classes usadas | `mfp-shell` (TabBar < 600; `mfp-nav-rail` ≥ 600), `mfp-action-dock--with-tabbar` ("Adicionar membro" no rodapé em todos os tamanhos; o FAB do rail saiu na revisão r01), `mfp-list-detail` (`data-pane`), `mfp-list-item[aria-current]`, `mfp-empty-state` ("Escolha um membro") |

**2026-12-13 (`sobre-o-app`):** item "Sobre o app" no fim da lista de membros, para todos que veem a tela (`RF-IDF-SOBRE-001`), que abre a tela [SobreApp](../SobreApp/README.md). Volta para reaprovação na próxima rodada do módulo 01.

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.

## Atualização de 2026-12-13 (sincronização com o código)

O código do web-app ganhou, depois da aprovação, o que outros protótipos aprovados já pediam. O protótipo passa a mostrar:

| Mudança | Origem aprovada |
|---|---|
| Selo "1" em Família no NavigationRail e na TabBar (o convite da Ana expirou) | RF-APP-NAV-006, DEC-036; NavegacaoPrincipal e DadosEConexao |
| Botão "Atualizar" na TopBar a partir de 840 px, só no web-app (`?plataforma=and` ou `ios` esconde; nos apps o gesto de puxar atualiza) | RF-APP-DADOS-002, APP-P-09; DadosEConexao |
| Ícone de compartilhar em "Compartilhar convite" (Pedro) e "Gerar novo convite" (Ana) | MembroPendente (mesma ação no celular) |
| Perfil da Lia: "Com uma conta vinculada, Lia também pode alterar as próprias metas, objetivos e treinos." e a nota "Para converter em perfil adulto, vincule uma conta Google antes." | Dependente (r11 a r15, DIV-012/DIV-015) e catálogo de textos |

A tela continua em `3-aprovado` enquanto as threads de plataforma comparam com este caminho; a reaprovação é pela rodada de revisão do módulo.
