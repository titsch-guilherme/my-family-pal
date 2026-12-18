---
id: TELA-IDF-INICIODEPENDENTE
status: aprovado
modulo: identidade-e-familia
componentes: [Button, IconButton, Field, Badge, Avatar, ListItem, Card, EmptyState, TopBar, TabBar, NavigationRail, Banner, Snackbar, ActionDock]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-18
aprovado_em: 2026-12-08
reaprovar: "2026-12-18 (r27, IDF-P-28): no estado familia, item \"Preferências\" antes de \"Sobre o app\", que abre a tela Preferências no estado dependente (idioma, unidades e navegação, sem ação de família)."
---

# 13. Início do dependente com conta vinculada

Protótipo: [`InicioDependente.dc.html`](InicioDependente.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `inicio`, `salvo` (Snackbar depois de salvar metas), `familia` (aba Família só leitura), `editarMeta` (ajustar as próprias metas), `semPermissao` (perfil de outro membro) |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): TabBar no celular; NavigationRail a partir do foldable; cartões em duas colunas a partir do tablet; rail expandido no web |
| Requisitos | RF-IDF-MEMBRO-005; RF-IDF-SOBRE-001 (estado `familia`); RF-IDF-MEMBRO-011 C07 (item Preferências no estado `familia`, r27) |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md) |
| Classes usadas | `proto-shell` (TabBar < 600, `mfp-nav-rail` ≥ 600), `mfp-top-bar--large`, `mfp-card` (metas, cardápio, objetivos e treinos; duas colunas ≥ 840), `mfp-field--unit` (kcal, g; i18n do [Field](../../../../design-system/componentes/3-aprovado/Field/README.md)), `mfp-banner--info` (o responsável também pode alterar), `mfp-action-dock` ("Salvar metas"), `mfp-empty-state` (sem permissão), `mfp-snackbar` |

Revisão r01 (2026-12-08): o dependente com conta vinculada pode alterar as próprias metas, objetivos e treinos; o responsável também pode, vale a última alteração e o histórico guarda quem alterou (`RN-IDF-MEMBRO-005`, `RN-IDF-MEMBRO-007`). Na aba Família, a Lia vê só os nomes dos membros e nenhuma ação de família. Os dados reais de metas, cardápio e treinos pertencem aos módulos 02 e 03; aqui eles aparecem como exemplo.

**2026-12-13 (`sobre-o-app`):** item "Sobre o app" no fim da lista de membros, para todos que veem a tela (`RF-IDF-SOBRE-001`), que abre a tela [SobreApp](../SobreApp/README.md). Volta para reaprovação na próxima rodada do módulo 01.

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
