---
id: TELA-ALI-RESTRICOES
status: aprovado
modulo: alimentacao
componentes: [Button, IconButton, Banner, Badge, Avatar, Chip, Checkbox, TopBar, TabBar, NavigationRail, ActionDock, Snackbar]
deriva_de: [01-requisitos-funcionais/02-alimentacao, 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-14
aprovado_em: 2026-12-12
---

# Dieta e alergias

Protótipo: [`Restricoes.dc.html`](Restricoes.dc.html) (abrir por um servidor local, ver [como abrir](../../../alimentacao.md#como-abrir)). **Rascunho**: aguarda a revisão do responsável (rodada do módulo 02).

| | |
|---|---|
| Estados (`?state=`) | `ver`, `dieta`, `alergias`, `salvo`, `dependente` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): uma coluna em todos os tamanhos, na largura de leitura; NavigationRail a partir de `medium` |
| Requisitos | RF-ALI-RESTRICAO-001, -002, -003; decisão ALI-P-26 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md) |

Restrições permanentes de cada membro, vindas do [catálogo de restrições alimentares](../../../../../01-requisitos-funcionais/_artefatos/catalogo-de-restricoes-alimentares/README.md): uma dieta (vegetariana, vegana, pescetariana) e alergias e intolerâncias. Alergias aparecem como Badge `warning`, nunca em vermelho. O responsável define as do dependente.

Estados e o que cada um mostra: `ver` e `salvo` mostram as restrições; `dieta` e `alergias` as alteram; `dependente` mostra as do dependente.

Navegação (RN-APP-NAV-006): os estados `ver` e `dependente` são telas internas, abertas com "Voltar"; no `compact` não mostram a barra de abas, e de `medium` em diante o rail continua. Sincronizado com o requisito em 2026-12-14.

Visão do módulo, rastreabilidade e decisões aplicadas: [`alimentacao.md`](../../../alimentacao.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- A decisão que a tela desenha (`ALI-P-26`) foi tomada na revisão r01 do módulo 02 (2026-12-12).
