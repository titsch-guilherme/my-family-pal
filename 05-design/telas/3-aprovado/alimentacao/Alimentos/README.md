---
id: TELA-ALI-ALIMENTOS
status: aprovado
modulo: alimentacao
componentes: [Button, IconButton, Banner, Badge, Chip, Field, Checkbox, ListItem, EmptyState, SegmentedControl, TopBar, TabBar, NavigationRail, ActionDock, Fab, Sheet, Snackbar, FoodItem, NutritionFacts, MacroSplit, ScannerFrame]
deriva_de: [01-requisitos-funcionais/02-alimentacao, 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-26
aprovado_em: 2026-12-19
---

# Alimentos

Protótipo: [`Alimentos.dc.html`](Alimentos.dc.html) (abrir por um servidor local, ver [como abrir](../../../alimentacao.md#como-abrir)). **Rascunho**: aguarda a revisão do responsável (rodada do módulo 02).

| | |
|---|---|
| Estados (`?state=`) | `lista`, `vazioFamilia`, `detalheBase`, `detalheMarca`, `adicionado`, `detalheFamilia`, `detalheSemAlergenos`, `detalheDependente`, `acoes`, `criar`, `criarErro`, `criarPorcao`, `criarComposto`, `criarCompostoPorcoes`, `criarCompostoErro`, `escolherIngrediente`, `leitorIngrediente`, `digitarCodigoIngrediente`, `naoEncontradoIngrediente`, `ingrediente`, `medidas`, `alergenos`, `refeicoes`, `excluir` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): lista de uma coluna no celular; a partir de `medium`, NavigationRail e coluna de leitura; os formulários mantêm a largura de leitura e os campos de valores vão para duas colunas |
| Requisitos | RF-ALI-ALIMENTO-001, -003, -004, -005, -006, -007, -009, -010, -011, -012, -013, -014, -015, -016, -018, -019, -020, -021, -022; RF-ALI-COMPRAS-008; RF-ALI-RESTRICAO-006; decisões ALI-P-12, ALI-P-26, ALI-P-27, ALI-P-28, ALI-P-32 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Fab](../../../../design-system/componentes/3-aprovado/Fab/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [FoodItem](../../../../design-system/componentes/3-aprovado/FoodItem/README.md) (rascunho), [NutritionFacts](../../../../design-system/componentes/3-aprovado/NutritionFacts/README.md) (rascunho), [MacroSplit](../../../../design-system/componentes/3-aprovado/MacroSplit/README.md) (rascunho), [ScannerFrame](../../../../design-system/componentes/3-aprovado/ScannerFrame/README.md) |

Seção "Alimentos" da alimentação: busca, filtro por categoria (`ART-CATEGORIAS-ALIMENTOS`), alimentos da família primeiro e o catálogo base depois. O alimento base é só leitura, com o selo "Verificado" e a fonte; "Adicionar ao catálogo da família" cria uma cópia editável. O cadastro aceita valores por 100 g (ou 100 mL para líquidos) ou pela porção do rótulo, que o app converte. Medidas caseiras vêm do catálogo de medidas; alérgenos e dietas vêm do catálogo de restrições e alimentam os avisos.

Estados e o que cada um mostra: `lista` e `vazioFamilia` mostram o catálogo; `detalheBase` e `adicionado` o alimento do catálogo base; `detalheFamilia`, `acoes` e `excluir` o alimento da família, `detalheSemAlergenos` o que não tem alérgenos informados e `detalheDependente` o que o dependente com conta vê, sem ações nem avisos sobre outro membro (`RF-ALI-ALIMENTO-003` C02); `criar` e `criarPorcao` o cadastro (por 100 g ou pela porção do rótulo), e `criarErro` o cadastro com a proteína em branco (`RF-ALI-ALIMENTO-005` C02); `medidas` e `alergenos` completam o alimento.

Lista de compras (pedido do responsável em 2026-12-26, `RF-ALI-COMPRAS-008`, `RN-ALI-COMPRAS-017`): os estados com o seletor de seção mostram o ícone "Lista de compras" (IconButton) no topo, no mesmo lugar do Cardápio; ele abre a tela [ListaDeCompras](../ListaDeCompras/README.md), e "Voltar" traz de volta para cá.

Visão do módulo, rastreabilidade e decisões aplicadas: [`alimentacao.md`](../../../alimentacao.md).


Alimento composto (feedback ALI-06, rodada r19, `RF-ALI-ALIMENTO-018`): o cadastro ganha a terceira forma de informar os valores, "Pelos ingredientes". `criarComposto` mostra os ingredientes com a quantidade e as calorias de cada um, o nome da porção e o total da porção, que é a soma dos ingredientes (`RN-ALI-ALIMENTO-020`).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- As decisões que a tela desenha (`ALI-P-12`, `-26`, `-27`, `-28`, `-32`) foram tomadas na revisão r01 do módulo 02 (2026-12-12).

Refeições no cardápio (rodada r19, `RF-ALI-ALIMENTO-019`): `detalheBase`, `detalheFamilia` e `detalheSemAlergenos` ganham o painel "No cardápio", com as refeições marcadas pela família; `refeicoes` marca Café da manhã, Almoço e jantar e Lanches; `criarComposto` já pede as refeições no cadastro (o "Café com leite" vem com café da manhã e lanches).

Produto de marca (feedback CAR-02, `RF-ALI-ALIMENTO-020`): `detalheMarca` mostra um produto do Open Food Facts, com a marca, o código, a porção do rótulo, "Alérgenos não informados" e a fonte "Open Food Facts (ODbL)".

Porções do alimento composto (pedido do responsável em 2026-12-25, `RF-ALI-ALIMENTO-021`): "Pelos ingredientes" ganha o campo "Rende (porções)", antes do nome da porção; no celular, um embaixo do outro, e a partir de `medium`, lado a lado. `criarComposto` mostra o campo com 1; `criarCompostoPorcoes`, uma panela que rende 5, com o peso, as calorias e os macros de uma porção; `criarCompostoErro`, o número inválido, sem o total. Textos em inglês: "Makes (servings)", "Enter 1 to 50 servings." (os das receitas) e "Each serving is the sum of the ingredients ({total}) divided by {count}: {amount}."

Ingrediente pelo código de barras (pedido do responsável em 2026-12-26, `RF-ALI-ALIMENTO-022`): "Adicionar ingrediente" abre `escolherIngrediente`, com a busca e o botão "Código de barras". `leitorIngrediente`, `digitarCodigoIngrediente` e `naoEncontradoIngrediente` repetem os estados `leitor`, `digitarCodigo` e `naoEncontrado` de [AdicionarAlimento](../AdicionarAlimento/README.md); o produto encontrado abre `ingrediente`, a mesma tela de quantidade da receita, sem "Quantidade flexível". No web, "Código de barras" abre `digitarCodigoIngrediente` (ADR-0048, DEC-741). Nenhum texto novo.
