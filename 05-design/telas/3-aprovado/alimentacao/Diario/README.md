---
id: TELA-ALI-DIARIO
status: aprovado
modulo: alimentacao
componentes: [Button, IconButton, Banner, Badge, Avatar, Chip, Field, ListItem, ProgressBar, SegmentedControl, TopBar, TabBar, NavigationRail, ActionDock, Fab, Sheet, Snackbar, EnergySummary, MealLog, NutritionFacts, MacroSplit, Checkbox, EnergySummaryCompact, Slider]
deriva_de: [01-requisitos-funcionais/02-alimentacao, 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-31
aprovado_em: 2026-12-12
---

# Diário

Protótipo: [`Diario.dc.html`](Diario.dc.html) (abrir por um servidor local, ver [como abrir](../../../alimentacao.md#como-abrir)). **Rascunho**: aguarda a revisão do responsável (rodada do módulo 02).

| | |
|---|---|
| Estados (`?state=`) | `hoje`, `menuAdd`, `refeicao`, `itemAcoes`, `editar`, `editarRapidas`, `editarRapidasAviso`, `removido`, `registrarPlanejado`, `trocarItem`, `avisoPlanejado`, `comiPlanejado`, `registrarFlexivel`, `registrarOutros`, `registrarSemIngrediente`, `ingredientes`, `ingredientesSemUm`, `ingredientesAbertos`, `editarFlexivel`, `copiarRefeicao`, `copiado`, `ontem`, `futuro`, `acima`, `nutrientes`, `marina`, `lia`, `liaPropria`, `semConexao`, `maisAcoes`, `vazio` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): uma coluna no celular e no foldable (resumo em cima, refeições embaixo); a partir de `expanded`, o resumo fica à esquerda e as refeições à direita; NavigationRail a partir de `medium` |
| Requisitos | RF-ALI-DIARIO-001, -002, -006, -008, -010, -011, -012, -013, -014, -015, -016, -018, -019, -020; RF-ALI-COMPRAS-008; RF-ALI-RESTRICAO-005; decisões ALI-P-21, ALI-P-22, ALI-P-26, ALI-P-27, ALI-P-31, ALI-P-34, ALI-P-35, ALI-P-36 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [ProgressBar](../../../../design-system/componentes/3-aprovado/ProgressBar/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Fab](../../../../design-system/componentes/3-aprovado/Fab/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [EnergySummary](../../../../design-system/componentes/3-aprovado/EnergySummary/README.md) (rascunho), [MealLog](../../../../design-system/componentes/3-aprovado/MealLog/README.md) (rascunho), [NutritionFacts](../../../../design-system/componentes/3-aprovado/NutritionFacts/README.md) (rascunho), [MacroSplit](../../../../design-system/componentes/3-aprovado/MacroSplit/README.md) (rascunho), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [EnergySummaryCompact](../../../../design-system/componentes/3-aprovado/EnergySummaryCompact/README.md), [Slider](../../../../design-system/componentes/3-aprovado/Slider/README.md) (em revisão) |

O diário é de **um membro e um dia**. No topo, o seletor de seção (Diário · Cardápio · Receitas · Alimentos, `ALI-P-35`; o Diário é a primeira, DEC-526) e os chips de membro; abaixo, a navegação entre dias (setas, calendário e deslizar, DEC-526; os dias futuros mostram o que o cardápio planejou, com a marca "Planejado", e o consumo estimado no resumo). O [EnergySummary](../../../../design-system/componentes/3-aprovado/EnergySummary/README.md) mostra consumido, restante e meta, com uma barra por macro e "Ajustar meta"; não há calorias gastas (`ALI-P-34`). Cada refeição é um [MealLog](../../../../design-system/componentes/3-aprovado/MealLog/README.md) com a faixa recomendada, a situação (sem vermelho) e, quando o cardápio tem a refeição, "Comi o planejado". O Fab "Adicionar" abre a escolha da refeição (a da janela do horário vem marcada "Agora") ou "Exercício", que leva ao registro rápido de treino da área de saúde.

Estados e o que cada um mostra: `hoje` é o diário com meta; `menuAdd` é o botão Adicionar; `refeicao` o detalhe; `itemAcoes`, `editar` e `removido` editam e removem; `registrarPlanejado` é a folha "Registrar jantar" com os itens do cardápio, a quantidade de cada um, "Trocar" e "Registrar tudo", e `trocarItem` a troca de um item com a quantidade que mantém as calorias (RF-ALI-DIARIO-006, RN-ALI-DIARIO-020, DEC-526); `comiPlanejado` é o diário depois de registrar, com um registro por item; `copiarRefeicao` e `copiado` copiam de outro dia; `ontem` e `futuro` navegam entre dias; `acima` mostra a meta passada sem cor de erro; `nutrientes` os nutrientes do dia com parcial; `marina` e `lia` os diários de outro adulto e do dependente; `liaPropria` a dependente com conta no próprio diário, sem seletor de membro; `semConexao` o registro guardado no aparelho; `vazio` o dia sem registros, com cada refeição em 0 kcal e Adicionar (RF-ALI-DIARIO-001 C04, DIV-325).

Lista de compras (pedido do responsável em 2026-12-26, `RF-ALI-COMPRAS-008`, `RN-ALI-COMPRAS-017`): os estados com o seletor de seção mostram o ícone "Lista de compras" (IconButton) no topo, no mesmo lugar do Cardápio; ele abre a tela [ListaDeCompras](../ListaDeCompras/README.md), e "Voltar" traz de volta para cá.

Ingredientes no diário (pedido do responsável em 2026-12-27, `RF-ALI-DIARIO-018`, `RN-ALI-DIARIO-021`):

- Receita, refeição do cardápio e alimento composto mostram os ingredientes abaixo do prato, com a quantidade e as calorias de cada um. Até 4 linhas, e "Mais N ingredientes" abre o resto no próprio cartão (`ingredientes`, `ingredientesAbertos`).
- Os outros estados com receita registrada (`hoje`, `comiPlanejado`, `copiado`, `removido`, `semConexao`) acompanham. Em `ontem`, a feijoada é um registro de antes da mudança e aparece só com a porção.

Ajustar ao registrar (`RF-ALI-DIARIO-019`, `RN-ALI-DIARIO-022`):

- `registrarFlexivel` é a folha "Registrar almoço" com uma barra para cada ingrediente flexível, já na quantidade do cardápio, e o "Restam" do dia mudando junto. Receita sem flexível (`registrarPlanejado`) não tem barras.
- "Outros ingredientes" fica fechado e abre a lista dos que não são flexíveis (`registrarOutros`): desmarcar tira do registro, e o campo muda a quantidade. `registrarSemIngrediente` é o almoço sem creme de leite, e `ingredientesSemUm`, como ele aparece no diário. Nada disso muda o cardápio (revisão r33).
- `editarFlexivel` traz as mesmas barras e a mesma lista ao alterar um registro.

Restrição em "Comi o planejado" (`RF-ALI-DIARIO-006` C07, `RN-ALI-DIARIO-012`, `DEC-2544`): `avisoPlanejado` é o aviso de "Registrar tudo", o mesmo diálogo de `avisoVarios` em [Adicionar alimento](../AdicionarAlimento/README.md). "Cancelar" leva a `trocarItem`, que no protótipo tem outro item; no app, volta com as mesmas escolhas.

Alterar calorias rápidas (pedido do responsável em 2026-12-31, `RF-ALI-DIARIO-020`, `RN-ALI-DIARIO-023`): `editarRapidas` abre o registro com calorias, descrição e macros preenchidos; cada valor muda sozinho. `editarRapidasAviso` mostra a linha de quando os macros dariam mais calorias que as informadas: ela não impede salvar (`ALI-P-85`). Os campos funcionam no protótipo.

Visão do módulo, rastreabilidade e decisões aplicadas: [`alimentacao.md`](../../../alimentacao.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- As decisões que a tela desenha (`ALI-P-21`, `-22`, `-26`, `-27`, `-31`, `-34`, `-35`, `-36`) foram tomadas na revisão r01 do módulo 02 (2026-12-12).
