---
id: TELA-ALI-METANUTRICIONAL
status: aprovado
modulo: alimentacao
componentes: [Button, IconButton, Banner, Avatar, Chip, Checkbox, Field, ListItem, EmptyState, SegmentedControl, TopBar, TabBar, NavigationRail, ActionDock, MacroSplit]
deriva_de: [01-requisitos-funcionais/02-alimentacao, 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-14
aprovado_em: 2026-12-12
---

# Meta nutricional

Protótipo: [`MetaNutricional.dc.html`](MetaNutricional.dc.html) (abrir por um servidor local, ver [como abrir](../../../alimentacao.md#como-abrir)). **Rascunho**: aguarda a revisão do responsável (rodada do módulo 02).

| | |
|---|---|
| Estados (`?state=`) | `ver`, `sem`, `gramas`, `percentual`, `sugerida`, `antiga`, `dependente`, `outroAdulto`, `historico`, `diaADia`, `remover` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): uma coluna no celular; a partir de `expanded`, a meta fica à esquerda e as ações à direita; os formulários mantêm a largura de leitura |
| Requisitos | RF-ALI-MACRO-001 a -013; decisões ALI-P-15, ALI-P-16, ALI-P-19, ALI-P-23, ALI-P-24, ALI-P-25 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [MacroSplit](../../../../design-system/componentes/3-aprovado/MacroSplit/README.md) (rascunho) |

Aberta pelo "Ajustar meta" do diário ou pelo menu do diário. A meta é por gramas ou por calorias e %, com o [MacroSplit](../../../../design-system/componentes/3-aprovado/MacroSplit/README.md) e os gramas resultantes. A meta sugerida usa o objetivo de peso do módulo de saúde e o catálogo de objetivos nutricionais (ritmo e distribuição); não usa dados copiados de outro app, e o lugar de altura, sexo e nascimento ainda está em aberto (`ALI-P-25`). Para dependentes não há sugestão automática.

Estados e o que cada um mostra: `ver`, `sem` e `antiga` mostram a meta; `gramas` e `percentual` a definem ou alteram; `sugerida` calcula pela meta de peso e, com o objetivo de peso ativo, mostra o alvo dele (DIV-232); `dependente` e `outroAdulto` mostram metas de outros membros; `diaADia` lista os alimentos do dia a dia do membro, com a soma de calorias por dia que o cardápio desconta da meta (RF-ALI-MACRO-013, feedback ALI-06, rodada r19); `historico` e `remover` completam.

Navegação (RN-APP-NAV-006): os estados `ver`, `sem`, `antiga`, `dependente` e `outroAdulto` são telas internas, abertas com "Voltar"; no `compact` não mostram a barra de abas, e de `medium` em diante o rail continua. Sincronizado com o requisito em 2026-12-14.

Visão do módulo, rastreabilidade e decisões aplicadas: [`alimentacao.md`](../../../alimentacao.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- As decisões que a tela desenha (`ALI-P-15`, `-16`, `-19`, `-23`, `-24`, `-25`) foram tomadas na revisão r01 do módulo 02 (2026-12-12).
