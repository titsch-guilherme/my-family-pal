---
status: ativo
resumo: Ingrediente flexível (ALI-09) no serviço de receitas e do cardápio; faltam o web e os apps
---
# 2026-12-24: Ingrediente flexível no serviço (módulo 02, ALI-09)

- Pedido: implementar o que a r20 aprovou ([prompt](../../98-prompt/2026-12-24-006-ingrediente-flexivel.md)). Ordem combinada com o coordenador: o serviço entra quando ficar pronto; o web, depois do `RF-ALI-RECEITA-010`.
- Primeiro PR: `RF-ALI-RECEITA-012` no serviço. O ingrediente ganha `flexible` em `CreateRecipe`, `UpdateRecipe` e `GetRecipe`, e os espelhos do backoffice e a ferramenta `update_recipe` do assistente vêm junto.
- DEC-1700: uma edição que não fala da marca não a apaga.
- `C06 Receita trazida do app` depende de `CMD-AddRecipeToFamily`, que entra com o `RF-ALI-RECEITA-010`: adiado pela DEC-1701, e esta thread é a dona.
- Segundo PR: `RF-ALI-CARDAPIO-014` no serviço, depois do `RF-ALI-MACRO-013`. O cardápio ajusta os ingredientes flexíveis de cada membro com meta, um dia de cada vez (`flexible.ts`), e a cobertura, o "Comi o planejado" e a lista de compras contam pelas quantidades dele. `UpdateMenuMeal` ganha `ingredientAmounts`, e `GetWeeklyMenu` diz a quantidade de cada membro e o total a preparar.
- DEC-1703: um ingrediente serve a um macro quando pelo menos 20% das calorias dele vêm desse macro.
- O assistente ainda não oferece `ingredientAmounts` nem a marca `flexible`: os cartões de confirmação dele não têm texto aprovado para isso.
- Falta: o web das duas capacidades, depois do `RF-ALI-RECEITA-010`; Android e iPhone no Mac; jornadas E2E.
- Faixa de DEC, DIV e PQ: 1700 a 1709.
