---
id: TELA-ALI-RECEITAS
status: aprovado
modulo: alimentacao
componentes: [Button, IconButton, Banner, Badge, Card, Chip, Field, Checkbox, ListItem, EmptyState, TopBar, TabBar, NavigationRail, ActionDock, Fab, Sheet, Snackbar, FoodItem, NutritionFacts, MacroSplit, ScannerFrame]
deriva_de: [01-requisitos-funcionais/02-alimentacao, 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-26
aprovado_em: 2026-12-19
---

# Receitas

Protótipo: [`Receitas.dc.html`](Receitas.dc.html) (abrir por um servidor local, ver [como abrir](../../../alimentacao.md#como-abrir)). **Rascunho**: aguarda a revisão do responsável (rodada do módulo 02).

| | |
|---|---|
| Estados (`?state=`) | `lista`, `vazio`, `catalogoBase`, `detalheBase`, `detalhe`, `detalheFlexivel`, `acoes`, `criar`, `escolherIngrediente`, `leitorIngrediente`, `digitarCodigoIngrediente`, `naoEncontradoIngrediente`, `ingrediente`, `ingredienteFlexivel`, `editar`, `excluir`, `excluida` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): cartões em uma coluna no celular, duas a partir do foldable e três no web; no detalhe, a partir de `expanded`, foto e valores ficam à esquerda e ingredientes à direita |
| Requisitos | RF-ALI-RECEITA-001, -002, -003, -004, -005, -007, -008, -009, -010, RF-ALI-RECEITA-012, RF-ALI-RECEITA-013; RF-ALI-COMPRAS-008; RF-ALI-RESTRICAO-005; decisões ALI-P-10, ALI-P-26, ALI-P-28 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Fab](../../../../design-system/componentes/3-aprovado/Fab/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [FoodItem](../../../../design-system/componentes/3-aprovado/FoodItem/README.md) (rascunho), [NutritionFacts](../../../../design-system/componentes/3-aprovado/NutritionFacts/README.md) (rascunho), [MacroSplit](../../../../design-system/componentes/3-aprovado/MacroSplit/README.md) (rascunho), [ScannerFrame](../../../../design-system/componentes/3-aprovado/ScannerFrame/README.md) |

Seção "Receitas": cartões sem foto (a foto da receita ficou no backlog, `BL-ALI-RECEITA-01`), porções, tempo e kcal por porção, com o aviso de restrição de quem come. O detalhe mostra os ingredientes com o valor de cada um, o modo de preparo, a distribuição dos macros e os nutrientes por porção (parcial quando algum ingrediente não informa). Criar pede as refeições em que a receita entra (Café da manhã, Almoço e jantar, Lanches; revisão r02). Os valores são calculados dos ingredientes (`RF-ALI-RECEITA-006`).

Sincronizado com os requisitos em 2026-12-14 (DEC-331, aguarda reaprovação): o cartão da lista mostra as refeições e os macros por porção (RF-ALI-RECEITA-001 C01) e a lista vem por nome (RN-ALI-RECEITA-008); o chip selecionado tem a marca de seleção do Chip; o detalhe mostra porções, tempo e refeições (RF-ALI-RECEITA-002 C01) e a divisão das calorias calculada dos macros (43/29/28%); em `acoes` e `excluir` a tela de baixo continua com voltar, mais ações e "Registrar no diário", e a folha tem o botão Fechar (Sheet); `criar` é o formulário vazio, como ele abre; `editar` mostra o aviso de cardápio existente (RF-ALI-RECEITA-004 C02) e os sete ingredientes da receita; `excluida` mostra a lista sem a receita excluída.

Estados e o que cada um mostra: `lista` e `vazio` mostram as receitas; `detalhe` e `acoes` a receita; `criar`, `ingrediente` e `editar` o formulário; `excluir` e `excluida` a exclusão de uma receita usada no cardápio.

Lista de compras (pedido do responsável em 2026-12-26, `RF-ALI-COMPRAS-008`, `RN-ALI-COMPRAS-017`): os estados com o seletor de seção mostram o ícone "Lista de compras" (IconButton) no topo, no mesmo lugar do Cardápio; ele abre a tela [ListaDeCompras](../ListaDeCompras/README.md), e "Voltar" traz de volta para cá.

Visão do módulo, rastreabilidade e decisões aplicadas: [`alimentacao.md`](../../../alimentacao.md).


Receitas do app (feedback CAR-04, `BL-ALI-CARGA-02`, rodada r19, `RF-ALI-RECEITA-010`): a lista ganha o filtro "Do app". `catalogoBase` mostra as receitas do catálogo base, com o selo "Na família" na que a família já adicionou; `detalheBase` mostra os ingredientes e os valores por porção, só leitura, com "Adicionar à família". Só nome, rendimento, refeições e ingredientes, sem modo de preparo nem tempo (DEC-521). A família sem receitas chega a elas pelo botão "Ver receitas do app" do estado `vazio` (DEC-1677). As receitas do app vêm por nome (`RN-ALI-RECEITA-008`), com o aviso de restrição do membro (`RF-ALI-RESTRICAO-005`), e as quantidades em g ou mL, como a carga as guarda (DEC-1672, DIV-1675).

Ingrediente flexível (feedback ALI-09, `RF-ALI-RECEITA-012`): todo ingrediente com calorias ganha a caixa "Quantidade flexível", desmarcada em `ingrediente` e marcada em `ingredienteFlexivel`. `detalheFlexivel` mostra a receita com o selo "Flexível" no arroz e no frango; as quantidades e os valores por porção são os da receita. Sem ingrediente flexível, o detalhe continua como em `detalhe`.

Ingrediente pelo código de barras (pedido do responsável em 2026-12-26, `RF-ALI-RECEITA-013`): "Adicionar ingrediente" abre `escolherIngrediente`, com a busca e o botão "Código de barras". `leitorIngrediente`, `digitarCodigoIngrediente` e `naoEncontradoIngrediente` repetem os estados `leitor`, `digitarCodigo` e `naoEncontrado` de [AdicionarAlimento](../AdicionarAlimento/README.md); o produto encontrado abre `ingrediente`. No web, "Código de barras" abre `digitarCodigoIngrediente` (ADR-0048, DEC-741). Nenhum texto novo.

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- As decisões que a tela desenha (`ALI-P-10`, `-26`, `-28`) foram tomadas na revisão r01 do módulo 02 (2026-12-12).
