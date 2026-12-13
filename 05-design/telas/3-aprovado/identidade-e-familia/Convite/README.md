---
id: TELA-IDF-CONVITE
status: aprovado
modulo: identidade-e-familia
componentes: [Button, IconButton, Field, Checkbox, ProgressBar, TopBar, Banner, ActionDock, ListItem, Avatar, Badge, TabBar, NavigationRail]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-11
aprovado_em: 2026-12-11
---

# 4. Adicionar membro (Nome + "É dependente")

Protótipo: [`Convite.dc.html`](Convite.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `vazio`, `vazioWeb` (web: copiar o link), `adulto`, `dependente` (com **aviso de dados de dependentes**), `enviando`, `erroAdulto`, `erroMenor`, `membro` (membro sem papel de administrador: título "Adicionar dependente", sem a caixa "É dependente", nota "Para convidar um adulto, peça a um administrador."; acrescentado em 2026-12-13, DIV-015, **a reaprovar**) |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): celular com TabBar oculta e ActionDock; foldable com NavigationRail; tablet e web em lista-detalhe (lista da família à esquerda, formulário no detalhe, coluna de até 560 px), com rail expandido no web |
| Requisitos | RF-IDF-CONVITE-001, -002; RF-IDF-MEMBRO-001; PQ-051 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [ProgressBar](../../../../design-system/componentes/3-aprovado/ProgressBar/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md) |
| Classes usadas | `proto-shell` (TabBar < 600, `mfp-nav-rail` ≥ 600, expandido ≥ 1200), `proto-ld` (lista ≥ 840), `mfp-top-bar` + `mfp-icon-button--outline`, `mfp-screen__body--form` + `proto-form-col`, `mfp-field`, `mfp-checkbox--card` (input nativo), `mfp-banner--info|warning|danger` (warning = aviso de dependente), `mfp-link`, `mfp-action-dock` + `mfp-button--primary --lg` |

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
