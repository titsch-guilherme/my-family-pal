---
id: TELA-IDF-MEMBROPENDENTE
status: proposto
modulo: identidade-e-familia
componentes: [Button, IconButton, Field, Badge, Avatar, Card, TopBar, Banner, Sheet, ActionDock, NavigationRail]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-08
---

# 6. Detalhe do membro pendente

Protótipo: [`MembroPendente.dc.html`](MembroPendente.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `valido`, `expirado`, `cancelar`, `corrigirNome` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): coluna centralizada de até 720 px com NavigationRail a partir do foldable; no app, em tablet e web, o mesmo conteúdo aparece no painel de detalhe da [FamiliaAdaptativa](../FamiliaAdaptativa/README.md) (estados `pedro`, `ana`) |
| Requisitos | RF-IDF-CONVITE-005 a -008; RF-IDF-MEMBRO-009 |
| Componentes do design system | [Button](../../../../design-system/componentes/2-em-revisao/Button/README.md), [IconButton](../../../../design-system/componentes/2-em-revisao/IconButton/README.md), [Field](../../../../design-system/componentes/2-em-revisao/Field/README.md), [Badge](../../../../design-system/componentes/2-em-revisao/Badge/README.md), [Avatar](../../../../design-system/componentes/2-em-revisao/Avatar/README.md), [Card](../../../../design-system/componentes/2-em-revisao/Card/README.md), [TopBar](../../../../design-system/componentes/2-em-revisao/TopBar/README.md), [Banner](../../../../design-system/componentes/2-em-revisao/Banner/README.md), [Sheet](../../../../design-system/componentes/2-em-revisao/Sheet/README.md), [ActionDock](../../../../design-system/componentes/2-em-revisao/ActionDock/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md) |
| Classes usadas | `proto-shell` + `proto-center`, `mfp-card` + `mfp-avatar--lg` + `mfp-badge--warning`, `mfp-banner--warning`, `mfp-action-dock` (Compartilhar convite / Gerar novo convite), `mfp-button--outline|danger`, `mfp-dialog` |

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
