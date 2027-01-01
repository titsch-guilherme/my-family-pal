---
id: TELA-ALI-ADICIONARALIMENTO
status: aprovado
modulo: alimentacao
componentes: [Button, IconButton, Banner, Chip, Field, EmptyState, TopBar, NavigationRail, ActionDock, Sheet, ListItem, Snackbar, EnergySummaryCompact, FoodItem, NutritionFacts, MacroSplit, ScannerFrame, Slider]
deriva_de: [01-requisitos-funcionais/02-alimentacao, 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2027-01-01
aprovado_em: 2026-12-12
---

# Adicionar alimento

Protótipo: [`AdicionarAlimento.dc.html`](AdicionarAlimento.dc.html) (abrir por um servidor local, ver [como abrir](../../../alimentacao.md#como-abrir)). **Rascunho**: aguarda a revisão do responsável (rodada do módulo 02).

| | |
|---|---|
| Estados (`?state=`) | `busca`, `resultados`, `favoritos`, `escolhidos`, `avisoVarios`, `descartar`, `registrado`, `cadastrar`, `semResultado`, `detalhe`, `detalheMarca`, `liquido`, `receita`, `receitaFlexivel`, `aviso`, `leitor`, `digitarCodigo`, `codigoInvalido`, `naoEncontrado`, `caloriasRapidas`, `caloriasRapidasAviso`, `cardapioBusca`, `cardapioResultados`, `cardapioDetalhe`, `cardapioEscolhidos`, `cardapioAviso`, `cardapioNaoLida`, `cardapioSemLista` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): tela cheia sem TabBar no celular; a partir de `medium`, NavigationRail e coluna de leitura centrada; no web, "Ler código de barras" vira "Digitar o código" (ADR-0048) |
| Requisitos | RF-ALI-DIARIO-003, -004, -005, -007, -009, -017, -019, -020, -021; RF-ALI-ALIMENTO-001, -002, -003, -008, -010, -011, -013, -014, -015, -020; RF-ALI-CARDAPIO-016, -021; RF-ALI-RESTRICAO-004, -005; decisões ALI-P-26, ALI-P-27, ALI-P-28, ALI-P-32 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [EnergySummaryCompact](../../../../design-system/componentes/3-aprovado/EnergySummaryCompact/README.md) (rascunho), [FoodItem](../../../../design-system/componentes/3-aprovado/FoodItem/README.md) (rascunho), [NutritionFacts](../../../../design-system/componentes/3-aprovado/NutritionFacts/README.md) (rascunho), [MacroSplit](../../../../design-system/componentes/3-aprovado/MacroSplit/README.md) (rascunho), [ScannerFrame](../../../../design-system/componentes/3-aprovado/ScannerFrame/README.md) (rascunho), [Slider](../../../../design-system/componentes/3-aprovado/Slider/README.md) (em revisão) |

Abre a partir de uma refeição do diário (ou do botão Adicionar) com a refeição já escolhida. No topo, o consumo do dia em uma faixa ("Daily intake" do Lifesum, aqui o [EnergySummaryCompact](../../../../design-system/componentes/3-aprovado/EnergySummaryCompact/README.md), revisão r02), a refeição, a busca e os atalhos: ler código de barras, calorias rápidas e cadastrar, que pergunta se é um alimento ou uma receita. Receitas da família aparecem na mesma lista, com o selo "Receita", e o "+" as escolhe com 1 porção. As abas Recentes, Favoritos e Escolhidos mostram [FoodItem](../../../../design-system/componentes/3-aprovado/FoodItem/README.md) com macros e selos; o "+" escolhe o item sem sair da busca, e a ActionDock registra todos de uma vez. O detalhe usa "Quanto?" (quantidade e medida do catálogo de medidas), [MacroSplit](../../../../design-system/componentes/3-aprovado/MacroSplit/README.md) e [NutritionFacts](../../../../design-system/componentes/3-aprovado/NutritionFacts/README.md). Sem "Track with AI" nem comparar produtos (`ALI-P-30`, `ALI-P-33`, fora desta fase).

Estados e o que cada um mostra: `busca` abre com recentes; `resultados`, `favoritos` e `semResultado` cobrem a busca; `escolhidos`, `descartar` e `registrado` o registro de vários itens; `detalhe` e `liquido` o alimento com "Quanto?"; `receita` registra uma receita; `receitaFlexivel`, uma receita com ingredientes flexíveis, cada um com a sua barra; nas duas, "Ingredientes" ou "Outros ingredientes" abre a lista para tirar ou mudar qualquer um (`RF-ALI-DIARIO-019`); `aviso` mostra a restrição; `leitor`, `digitarCodigo`, `codigoInvalido` e `naoEncontrado` o código de barras; `caloriasRapidas` o registro só de calorias; `caloriasRapidasAviso`, a linha que avisa, sem impedir, quando os macros dão mais que as calorias (`RN-ALI-DIARIO-023`).

Vários itens com restrição (`RF-ALI-DIARIO-017` C03 e C04, `RN-ALI-DIARIO-012`, `DEC-2544`): `avisoVarios` é o aviso de "Registrar 3 itens", com só os itens em conflito e o motivo de cada um. Lista longa rola dentro do diálogo, e os botões ficam sempre à vista. Um item com dois motivos mostra os dois, um por linha. "Cancelar" leva a `escolhidos`, que no protótipo tem dois itens; no app, volta com as mesmas escolhas.

A mesma tela no cardápio (pedido do responsável em 2026-12-31, `RF-ALI-CARDAPIO-021`, `RN-ALI-CARDAPIO-027`): `cardapioBusca` e `cardapioResultados` são a busca do Diário com o título da refeição ("Adicionar ao almoço"), sem o resumo do dia, sem o campo "Refeição" e sem "Calorias rápidas". `cardapioDetalhe` pergunta "Quanto?" para a porção de partida; `cardapioEscolhidos` junta os itens e os leva de uma vez; `cardapioAviso` é o aviso único, com a restrição de qualquer pessoa que come. `cardapioNaoLida` e `cardapioSemLista` são a mesma pergunta quando o app não leu as restrições de alguém, ou nem a lista de membros (`RF-ALI-RESTRICAO-004` C06 e C07; `DIV-2700`).

Visão do módulo, rastreabilidade e decisões aplicadas: [`alimentacao.md`](../../../alimentacao.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- As decisões que a tela desenha (`ALI-P-26`, `-27`, `-28`, `-32`) foram tomadas na revisão r01 do módulo 02 (2026-12-12).

Produto de marca (feedback CAR-02, `RF-ALI-ALIMENTO-020`): `detalheMarca` mostra um produto do Open Food Facts, com a marca, o código, a porção do rótulo, "Alérgenos não informados" e a fonte "Open Food Facts (ODbL)".
