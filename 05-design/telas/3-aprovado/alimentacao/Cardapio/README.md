---
id: TELA-ALI-CARDAPIO
status: aprovado
modulo: alimentacao
componentes: [Button, IconButton, Banner, Badge, Avatar, Card, Chip, Field, Checkbox, ListItem, EmptyState, ProgressBar, SegmentedControl, TopBar, TabBar, NavigationRail, ActionDock, Sheet, Snackbar, MealCard, SetupGuide, BannerStack]
deriva_de: [01-requisitos-funcionais/02-alimentacao, 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-25
aprovado_em: 2026-12-19
---

# Cardápio

Protótipo: [`Cardapio.dc.html`](Cardapio.dc.html) (abrir por um servidor local, ver [como abrir](../../../alimentacao.md#como-abrir)). **Rascunho**: aguarda a revisão do responsável (rodada do módulo 02).

| | |
|---|---|
| Estados (`?state=`) | `semana`, `semanaAtendida`, `semanaFlexivel`, `guia`, `vazio`, `gerar`, `gerando`, `rascunho`, `avisos`, `doisAvisos`, `aprovar`, `aprovado`, `refeicao`, `refeicaoFlexivel`, `trocarReceita`, `duplicarRefeicao`, `duplicarSemana`, `semanaPassada`, `hoje`, `hojeFlexivel` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): uma coluna no celular; a partir de `expanded`, a cobertura das metas fica à esquerda e as refeições do dia à direita; NavigationRail a partir de `medium` |
| Requisitos | RF-ALI-CARDAPIO-001 a -014; RF-ALI-COMPRAS-001, -002, -008; RF-ALI-RESTRICAO-004; RF-ALI-MACRO-007; decisões ALI-P-04, ALI-P-20, ALI-P-26, ALI-P-35 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [ProgressBar](../../../../design-system/componentes/3-aprovado/ProgressBar/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [MealCard](../../../../design-system/componentes/3-aprovado/MealCard/README.md), [SetupGuide](../../../../design-system/componentes/3-aprovado/SetupGuide/README.md), [BannerStack](../../../../design-system/componentes/3-aprovado/BannerStack/README.md) |

Seção "Cardápio", a segunda da alimentação, depois do Diário (`RN-APP-NAV-008`, DEC-526); deslizar muda a semana (RF-ALI-CARDAPIO-008 C03). O cardápio é **um só para a família**; cada refeição usa o [MealCard](../../../../design-system/componentes/3-aprovado/MealCard/README.md) aprovado, com as porções de cada membro. A cobertura das metas por pessoa fica num painel (ProgressBar), com visibilidade por `RF-ALI-MACRO-007`. Gerar abre um Sheet com o lanche da noite opcional e substituir o rascunho (pedidos pontuais no backlog, `BL-ALI-CARDAPIO-01`); quando as metas não fecham, um Banner `warning` explica e aponta para receitas ou metas. A geração é feita no serviço (ADR-0050).

Estados e o que cada um mostra: `semana`, `rascunho`, `aprovar` e `aprovado` mostram e aprovam a semana; `guia` é o guia de primeiro uso (componente SetupGuide, RF-ALI-CARDAPIO-013), para a família que nunca teve cardápio; `vazio`, `gerar`, `gerando` e `avisos` a geração; `refeicao`, `trocarReceita` e `duplicarRefeicao` o ajuste de uma refeição (`trocarReceita` com as porções sugeridas que mantêm as calorias, RN-ALI-CARDAPIO-009, DEC-526; `duplicarRefeicao` com a refeição de destino, a mesma por padrão, DIV-205); `duplicarSemana` e `semanaPassada` as semanas anteriores; `hoje` o cardápio do dia.

Navegação (RN-APP-NAV-006): os estados `hoje` são telas internas, abertas com "Voltar"; no `compact` não mostram a barra de abas, e de `medium` em diante o rail continua. Sincronizado com o requisito em 2026-12-14.

Sincronização da rodada r11 (2026-12-14, liberada pelo responsável), para alinhar o protótipo ao requisito e aos três apps:

- `rascunho` e `aprovado` (antes `avisos`) mostram a próxima semana com o cabeçalho "Próxima semana · 14 a 20 de dezembro", os avisos de meta e de poucas receitas (`RF-ALI-CARDAPIO-009`, `RF-ALI-RESTRICAO-004`), os chips dos dias e, de `medium` em diante, a cobertura ao lado das refeições do dia.
- `avisos` passa a ser o rascunho com os avisos; `gerar` abre o Sheet sobre o rascunho, com "Substituir o rascunho atual" marcado.
- `gerando` e `gerar` descrevem as restrições de cada membro como o catálogo de restrições as nomeia.
- `semanaPassada` ganha os chips dos dias e perde o botão de ajustar (semana passada não se edita).
- `refeicao` e `duplicarSemana` sem o ícone à esquerda dos itens; porções de exemplo em 1.
- Sheets `gerar`, `duplicarRefeicao` e `duplicarSemana` com o botão Fechar no cabeçalho.

Avisos dispensáveis e empilhados (feedback ALI-04, rodada r19 do 02, `RN-ALI-CARDAPIO-015`):

- `rascunho` e `aprovado` mostram os avisos de atenção numa pilha recolhida (componente [BannerStack](../../../../design-system/componentes/3-aprovado/BannerStack/README.md)): o primeiro aviso, as camadas e "Mais 2 avisos". O "Rascunho" (informação) fica fora da pilha.
- `avisos` é a pilha aberta, com "Mostrar menos".
- `doisAvisos` é a pilha recolhida depois de fechar um dos três avisos: uma camada e "Mais 1 aviso" (texto confirmado pelo responsável em 2026-12-24, DIV-1186).
- Cada aviso tem o Fechar do Banner ("Fechar aviso"), que dispensa o aviso só para quem fechou.

Ingredientes flexíveis (feedback ALI-09, `RF-ALI-CARDAPIO-014`):

- `semanaFlexivel` e `hojeFlexivel` são o sábado de `semana` e `hoje` depois do ajuste: o cartão da refeição ajustada ganha a linha "Para você", com as quantidades de quem está vendo. O pão do café (120 g para 150 g) e o arroz do almoço (46 g para 60 g) levam o carboidrato de Guilherme de 79% para 90% e o de Marina de 82% para 92%.
- `refeicaoFlexivel` ganha o painel "Ingredientes flexíveis": a quantidade da receita por porção, a de cada membro (editável) e o total a preparar. O frango é flexível e ficou como na receita, porque a proteína do dia já entrou na faixa.
- Sem ingrediente flexível, as telas continuam como em `semana`, `refeicao` e `hoje`.
- A decidir na revisão: `ALI-P-38` a `ALI-P-41`.

Selo "Meta atendida" (`ALI-P-57`, opção B escolhida pelo responsável em 2026-12-25, `RN-ALI-CARDAPIO-005`):

- Em todo painel de cobertura, cada macro entre 90% e 110% da meta ganha ✓ e a cor de sucesso. O leitor de tela diz "Atendido".
- `semanaAtendida` é a semana com o dia de Marina fechado: calorias e todos os macros na faixa, com o selo "Meta atendida" (Badge de sucesso) ao lado da porcentagem.
- Com um macro fora da faixa não há selo, mesmo com as calorias na faixa (`semana`: Marina com 101% das calorias e gordura em 127%).

Lista de compras (pedido do responsável em 2026-12-24, `RF-ALI-COMPRAS-001`, `-002`):

- Os estados com as seções no topo ganham o ícone "Lista de compras" (IconButton), que abre a tela [ListaDeCompras](../ListaDeCompras/README.md) (`ALI-P-47`).
- Em `aprovado`, o aviso ganha a ação "Ver lista".

Visão do módulo, rastreabilidade e decisões aplicadas: [`alimentacao.md`](../../../alimentacao.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- As decisões que a tela desenha (`ALI-P-04`, `-20`, `-26`, `-35`) foram tomadas na revisão r01 do módulo 02 (2026-12-12).
